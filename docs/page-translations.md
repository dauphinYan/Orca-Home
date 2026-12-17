# 页面中英文切换

导航栏使用通用组件 `src/components/site/LanguageSwitch.astro`。组件通过 `src/i18n/translations.ts` 中的 `getPageTranslations(Astro.url.pathname)` 查找翻译配置：有匹配配置时渲染切换按钮，无配置时不渲染按钮。现有主页、文章布局、文章总览页与源码解读专区均已接入；独立专题页（如 `/project/lockknock/`）未配置翻译时不显示按钮。

在 `src/i18n/pages/` 新建 `.ts` 文件即可通过 `import.meta.glob` 自动注册，无需修改组件或注册表。例如：

```ts
import type { PageTranslationConfig } from '../translations';

export default {
  path: '/project/lockknock/',
  scope: 'page',
  messages: {
    '游戏介绍': 'About the Game',
    '洛克的迷宫': "Lock's Labyrinth",
  },
} satisfies PageTranslationConfig;
```

- `path` 填写页面或分区路由前缀，末尾斜杠可省略。
- `scope` 可选 `'page'`（默认，精确匹配单个页面）或 `'section'`（按路径前缀匹配整个子路由，如 `/article` 覆盖 `/article/*`）。同一 `scope` 下的重复路径会在构建时报错。
- 全站共享词条（主导航、页脚等）统一维护在 `src/i18n/common.ts` 的 `commonMessages` 中，会在匹配到页面或分区配置时自动合并，无需在各页面重复编写。

`messages` 的键为原始中文，值为英文。支持文本节点、页面标题、描述、图片 `alt` 和 `aria-label`；未配置的内容保留原文。文本需匹配完整文本节点，跨段落或带内联标签的句子应按文本节点分别配置。不会替换代码、样式和语言按钮本身。

主导航链接通过 `src/config/navigation.ts` 与 `SiteNavigation.astro` 输出 `data-i18n-en` 属性，由 `PageTranslator` 自动切换；普通页面中带数量等动态数据的纯文本也可使用 `data-i18n-en="英文"`。

日期随所选语言按 `Asia/Shanghai` 时区格式化，语言偏好保存在 `orca-language`（兼容读取旧键 `orca-home-language`），跨已配置页面共享。无配置页面保持原始中文。切换后会通过 `src/i18n/client.ts` 的 `dispatchLanguageChange()` 触发 `site:language-change` 事件，动态交互类可通过 `onLanguageChange()` 订阅刷新。

新建独立页面时，使用 `BaseLayout.astro` 会自动包含导航与 `<LanguageSwitch />`；若使用自定义头部，将 `<LanguageSwitch />` 放在导航栏最右侧即可。页面特殊排版需要自行适配较长的英文文案。
