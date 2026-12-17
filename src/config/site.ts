export interface ThemeColor {
  color: string;
  media?: string;
}

export const site = {
  author: 'Orca丶',
  locale: 'zh-CN',
  timeZone: 'Asia/Shanghai',
  favicon: '/favicon.svg?v=2',
  poweredBy: '本网站基于 Astro 构建',
  copyright: '© 2026 Orca丶. 保留所有权利。',
  shortCopyright: '© 2026 Orca丶',
  themeColors: [
    { color: '#f7f6f0', media: '(prefers-color-scheme: light)' },
    { color: '#171a16', media: '(prefers-color-scheme: dark)' },
  ] as readonly ThemeColor[],
} as const;
