import test from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from '../server.mjs';

test('HTTP server serves the real application and rejects unrelated files and methods', async () => {
  const server = createAppServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const page = await fetch(base);
    assert.equal(page.status, 200);
    assert.match(page.headers.get('content-type'), /text\/html/);
    assert.match(page.headers.get('content-security-policy'), /default-src 'self'/);
    assert.match(await page.text(), /Your recipe collection/);
    const module = await fetch(`${base}/src/core.js`);
    assert.match(module.headers.get('content-type'), /javascript/);
    assert.match(await module.text(), /createRecipe/);
    for (const path of ['/.git/config', '/package.json', '/test/core.test.js', '/%2e%2e/package.json']) {
      assert.equal((await fetch(`${base}${path}`)).status, 404);
    }
    const rejected = await fetch(base, { method: 'POST', body: 'x' });
    assert.equal(rejected.status, 405);
    assert.equal(rejected.headers.get('allow'), 'GET, HEAD');
    const head = await fetch(base, { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), '');
    assert.ok(Number(head.headers.get('content-length')) > 0);
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
});
