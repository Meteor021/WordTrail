'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFile, spawn } = require('node:child_process');
const execute = require('node:util').promisify(execFile);

const REPOSITORY_NAME = 'wordtrail-backup';
const BRANCH = 'main';
const FILENAME = 'wordtrail.json';
const MAX_BYTES = 16 * 1024 * 1024;
const AUTH_REQUIRED = 'GITHUB_AUTH_REQUIRED';
const DEVICE_URL = 'https://github.com/login/device';
const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);
const isBlobSha = (value) => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);

function learningData(data) {
  if (!isObject(data) || data.version !== 1 || !isObject(data.words) || !isObject(data.activity) ||
      !Array.isArray(data.reviews) || Object.values(data.words).some((entry) => !isObject(entry))) {
    throw new Error('词库存档格式不兼容，已停止同步。');
  }
  return { version: 1, words: data.words, activity: data.activity, reviews: data.reviews };
}

function serialize(data) {
  return JSON.stringify(learningData(data), (_, value) => isObject(value)
    ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, value[key]])) : value, 2) + '\n';
}

function snapshotHash(data) {
  return crypto.createHash('sha256').update(serialize(data)).digest('hex');
}

function gitBlobSha(bytes) {
  return crypto.createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
}

async function fileExists(candidate) {
  return fs.stat(candidate).then((file) => file.isFile(), () => false);
}

async function locateGitHubCli() {
  const executableName = process.platform === 'win32' ? 'gh.exe' : 'gh';
  const candidates = [];
  if (process.env.WORDTRAIL_GH) candidates.push(path.resolve(process.env.WORDTRAIL_GH));
  if (process.resourcesPath) {
    candidates.push(path.join(process.resourcesPath, 'github', executableName));
    candidates.push(path.join(process.resourcesPath, 'github', 'gh'));
  }
  if (process.env.ProgramFiles) {
    candidates.push(path.join(process.env.ProgramFiles, 'GitHub CLI', executableName));
  }
  if (process.env.LOCALAPPDATA) {
    candidates.push(path.join(process.env.LOCALAPPDATA, 'ghcli', 'bin', executableName));
  }
  for (const raw of (process.env.PATH || '').split(path.delimiter)) {
    const directory = raw.trim().replace(/^"(.*)"$/, '$1');
    if (!directory) continue;
    candidates.push(path.join(directory, executableName));
    if (process.platform === 'win32') candidates.push(path.join(directory, 'gh'));
  }

  for (const candidate of [...new Set(candidates)]) {
    if (!candidate || !path.isAbsolute(candidate)) continue;
    if (await fileExists(candidate)) return candidate;
  }
  throw new Error('找不到 GitHub CLI（gh）。请安装 GitHub CLI 并把 gh 加入 PATH；便携版也可以使用 resources/github/gh.exe。');
}

function githubCliEnv(proxy) {
  const env = { ...process.env, GH_PROMPT_DISABLED: '1', GH_NO_UPDATE_NOTIFIER: '1', NO_COLOR: '1' };
  for (const key of Object.keys(env)) {
    if (/^(GH_TOKEN|GITHUB_TOKEN|GH_ENTERPRISE_TOKEN|GITHUB_ENTERPRISE_TOKEN|GH_DEBUG|GH_FORCE_TTY)$/i.test(key)) delete env[key];
  }
  if (proxy && !env.HTTPS_PROXY && !env.https_proxy) env.HTTPS_PROXY = proxy;
  return env;
}

async function gitHubToken(executable) {
  try {
    const { stdout } = await execute(executable, ['auth', 'token', '--hostname', 'github.com'],
      { env: githubCliEnv(), windowsHide: true, timeout: 15000 });
    const token = stdout.trim();
    if (token && !/\s/.test(token)) return token;
  } catch { /* The CLI keeps the credential in its own store. */ }
  throw Object.assign(new Error('请在设置中登录 GitHub，再检查同步。'), { code: AUTH_REQUIRED });
}

