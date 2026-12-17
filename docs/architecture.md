# 项目架构

## 分层与依赖方向

项目采用单向分层架构，构建期与浏览器端职责分离，统一通过 `@/*` 路径别名引用 `src/*`：

```text
config/（站点常量与路由）
  ↓
data/（纯静态内容与资源引用）
  ↓
lib/（构建期领域逻辑：文章、日期、标签、Git 历史）
  ↓
components/ & layouts/（展示组件与页面骨架）
  ↓
pages/（路由入口，只负责数据组装与组件编排）

scripts/（src/scripts/ 下按功能拆分的浏览器端交互类）
```

- `src/config/` 不依赖 Node 内置模块，可同时在构建期与客户端脚本中引用。
- `src/lib/` 封装服务端构建逻辑（例如 `src/lib/git/file-history.ts` 调用 `git log`），禁止被客户端脚本引入。
- `src/scripts/` 每个交互功能封装为独立类，统一提供 `static mount()`，在目标 DOM 缺失时安全返回 `undefined`。

## 目录结构

```text
src/
  config/
    site.ts                  # 站点元信息、语言与时区、主题色、页脚版权
    routes.ts                # 路由常量与路径生成函数
    navigation.ts            # 主导航配置与链接解析
  data/
    types.ts                 # 领域数据类型定义
    profile.ts               # 个人资料与联系方式列表
    projects.ts              # 作品列表与 getProject() 查询
    skills.ts                # 首页技能图标配置
    blog-placeholders.ts     # 首页文章占位卡片
    project-pages/
      lock-knock.ts          # 《洛克的迷宫》专题页资源与视频配置
  lib/
    git/
      file-history.ts        # 按 pathspec 缓存 Git 最近提交时间
    blog/
      posts.ts               # 已发布文章查询与排序
      dates.ts               # 文章发布/更新日期格式化与汇总
      tags.ts                # 标签规范化与展示文本拼接
      source-reading.ts      # 源码解读专区筛选、主题统计与推荐逻辑
  i18n/
    common.ts                # 全站共享中英文词条（导航、页脚等）
    translations.ts          # 页面/分区翻译自动注册与合并
    client.ts                # 浏览器端语言状态与事件辅助函数
    pages/
      home.ts                # 首页翻译配置（page 级）
      article.ts             # 文章系统翻译配置（section 级，覆盖 /article/*）
  layouts/
    BaseLayout.astro         # 标准页面骨架（DocumentHead + 导航 + LanguageSwitch）
    ArticleDetailLayout.astro# 长文章阅读页骨架（进度条、装饰、返回顶部、Mermaid）
  components/
    site/                    # DocumentHead, SiteNavigation, LanguageSwitch
    common/                  # Icon, MotionReveal, MediaViewer
    home/                    # 首页各区块与 SectionHeading / BlogCard
    project/                 # ProjectCard, ProjectDialog
    article/                 # ArticleListRow, ArticleOutlineNav, PostDates, PostTags, SourceReadingCard
  pages/
    index.astro              # 首页
    article/
      index.astro            # 文章总览页
      unreal-engine/source-reading/index.astro  # 虚幻引擎源码解读专区
      blog/[...slug].astro   # 文章详情页
    project/
      lockknock.astro        # 《洛克的迷宫》独立专题页
  scripts/
    shared/                  # frame-scheduler.ts, media-preferences.ts
    language/                # LanguageSwitch, PageTranslator, language-preference
    media-viewer/            # MediaViewer, ViewerTransform, ViewerGestures, viewer-media, preview-trigger
    article/                 # ArticleReader, BackToTop, CodeBlocks, FooterClearance, ReadingProgress, MermaidDiagrams
      outline/               # ArticleOutline, OutlineDrawer, outline-tree
    source-reading/          # SourceReadingFilter
    home/                    # SectionScrollSpy
    project/                 # ProjectDialogs, ProjectGallery
    motion/                  # MotionReveal
  styles/                    # 全局主题 Token 与页面样式表
  content/blog/              # 本地 Markdown 博客源与发布模板
  assets/                    # 静态图片资源（按 projects / icons / profile / home 分类）

scripts/
  shared/project-paths.mjs   # 仓库根目录、博客目录与文件遍历辅助
  images/                    # 资源图片自动转换（convert-images, image-pipeline, image-rules, image-cache, reference-rewriter）
  blog-images/               # 博客 Markdown 相对图片压缩与交付（remarkBlogImages, blogImageDelivery）
  blog/                      # 交互式创建草稿 CLI（new-blog, post-path, post-template, prompt）
```

