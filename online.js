'use strict';

const { net } = require('electron');
const { version } = require('./package.json');
const userAgent = `WordTrail/${version} (personal vocabulary desktop application)`;

async function fetchJson(base, params, timeout = 6500) {
  const url = new URL(base);
  url.search = new URLSearchParams(params);
  const response = await net.fetch(url.href, {
    headers: { 'User-Agent': userAgent, Accept: 'application/json' },
    signal: AbortSignal.timeout(timeout),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

function queryText(value, limit = 160) {
  const query = String(value || '').trim().replace(/\s+/g, ' ');
  if (!query || query.length > limit) throw new Error('查询内容为空或过长');
  return query;
}

async function lookupWiktionary(value) {
  const page = queryText(value);
  const result = await fetchJson('https://zh.wiktionary.org/w/api.php', {
    action: 'parse', page, redirects: '1', prop: 'text|revid',
    disableeditsection: '1', disabletoc: '1', disablelimitreport: '1',
    format: 'json', formatversion: '2', variant: 'zh-cn',
  });
  if (result.error?.code === 'missingtitle') return null;
  const entry = result.parse;
  if (!entry || !Number.isSafeInteger(entry.revid) || typeof entry.text !== 'string') {
    throw new Error('维基词典暂不可用');
  }
  return { title: entry.title, revision: entry.revid, html: entry.text };
}

function sentenceAttribution(sentence) {
  const licenses = ['CC BY 2.0 FR', 'CC0 1.0'];
  if (!Number.isSafeInteger(sentence?.id) || sentence.id <= 0 || !licenses.includes(sentence.license)) return null;
  return { id: sentence.id, owner: sentence.owner || '', license: sentence.license };
}

async function findExamples(value, excludeIds) {
  const terms = queryText(value).match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu);
  if (!terms || terms.length > 9) return [];
  const term = terms.join(' ').toLowerCase().replaceAll('’', "'");
  const seenIds = new Set(Array.isArray(excludeIds) ? excludeIds.filter(Number.isSafeInteger) : []);
  const params = {
    q: `"${term}"`, lang: 'eng', sort: 'relevance', limit: String(Math.min(100, 16 + seenIds.size)),
    word_count: '4-24', is_unapproved: 'no',
  };
  const bilingual = {
    ...params, 'trans:lang': 'cmn', 'trans:is_direct': 'yes', 'trans:is_unapproved': 'no',
    showtrans: 'matching',
  };
  const endpoint = 'https://api.tatoeba.org/v1/sentences';
  const examples = [];
  const seenText = new Set();
  const collect = (rows, withChinese) => {
    for (const row of rows || []) {
      const english = sentenceAttribution(row);
      if (!english || seenIds.has(english.id) || typeof row.text !== 'string') continue;
      const normalized = (row.text.toLowerCase().replaceAll('’', "'").match(/[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*/gu) || []).join(' ');
      if (seenText.has(normalized) || !` ${normalized} `.includes(` ${term} `)) continue;
      const translations = (row.translations || []).flat().filter((item) =>
        item.lang === 'cmn' && typeof item.text === 'string' && item.text.trim() && sentenceAttribution(item));
      const chinese = translations.find((item) => item.script === 'Hans') || translations[0];
      if (withChinese && !chinese) continue;
      seenIds.add(english.id);
      seenText.add(normalized);
      examples.push({
        en: row.text, zh: chinese?.text || '',
        tatoeba: { english, chinese: sentenceAttribution(chinese) },
      });
      if (examples.length === 3) break;
    }
  };
  let bilingualError;
  try {
    collect((await fetchJson(endpoint, bilingual)).data, true);
  } catch (error) {
    bilingualError = error;
  }
  if (examples.length < 3) {
    try {
      collect((await fetchJson(endpoint, params)).data, false);
    } catch (error) {
      if (examples.length === 0) throw bilingualError || error;
    }
  }
  return examples;
}

async function translateText(value) {
  const q = queryText(value, 500);
  const result = await fetchJson('https://api.mymemory.translated.net/get', { q, langpair: 'en|zh-CN' });
  const text = String(result.responseData?.translatedText || '').trim();
  if (!text || text.toLowerCase() === q.toLowerCase() || !/[\u3400-\u9fff]/.test(text)
      || /MYMEMORY WARNING|QUOTA|INVALID/i.test(text) || Number(result.responseStatus) >= 400) return null;
  return text;
}

module.exports = { lookupWiktionary, findExamples, translateText };
