# 图片处理流程

1. 将 PNG/JPG 图片放进 `src/assets/` 或 `public/`，正常添加页面引用。
2. `npm run dev` 启动时自动处理已有图片，运行期间新增、替换图片或添加引用也会自动处理。
3. `npm run build` 构建前自动补齐转换，页面引用改为同目录的 WebP 或 AVIF。

《洛克的迷宫》画廊从 PNG 生成原尺寸 4:4:4 AVIF，第三张质量为 78，其余为 70。设计参考图生成质量为 94 的 WebP。剑与世界封面单独从原 WebP 导出质量为 62 的 AVIF。

其余原图保留。优先无损 WebP，保留原尺寸及透明度；若无损版本比原图更大，尝试质量 90、85、80 的有损 WebP。不会统一强制小于 100KB，以免缩小截图或损害文字清晰度。SVG 和现有 WebP 保持原样。

结果缓存位于 `.astro/image-conversion.json`。原图未变且输出文件 存在时跳过压缩；替换原图或删除输出文件 后自动重新生成。无法解码的文件会提示并跳过，替换文件后重试。

博客正文中的相对图片沿用独立的处理流程，构建时输出为 WebP，并按现有策略控制在 100KiB 以内。

编码规则定义在 `scripts/images/image-rules.mjs`，流程由 `scripts/images/image-pipeline.mjs` 与 `scripts/images/convert-images.mjs` 驱动。

需要手动执行时运行 `npm run images:webp`（即 `node scripts/images/convert-images.mjs`）。开发服务未运行时，保存图片不会触发处理，下次开发启动或构建时自动处理。
