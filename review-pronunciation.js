'use strict';

const { execFile } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const { promisify } = require('node:util');

const execFileAsync = promisify(execFile);
const dictionaryFile = path.join(__dirname, 'data', 'cmudict.dict');
const powershell = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32',
  'WindowsPowerShell', 'v1.0', 'powershell.exe');
const vowels = /[aeiouæəәɛεɪɒɔɑʊʌɜɚɝ]/gu;
const diphthongs = /[eaɔ][iɪ]|[aoəә][uʊ]|[ɪeɛʊ][əә]/gu;
const audioCache = new Map();
let dictionaryPromise;
let nextSynthesis;

async function loadDictionary() {
  const source = await fs.readFile(dictionaryFile, 'utf8');
  const entries = new Map();
  for (const line of source.split(/\r?\n/u)) {
    const match = /^([^\s(]+)(?:\(\d+\))? ([A-Z\d ]+)/u.exec(line);
    if (!match) continue;
    const variants = entries.get(match[1]) || [];
    variants.push(match[2].trim().split(' '));
    entries.set(match[1], variants);
  }
  return entries;
}

function primaryStress(phonetic) {
  const mark = phonetic.search(/['ˈ]/u);
  if (mark < 0) return -1;
  return Array.from(phonetic.slice(0, mark).replace(diphthongs, 'a').matchAll(vowels)).length;
}

function stressForVariant(phones) {
  const primary = phones.findIndex((phone) => phone.endsWith('1'));
  if (primary < 0) return -1;
  return phones.slice(0, primary).filter((phone) => /[02]$/u.test(phone)).length;
}

function sapiPhones(phones) {
  return phones.map((phone) => {
    const stress = phone.at(-1);
    if (phone === 'HH') return 'h';
    if (phone === 'AH0') return 'ax';
    if (/[12]/u.test(stress)) return `${phone.slice(0, -1).toLowerCase()} ${stress}`;
    return phone.replace(/0$/u, '').toLowerCase();
  }).join(' ');
}

async function synthesize(word, pronunciation, signal) {
  // Only validated ASCII words and phone symbols reach the local command.
  if (!/^[a-z12 ]{1,160}$/u.test(pronunciation)) return null;
  const script = `
    $ErrorActionPreference = 'Stop'
    Add-Type -AssemblyName System.Speech
    $synth = [System.Speech.Synthesis.SpeechSynthesizer]::new()
    $audio = [IO.MemoryStream]::new()
    try {
      $voice = $synth.GetInstalledVoices() | Where-Object {
        $_.Enabled -and $_.VoiceInfo.Culture.Name -eq 'en-US'
      } | Select-Object -First 1
      if (!$voice) { exit 1 }
      $synth.SelectVoice($voice.VoiceInfo.Name)
      $synth.SetOutputToWaveStream($audio)
      $prompt = [System.Speech.Synthesis.PromptBuilder]::new([cultureinfo]'en-US')
      $word = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${Buffer.from(word).toString('base64')}'))
      $prompt.AppendSsmlMarkup(('<phoneme alphabet="x-microsoft-sapi" ph="${pronunciation}">{0}</phoneme>' -f $word))
      $synth.Speak($prompt)
      $synth.SetOutputToNull()
      [Console]::Write([Convert]::ToBase64String($audio.ToArray()))
    } finally {
      $synth.Dispose()
      $audio.Dispose()
    }
  `;
  const { stdout } = await execFileAsync(powershell, [
    '-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64'),
  ], { windowsHide: true, signal, timeout: 2500, maxBuffer: 512 * 1024 });
  const wave = Buffer.from(stdout.trim(), 'base64');
  if (wave.length < 44 || wave.toString('ascii', 0, 4) !== 'RIFF') return null;
  audioCache.set(pronunciation, wave);
  if (audioCache.size > 32) audioCache.delete(audioCache.keys().next().value);
  return wave;
}

async function reviewPronunciation({ word, phonetic } = {}) {
  if (process.platform !== 'win32') return null;
  nextSynthesis?.abort();
  const controller = new AbortController();
  nextSynthesis = controller;
  try {
    if (typeof word !== 'string' || word.length > 70) return null;
    const key = word.trim().toLowerCase().replaceAll('’', "'");
    if (!/^[a-z]+(?:['-][a-z]+)*$/u.test(key)) return null;
    dictionaryPromise ||= loadDictionary();
    const variants = (await dictionaryPromise).get(key);
    if (!variants?.length || controller.signal.aborted) return null;
    const stress = typeof phonetic === 'string' ? primaryStress(phonetic.slice(0, 140)) : -1;
    const matching = stress < 0 ? null : variants.find((variant) => stressForVariant(variant) === stress);
    const pronunciation = sapiPhones(matching || variants[0]);
    return audioCache.get(pronunciation) || await synthesize(key, pronunciation, controller.signal);
  } catch {
    return null;
  } finally {
    if (nextSynthesis === controller) nextSynthesis = null;
  }
}

module.exports = { reviewPronunciation };
