import { vi } from 'vitest';

// Polyfill untuk Recharts di jsdom
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;

if (typeof window !== 'undefined') {
  window.matchMedia =
    window.matchMedia ||
    ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }));

  window.print = () => {};

  // Recharts memanggil getBoundingClientRect & offsetWidth; pastikan tersedia
  const originalGetBoundingClientRect = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function () {
    const rect = originalGetBoundingClientRect.call(this);
    return { ...rect, width: 800, height: 400 };
  };
  Object.defineProperty(Element.prototype, 'offsetWidth', { configurable: true, get: () => 800 });
  Object.defineProperty(Element.prototype, 'offsetHeight', { configurable: true, get: () => 400 });
}

vi.stubGlobal('scrollTo', () => {});
