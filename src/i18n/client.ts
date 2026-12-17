export function localize(zh: string, en: string) {
  return document.documentElement.lang === 'en' ? en : zh;
}
