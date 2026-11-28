const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

function load(file) {
  const context = vm.createContext({URL, Response, Request, Headers, AbortController,
    setTimeout, clearTimeout, console});
  const source = fs.readFileSync(path.join(__dirname, file), 'utf8');
  vm.runInContext(source.replace('export default {', 'globalThis.worker = {'), context);
  return context;
}

(async () => {
  const status = load('portal-status-api.js');
  const markdown = load('amsyar-markdown-agent.js');
  const inventory = context => JSON.parse(vm.runInContext('JSON.stringify(SERVICES)', context));
  const services = inventory(status);
  assert.deepEqual(services, inventory(markdown));
  assert.equal(new Set(services.map(s => s.key)).size, services.length);
  const docs = services.find(s => s.key === 'docs');
  assert.equal(docs.healthUrl, 'https://docs.amsyarputra.net/healthz');
  assert.equal(docs.access, 'public');
  assert.equal(services.find(s => s.key === 'shlink').name, 'Mini Links');
  assert.equal(services.find(s => s.key === 'shlink').access, 'cloudflare-access');
  const short = services.find(s => s.key === 'short');
  assert.equal(short.healthUrl, 'https://s.amsyarputra.net/healthz');
  for (const key of ['docs', 'short']) {
    let canceled = false;
    status.fetch = async url => {
      assert.equal(url, services.find(s => s.key === key).healthUrl);
      return {status: 200, headers: new Headers(), body: {cancel: async () => { canceled = true; }}};
    };
    const result = await vm.runInContext(`checkService(SERVICES.find(s => s.key === '${key}'), {}, new Date().toISOString())`, status);
    assert.equal(result.status, 'online');
    assert.equal(canceled, true);
  }
  assert.match(vm.runInContext('homepageMarkdown()', markdown), /Document Studio/);
  const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, '../.well-known/api-catalog.json')));
  assert(catalog.linkset[0].item.some(s => s.href === docs.url));
  const catalogUrls = items => items.map(item => new URL(item.href).href).sort();
  const workerCatalog = await markdown.worker.fetch(new Request('https://amsyarputra.net/.well-known/api-catalog'));
  assert.equal(workerCatalog.status, 200);
  assert.deepEqual(catalogUrls((await workerCatalog.json()).linkset[0].item), catalogUrls(catalog.linkset[0].item));
  assert.equal(catalog.linkset[0].item.length, 15);
  assert.equal(services.length, 14);
  const qrUrl = 'https://amsyarputra.net/tools/qr/';
  assert.equal(services.some(service => service.url === qrUrl || service.key === 'qr'), false);
  assert.match(vm.runInContext('homepageMarkdown()', markdown), /\[ap\. qr\]\(https:\/\/amsyarputra\.net\/tools\/qr\/\)/);
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  assert.match(html, /href="\/tools\/qr\/" data-service="qr"/);
  assert.equal((html.match(/data-service="/g) || []).length, 14);
  assert.match(html, /14 destinations/);
  assert.match(html, /14 applications/);
  assert.doesNotMatch(html, /data-status-key="qr"/);
  assert.match(html, /data-status-key="docs"/);
  assert.match(html, /data-service="shlink"/);
  assert.match(html, /<h3>Mini Links<\/h3>/);
  console.log('PASS: matching status inventories, status probe disposal, approved portal listings and static/Worker discovery parity');
})().catch(error => {console.error(error); process.exitCode = 1;});
