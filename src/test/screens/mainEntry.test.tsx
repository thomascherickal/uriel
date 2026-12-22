import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const dom = vi.hoisted(() => ({ render: vi.fn(), createRoot: vi.fn() }));
vi.mock('react-dom/client', () => ({ default: { createRoot: dom.createRoot } }));
vi.mock('../../App', () => ({ App: () => null }));

const sw = { register: vi.fn(), getRegistrations: vi.fn() };
const unregister = vi.fn();
beforeEach(() => {
  vi.resetModules();
  dom.createRoot.mockReturnValue({ render: dom.render });
  sw.register.mockReset().mockImplementation(() => Promise.reject(new Error('no sw')));
  sw.getRegistrations.mockReset().mockResolvedValue([{ unregister }]);
  document.body.innerHTML = '<div id="root"></div>';
  localStorage.clear();
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

async function boot() {
  const add = vi.spyOn(window, 'addEventListener');
  await import('../../main');
  const onLoad = add.mock.calls.find(([type]) => type === 'load')?.[1] as (() => void) | undefined;
  add.mockRestore();
  onLoad?.();
  await new Promise((r) => setTimeout(r, 0));
}

describe('main entry', () => {
  it('wipes legacy storage once, unregisters dev service workers and renders the app', async () => {
    Object.defineProperty(navigator, 'serviceWorker', { value: sw, configurable: true });
    const del = vi.fn();
    vi.stubGlobal('indexedDB', { deleteDatabase: del });
    localStorage.setItem('old', '1');
    await boot();
    expect(localStorage.getItem('old')).toBeNull();
    expect(localStorage.getItem('uriel_clean_slate_v3')).toBe('1');
    expect(del).toHaveBeenCalledWith('DigitalSupervisorVaultDB');
    expect(unregister).toHaveBeenCalled();
    expect(dom.render).toHaveBeenCalled();
  });

  it('registers the production service worker and skips a second wipe', async () => {
    Object.defineProperty(navigator, 'serviceWorker', { value: sw, configurable: true });
    vi.stubEnv('DEV', false);
    vi.stubGlobal('indexedDB', undefined);
    await boot();
    expect(localStorage.getItem('uriel_clean_slate_v3')).toBe('1');
    expect(sw.register).toHaveBeenCalledWith('/sw.js');
    localStorage.setItem('keep', '1');
    vi.resetModules();
    await boot();
    expect(localStorage.getItem('keep')).toBe('1');
  });

  it('skips the service worker inside the installed app', async () => {
    Object.defineProperty(navigator, 'serviceWorker', { value: sw, configurable: true });
    vi.stubGlobal('isTauri', true);
    await boot();
    expect(sw.register).not.toHaveBeenCalled();
    expect(sw.getRegistrations).not.toHaveBeenCalled();
    expect(dom.render).toHaveBeenCalled();
  });

  it('ignores service worker lookup failures in dev', async () => {
    Object.defineProperty(navigator, 'serviceWorker', { value: sw, configurable: true });
    sw.getRegistrations.mockRejectedValue(new Error('blocked'));
    await boot();
    expect(dom.render).toHaveBeenCalled();
  });

  it('survives restricted storage and missing service worker support', async () => {
    delete (navigator as { serviceWorker?: unknown }).serviceWorker;
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('denied'); });
    vi.stubGlobal('indexedDB', undefined);
    await boot();
    expect(dom.render).toHaveBeenCalled();
    vi.restoreAllMocks();
  });
});
