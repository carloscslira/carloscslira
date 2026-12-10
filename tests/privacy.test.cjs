'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const consentSource = readFileSync(join(__dirname, '../assets/js/consent.js'), 'utf8');
const mainSource = readFileSync(join(__dirname, '../assets/js/script.js'), 'utf8');
const key = 'ccsite-cookie-preferences-v1';

function page({ saved, blockedStorage = false, scriptPath = '/assets/js/consent.js' } = {}) {
  const requests = [];
  const ready = [];
  const elements = [];
  const storage = new Map(saved === undefined ? [] : [[key, saved]]);
  let reloads = 0;
  function element(tag) {
    return {
      tag, hidden: false, listeners: {}, attributes: {},
      classList: { add() {}, remove() {}, toggle() {} },
      setAttribute(name, value) { this.attributes[name] = value; },
      addEventListener(name, fn) { this.listeners[name] = fn; },
      querySelector() { return { focus() {} }; },
      focus() {},
    };
  }
  const document = {
    currentScript: { src: 'https://example.test' + scriptPath },
    head: { appendChild(e) { requests.push(e.src); } },
    body: { classList: { add() {}, remove() {}, toggle() {} }, appendChild(e) { elements.push(e); } },
    createElement: element,
    addEventListener(name, fn) { if (name === 'DOMContentLoaded') ready.push(fn); },
    querySelectorAll() { return []; },
    getElementById() { return element('main'); },
  };
  const context = vm.createContext({
    document, URL, Date,
    localStorage: {
      getItem(k) { if (blockedStorage) throw Error('Blocked'); return storage.get(k) ?? null; },
      setItem(k, value) { if (blockedStorage) throw Error('Blocked'); storage.set(k, value); },
    },
    location: { reload() { reloads += 1; } },
  });
  context.window = context;
  vm.runInContext(consentSource, context);
  ready.forEach(fn => fn());
  const banner = elements[0];
  function choose(value) {
    banner.listeners.click({ target: { closest() { return { dataset: { consent: value } }; } } });
  }
  return { context, requests, banner, choose, storage, reloads: () => reloads };
}

test('primeira visita não carrega publicidade e começa com todos os consentimentos negados', () => {
  const p = page();
  assert.equal(p.requests.length, 0);
  assert.equal(p.banner.hidden, false);
  const entry = Array.from(p.context.dataLayer[0]);
  assert.equal(entry[0], 'consent');
  assert.ok(Object.values(entry[2]).every(v => v === 'denied'));
});

test('recusar permite continuar sem publicidade e persiste a escolha', () => {
  const p = page();
  p.choose('reject');
  assert.equal(p.requests.length, 0);
  assert.equal(p.banner.hidden, true);
  assert.equal(JSON.parse(p.storage.get(key)).advertising, false);
  assert.equal(page({ saved: p.storage.get(key) }).requests.length, 0);
});

test('aceitar carrega cada script apenas uma vez, inclusive ao reabrir preferências', () => {
  const p = page();
  p.choose('accept');
  assert.equal(p.requests.length, 2);
  assert.equal(p.context.sitePrivacy.advertisingAllowed(), true);
  p.context.sitePrivacy.open();
  assert.equal(p.banner.hidden, false);
  p.choose('accept');
  assert.equal(p.requests.length, 2);
  const updates = p.context.dataLayer.map(x => Array.from(x)).filter(x => x[0] === 'consent' && x[1] === 'update');
  assert.equal(updates.at(-1)[2].ad_personalization, 'denied');
  assert.equal(updates.at(-1)[2].analytics_storage, 'denied');
});

test('revogar bloqueia os próximos eventos e recarrega sem a autorização antiga', () => {
  const p = page();
  p.choose('accept');
  p.context.sitePrivacy.open();
  p.choose('reject');
  assert.equal(p.context.sitePrivacy.advertisingAllowed(), false);
  assert.equal(p.reloads(), 1);
  const next = page({ saved: p.storage.get(key) });
  assert.equal(next.requests.length, 0);
  assert.equal(next.banner.hidden, true);
});

test('preferências expiradas, futuras ou inválidas exigem nova escolha', () => {
  for (const saved of [
    '{invalid',
    JSON.stringify({ advertising: true, savedAt: Date.now() - 181 * 86400000 }),
    JSON.stringify({ advertising: true, savedAt: Date.now() + 86400000 }),
    JSON.stringify({ advertising: 'true', savedAt: Date.now() }),
  ]) {
    const p = page({ saved });
    assert.equal(p.requests.length, 0);
    assert.equal(p.banner.hidden, false);
  }
});

test('armazenamento bloqueado não impede recusa ou navegação', () => {
  const p = page({ blockedStorage: true });
  p.choose('reject');
  assert.equal(p.banner.hidden, true);
  assert.equal(p.requests.length, 0);
});

test('link da política funciona também em instalação sob um subdiretório', () => {
  const p = page({ scriptPath: '/ccsite/assets/js/consent.js' });
  assert.ok(p.banner.innerHTML.includes('https://example.test/ccsite/paginas/privacidade/'));
});

test('clique não gera evento antes da autorização nem depois da revogação', () => {
  const p = page();
  vm.runInContext(mainSource, p.context);
  const link = { closest() { return null; } };
  const before = p.context.dataLayer.length;
  p.context.trackWhatsAppClick(link);
  assert.equal(p.context.dataLayer.length, before);
  p.choose('accept');
  const allowed = p.context.dataLayer.length;
  p.context.trackWhatsAppClick(link);
  assert.equal(p.context.dataLayer.length, allowed + 2);
  const event = Array.from(p.context.dataLayer.at(-1));
  assert.equal(event[1], 'conversion');
  assert.equal(event[2].value, undefined);
  p.choose('reject');
  const revoked = p.context.dataLayer.length;
  p.context.trackWhatsAppClick(link);
  assert.equal(p.context.dataLayer.length, revoked);
});
