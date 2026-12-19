import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// jsdom has no matchMedia. Report reduced motion so animations stay off in tests.
window.matchMedia = vi.fn((query) => ({
  matches: query.includes('prefers-reduced-motion'),
  media: query,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
}));

afterEach(() => {
  cleanup();
  localStorage.clear();
});
