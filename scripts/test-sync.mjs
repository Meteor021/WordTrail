import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { sync, locateGitHubCli } = require('../github-sync.js');

const EMPTY = { version: 1, words: {}, activity: {}, reviews: [] };
const WITH_WORD = {
  version: 1,
  words: { apple: { w: 'apple', t: '苹果' } },
  activity: {},
  reviews: [],
};

function notFound() {
  return Object.assign(new Error('Not Found'), { status: 404 });
}

function privateRepo(login, overrides = {}) {
  return {
    private: true,
    visibility: 'private',
    fork: false,
    full_name: `${login}/wordtrail-backup`,
    default_branch: 'main',
    permissions: { push: true },
    ...overrides,
  };
}

function filePayload(bytes) {
  const sha = crypto.createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
  return {
    type: 'file',
    name: 'wordtrail.json',
    sha,
    size: bytes.length,
    encoding: 'base64',
    content: bytes.toString('base64'),
  };
}

function makeApi({ login = 'alice', repo = privateRepo(login), initial = null, allowWrite = true } = {}) {
  let stored = initial;
  const calls = [];
  const api = async (endpoint, body) => {
    calls.push({ endpoint, body });
    if (endpoint === 'user') return { login };
    if (endpoint === `repos/${login}/wordtrail-backup`) {
      if (!repo) throw notFound();
      return repo;
    }
    const contents = `repos/${login}/wordtrail-backup/contents/wordtrail.json`;
    if (endpoint.startsWith(`${contents}?ref=`)) {
      return stored ? filePayload(stored) : null;
    }
    if (endpoint === contents) {
      if (!allowWrite) throw Object.assign(new Error('Forbidden'), { status: 403 });
      if (!body || typeof body.content !== 'string') throw new Error('missing content');
      stored = Buffer.from(body.content, 'base64');
      return { content: { sha: filePayload(stored).sha } };
    }
    if (endpoint.startsWith(`repos/${login}/wordtrail-backup/git/blobs/`)) {
      return stored ? filePayload(stored) : notFound();
    }
    throw new Error(`unexpected endpoint: ${endpoint}`);
  };
  return { api, calls };
}

const tests = [];
function test(name, fn) { tests.push({ name, fn }); }

test('missing repo tells the current user how to create a private wordtrail-backup', async () => {
  const { api } = makeApi({ login: 'alice', repo: null });
  await assert.rejects(
    () => sync(EMPTY, () => 'cancel', { api }),
    /alice\/wordtrail-backup/,
  );
  await assert.rejects(
    () => sync(EMPTY, () => 'cancel', { api }),
    /gh repo create alice\/wordtrail-backup --private --add-readme/,
  );
});

test('public repo is rejected', async () => {
  const { api } = makeApi({
    login: 'alice',
    repo: privateRepo('alice', { private: false, visibility: 'public' }),
  });
  await assert.rejects(() => sync(EMPTY, () => 'cancel', { api }), /不是私有仓库/);
});

test('repo belonging to another account is rejected', async () => {
  const { api } = makeApi({
    login: 'alice',
    repo: privateRepo('alice', { full_name: 'mallory/wordtrail-backup' }),
  });
  await assert.rejects(() => sync(EMPTY, () => 'cancel', { api }), /不属于当前账号 alice/);
});

test('fork repo is rejected', async () => {
  const { api } = makeApi({
    login: 'alice',
    repo: privateRepo('alice', { fork: true }),
  });
  await assert.rejects(() => sync(EMPTY, () => 'cancel', { api }), /是 fork/);
});

test('non-main default branch is rejected', async () => {
  const { api } = makeApi({
    login: 'alice',
    repo: privateRepo('alice', { default_branch: 'master' }),
  });
  await assert.rejects(() => sync(EMPTY, () => 'cancel', { api }), /默认分支/);
});

test('repo without push permission is rejected', async () => {
  const { api } = makeApi({
    login: 'alice',
    repo: privateRepo('alice', { permissions: { push: false } }),
  });
  await assert.rejects(() => sync(EMPTY, () => 'cancel', { api }), /没有写权限/);
});

test('valid private empty repo succeeds without writing', async () => {
  const { api, calls } = makeApi({ login: 'alice' });
  const result = await sync(EMPTY, () => 'cancel', { api });
  assert.equal(result.verified, true);
  assert.match(result.message, /暂无词库记录/);
  assert.equal(calls.some(({ body }) => body), false);
});

test('valid private repo uploads to the dynamically resolved owner path', async () => {
  const { api, calls } = makeApi({ login: 'alice' });
  const result = await sync(WITH_WORD, () => 'cancel', { api });
  assert.equal(result.verified, true);
  assert.match(result.message, /已备份到 GitHub 并校验/);
  const put = calls.find(({ body }) => body);
  assert.ok(put);
  assert.equal(put.endpoint, 'repos/alice/wordtrail-backup/contents/wordtrail.json');
  assert.equal(calls.every(({ endpoint }) => endpoint === 'user' || endpoint.startsWith('repos/alice/')), true);
});

test('locateGitHubCli finds gh on PATH', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'wordtrail-gh-'));
  const name = process.platform === 'win32' ? 'gh.exe' : 'gh';
  const executable = path.join(dir, name);
  await fs.writeFile(executable, '#!/bin/sh\nexit 0\n');
  const oldPath = process.env.PATH;
  const oldOverride = process.env.WORDTRAIL_GH;
  delete process.env.WORDTRAIL_GH;
  process.env.PATH = `${dir}${path.delimiter}${oldPath || ''}`;
  try {
    assert.equal(await locateGitHubCli(), executable);
  } finally {
    process.env.PATH = oldPath;
    if (oldOverride === undefined) delete process.env.WORDTRAIL_GH;
    else process.env.WORDTRAIL_GH = oldOverride;
    await fs.rm(dir, { recursive: true, force: true });
  }
});

let failed = 0;
for (const { name, fn } of tests) {
  try {
    await fn();
    console.log(`ok - ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`not ok - ${name}`);
    console.error(error);
  }
}
if (failed) {
  console.error(`\n${failed} test(s) failed`);
  process.exit(1);
}
console.log(`\n${tests.length} sync isolation tests passed`);