## 如何扩展

- **新增标准页面**：在 `src/pages/` 新建 `.astro` 页面，使用 `BaseLayout.astro`；若需独立 `<head>`（如专题页自定义主题色），使用 `DocumentHead.astro`。页面专属 CSS 在布局导入之后引入，确保覆盖 `global.css`。
- **新增首页区块**：在 `src/components/home/` 新建组件并复用 `SectionHeading.astro`，在 `src/pages/index.astro` 中按顺序组装；若需纳入顶部导航高亮，在 `src/config/navigation.ts` 添加导航项，并在对应区块根节点设置相同的 `id`。
- **新增项目与专题页**：在 `src/data/projects.ts` 添加项目条目；有独立页面时在 `src/config/routes.ts` 注册路由，在 `src/data/project-pages/` 放置页面资源与配置，并在 `src/pages/project/` 新建路由页面（通过 `getProject()` 读取基础信息）。无独立页面时自动复用 `ProjectDialog.astro`。
- **新增客户端交互功能**：在 `src/scripts/<feature>/` 新建类并提供 `static mount()`，在需要响应语言切换时订阅 `onLanguageChange()`，在对应组件或布局的 `<script>` 中调用 `mount()`。
- **新增翻译配置**：在 `src/i18n/pages/` 新建 `.ts` 文件导出 `PageTranslationConfig`（无需手动注册）。单页配置使用默认 `scope: 'page'`，整块路由前缀共享配置使用 `scope: 'section'`。
- **新增图片处理规则**：在 `scripts/images/image-rules.mjs` 的 `imageRules` 数组中按匹配优先级插入规则对象（包含 `name`、`match`、`extension`、`label`、`encode`），无需修改编排脚本。

## 主题、代码块与图表

- **主题系统**：`src/styles/global.css` 定义表面色、文本、边框、装饰与代码块 Token，并在 `prefers-color-scheme: dark` 下切换深色纸面配色。`astro.config.mjs` 为 Shiki 配置 `github-light` / `github-dark` 双主题 CSS 变量，并支持常见语言别名（如 `c++`、`c#`、`sh`、`yml`）。
- **文章渲染与大纲**：`ArticleDetailLayout.astro` 配合 `ArticleReader` 与 `ArticleOutline` 在浏览器端为 `h2`~`h4` 生成锚点与可折叠目录，高亮当前阅读章节；窄屏或正文留白不足时由 `OutlineDrawer` 切换为底部抽屉按钮。
- **Mermaid 图表**：`astro.config.mjs` 将 `mermaid` 排除在 Shiki 之外；`MermaidDiagrams` 在图表接近视口时动态加载 Mermaid，按系统配色重绘，并为渲染后的 SVG 启用 `MediaViewer` 放大查看。

## 图片与博客交付

- **页面资源图片**：`scripts/images/image-pipeline.mjs` 在 `npm run dev` 与 `npm run build` 期间自动调用 `convertImages()`，按规则将 `src/assets/` 与 `public/` 中的 PNG/JPG 转为 WebP/AVIF 并更新 `src/` 内的引用；结果缓存在 `.astro/image-conversion.json`。
- **博客正文图片**：`scripts/blog-images/` 注册为 Remark 插件与 Astro 构建集成，将 Markdown 相对路径图片压缩为 100KiB 以内的静态 WebP 输出到 `public/_blog-images/` 并复制到构建产物中。详见 `docs/blog-images.md`。
- **新建博客草稿**：运行 `npm run blog:new`（对应 `scripts/blog/new-blog.mjs`）按提示生成带 frontmatter 与 `draft: true` 的 Markdown 草稿。