async function authorizeGitHub({ onCode, signal, systemFetch, proxy }) {
  const executable = await locateGitHubCli();
  await new Promise((resolve, reject) => {
    const child = spawn(executable, ['auth', 'login', '--hostname', 'github.com', '--web', '--skip-ssh-key', '--clipboard=false'], {
      env: githubCliEnv(proxy), windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], signal,
    });
    let output = '';
    let deviceCode;
    let failure;
    const setDeadline = (ms, message) => setTimeout(() => {
      failure = new Error(message);
      child.kill();
    }, ms);
    let deadline = setDeadline(30000, '未收到 GitHub 授权码，请检查网络后重试。');
    const readCode = (chunk) => {
      if (deviceCode) return;
      output = (output + chunk).slice(-1024);
      const code = /one-time code:\s*([A-Z0-9]{4}-[A-Z0-9]{4})\b/i.exec(output)?.[1];
      if (!code) return;
      deviceCode = code.toUpperCase();
      output = '';
      clearTimeout(deadline);
      deadline = setDeadline(15 * 60 * 1000, '授权等待已超时，请重新开始。');
      onCode(deviceCode);
    };
    child.stdout.on('data', readCode);
    child.stderr.on('data', readCode);
    child.on('error', (error) => {
      if (error.name !== 'AbortError') failure = new Error('无法启动 GitHub CLI，请检查安装后重试。');
    });
    child.once('close', (code) => {
      clearTimeout(deadline);
      if (signal.aborted) return reject(signal.reason);
      if (code === 0 && !failure) return resolve();
      reject(failure || new Error(deviceCode
        ? 'GitHub 授权未完成或验证码已过期，请重新开始。'
        : '无法向 GitHub 请求授权码，请检查网络后重试。'));
    });
  });
  signal.throwIfAborted();
  const api = await openGitHubApi(systemFetch, executable);
  const user = await api('user');
  signal.throwIfAborted();
  if (typeof user?.login !== 'string' || !user.login) throw new Error('无法确认已登录的 GitHub 账号，请重试。');
  return user.login;
}

