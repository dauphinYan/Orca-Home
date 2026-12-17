export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function darkColorSchemeQuery(): MediaQueryList {
  return window.matchMedia('(prefers-color-scheme: dark)');
}
