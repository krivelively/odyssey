# 奥德赛 · Odyssey

[访问设定集](https://krivelively.github.io/odyssey/) · [葬送的魔法](https://krivelively.github.io/odyssey/magic.html)

使用 Astro 生成的 Minecraft 整合包设定集。世界设定、魔法、风景、模组、创意和任务六个篇章目前保留空表，支持搜索篇章、键盘切换、直接链接到分表。

## 本地运行

使用 Node.js 24 和 npm。

```sh
npm ci
npm run dev
```

执行 `npm run build` 后可直接打开 `dist/index.html`。在 [src/pages-data.js](src/pages-data.js) 中维护篇章、表头和内容。给相应的 `table` 调用传入第六个参数，按表头顺序填写二维数组，首列会作为搜索标题。

## 发布

每次推送到 `main` 后，[GitHub Actions](https://github.com/krivelively/odyssey/actions/workflows/pages.yml) 都会重新构建并将 `dist` 发布到 GitHub Pages。也可以在工作流页面手动运行。
