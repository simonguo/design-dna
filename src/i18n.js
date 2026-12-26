import { readFileSync } from 'node:fs';
export const locales = Object.fromEntries(
  ['en', 'zh-CN', 'ja', 'es'].map((lang) => [
    lang,
    JSON.parse(readFileSync(new URL('./locales/' + lang + '.json', import.meta.url), 'utf8')),
  ])
);

export function locale(input) {
  const language = (input || 'auto').toLowerCase().split(/[-_.]/)[0];
  if (language === 'auto') return locale(Intl.DateTimeFormat().resolvedOptions().locale) || 'en';
  const key = language === 'zh' ? 'zh-CN' : language;
  return Object.hasOwn(locales, key) ? key : undefined;
}
export function count(template, number) {
  return template.replace('{n}', number);
}