async function requestGitHub(fetcher, token, endpoint, body) {
  const isContents = endpoint.includes(`/contents/${FILENAME}`);
  const mediaType = isContents ? 'application/vnd.github.object+json' : 'application/vnd.github+json';
  let response;
  try {
    response = await fetcher(`https://api.github.com/${endpoint}`, {
      method: body ? 'PUT' : 'GET',
      headers: {
        Accept: mediaType,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'WordTrail',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: body ? JSON.stringify(body) : undefined,
      redirect: 'error',
      signal: AbortSignal.timeout(endpoint === 'user' ? 9000 : 35000),
    });
  } catch {
    const error = new Error('无法连接 GitHub，请检查网络或系统代理后重试。');
    error.connectionFailed = true;
    throw error;
  }
  if (!response.ok) {
    await response.body?.cancel().catch(() => {});
    const status = response.status;
    const proxyDenied = status === 403 && !response.headers.has('x-github-request-id');
    const message = status === 401 ? 'GitHub 登录已失效，请重新授权。'
      : proxyDenied ? '网络或代理拒绝了 GitHub 请求，请检查连接后重试。'
      : status === 403 ? 'GitHub 拒绝了请求，请检查仓库访问权限或稍后重试。'
      : status === 429 ? 'GitHub 请求过于频繁，请稍后重试。'
      : status === 404 ? 'GitHub 资源不存在（HTTP 404）。'
      : `GitHub 请求失败（HTTP ${status}）。`;
    throw Object.assign(new Error(message), { status, ...(status === 401 ? { code: AUTH_REQUIRED } : {}) });
  }
  try { return await response.json(); }
  catch { throw new Error('GitHub 返回了无法读取的响应。'); }
}

async function openGitHubApi(systemFetch, executable) {
  const token = await gitHubToken(executable || await locateGitHubCli());
  let fetcher = globalThis.fetch;
  return async (endpoint, body) => {
    try { return await requestGitHub(fetcher, token, endpoint, body); }
    catch (error) {
      if (endpoint !== 'user' || !error.connectionFailed || !systemFetch) throw error;
      fetcher = systemFetch;
      return requestGitHub(fetcher, token, endpoint, body);
    }
  };
}

async function requirePrivateRepository(api) {
  const user = await api('user');
  const owner = typeof user?.login === 'string' ? user.login.trim() : '';
  if (!owner) throw new Error('无法读取当前 GitHub 账号，请重新登录 GitHub CLI 后重试。');

  const repoPath = `repos/${owner}/${REPOSITORY_NAME}`;
  const repo = await api(repoPath).catch((error) => {
    if (error.status !== 404) throw error;
    throw new Error(
      `当前 GitHub 账号 ${owner} 下没有私有仓库 ${REPOSITORY_NAME}。\n` +
      `请先创建：gh repo create ${owner}/${REPOSITORY_NAME} --private --add-readme\n` +
      `也可以打开 https://github.com/new，仓库名填 ${REPOSITORY_NAME}，选择 Private，并勾选 Add a README file。`
    );
  });

  if (repo.private !== true || (repo.visibility && repo.visibility !== 'private')) {
    throw new Error(`仓库 ${owner}/${REPOSITORY_NAME} 不是私有仓库。词库可能包含个人学习记录，请先在仓库 Settings 中改为 Private。`);
  }
  if (repo.fork) {
    throw new Error(`仓库 ${owner}/${REPOSITORY_NAME} 是 fork，请使用自己账号下新建的私有仓库。`);
  }
  if (repo.full_name?.toLowerCase() !== `${owner}/${REPOSITORY_NAME}`.toLowerCase()) {
    throw new Error(`GitHub 返回的仓库不属于当前账号 ${owner}，已停止同步。`);
  }
  if (repo.default_branch !== BRANCH) {
    throw new Error(`仓库默认分支是 ${repo.default_branch || '未知'}，请改为 ${BRANCH} 后再同步。`);
  }
  if (!repo.permissions?.push) {
    throw new Error(`当前账号对 ${owner}/${REPOSITORY_NAME} 没有写权限，请确认仓库属于当前账号。`);
  }
  return { owner, repoPath };
}

async function readRemote(api, repoPath) {
  const file = await api(`${repoPath}/contents/${FILENAME}?ref=${BRANCH}`).catch((error) => {
    if (error.status === 404) return null;
    throw error;
  });
  if (!file) return null;
  if (file.type !== 'file' || file.name !== FILENAME || !isBlobSha(file.sha) ||
      !Number.isSafeInteger(file.size) || file.size < 1 || file.size > MAX_BYTES) {
    throw new Error('GitHub 词库文件格式或大小异常，已停止同步。');
  }
  const blob = file.encoding === 'none' ? await api(`${repoPath}/git/blobs/${file.sha}`) : file;
  if (blob.encoding !== 'base64' || typeof blob.content !== 'string') {
    throw new Error('GitHub 词库文件内容不完整，已停止同步。');
  }
  const bytes = Buffer.from(blob.content, 'base64');
  if (bytes.length !== file.size || gitBlobSha(bytes) !== file.sha) {
    throw new Error('GitHub 词库文件校验失败，已停止同步。');
  }
  let data;
  try { data = learningData(JSON.parse(bytes.toString('utf8'))); }
  catch { throw new Error('GitHub 词库存档格式不兼容，已停止同步。'); }
  return { sha: file.sha, data, hash: snapshotHash(data) };
}

async function upload(api, repoPath, raw, hash, previousSha) {
  const bytes = Buffer.from(raw, 'utf8');
  if (bytes.length > MAX_BYTES) throw new Error('词库备份超过 16 MB。请先使用「导出备份」保存本机数据。');
  const sha = gitBlobSha(bytes);
  try {
    await api(`${repoPath}/contents/${FILENAME}`, {
      message: previousSha ? 'Update WordTrail backup' : 'Create WordTrail backup',
      branch: BRANCH,
      content: bytes.toString('base64'),
      ...(previousSha ? { sha: previousSha } : {}),
    });
  } catch (error) {
    if (error.status === 409 || error.status === 422) {
      throw new Error('GitHub 词库已变化或仓库拒绝了更新，请重新检查同步。');
    }
    throw error;
  }
  const confirmed = await readRemote(api, repoPath);
  if (confirmed?.sha !== sha) throw new Error('GitHub 上的当前版本已变化，请重新检查同步。');
  return { base: { sha, hash }, verified: true, message: '已备份到 GitHub 并校验。' };
}

async function sync(snapshot, choose, { api, systemFetch } = {}) {
  const raw = serialize(snapshot);
  const hash = crypto.createHash('sha256').update(raw).digest('hex');
  api ||= await openGitHubApi(systemFetch);
  const { repoPath } = await requirePrivateRepository(api);

  const remote = await readRemote(api, repoPath);
  const base = snapshot.wordTrailGitHubSync;
  const empty = !Object.keys(snapshot.words).length && !Object.keys(snapshot.activity).length && !snapshot.reviews.length;
  if (!remote) {
    if (base) throw new Error('GitHub 上的备份文件不见了。请从仓库提交历史恢复后再同步。');
    if (empty) return { verified: true, message: '本机和 GitHub 暂无词库记录。' };
    return upload(api, repoPath, raw, hash);
  }

  const remoteBase = { sha: remote.sha, hash: remote.hash };
  if (hash === remote.hash || (base?.sha === remote.sha && base.hash === hash)) {
    return { base: remoteBase, verified: true, message: '本机与 GitHub 词库一致。' };
  }
  if (base?.sha === remote.sha) return upload(api, repoPath, raw, hash, remote.sha);

  if (!(base?.hash === hash || (!base && empty))) {
    const choice = await choose({ localCount: Object.keys(snapshot.words).length, remoteCount: Object.keys(remote.data.words).length });
    if (choice === 'local') return upload(api, repoPath, raw, hash, remote.sha);
    if (choice !== 'remote') return { message: '已取消，本机和 GitHub 的版本都已保留。' };
    if ((await readRemote(api, repoPath))?.sha !== remote.sha) throw new Error('GitHub 词库已变化，请重新检查同步。');
  }

  return { base: remoteBase, data: remote.data, verified: true, message: '已同步 GitHub 词库。' };
}

module.exports = { sync, snapshotHash, locateGitHubCli, authorizeGitHub, AUTH_REQUIRED, DEVICE_URL };
