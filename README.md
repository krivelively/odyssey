# 奥德赛 · Odyssey

[访问设定集](https://krivelively.github.io/odyssey/) · [葬送的魔法](https://krivelively.github.io/odyssey/magic.html)

使用 Astro 生成的 Minecraft 整合包设定集。[魔法图鉴](https://krivelively.github.io/odyssey/grimoire/) 收录 V67 的 51 项可研习魔法、5 项元素试演，另收录 V71 咒术整合版的空间斩、虚式·茈和灶·开。魔法一览按名称关联演示，视频与同名封面位于 `public/grimoire/media`。魔法共鸣与图鉴共用录像，轮盘和培养教程放在 `public/grimoire/guide`。全部视频为 720p60。任务与商店提供独立的本地编辑器。

## 本地编辑

- [任务管理](https://krivelively.github.io/odyssey/quest-manager.html) 支持按章节编辑任务、拖动节点、生成后续任务、检查前置关系和自动排布。可导入旧版整站 JSON，仅读取 questChapters 字段。
- [商店管理](https://krivelively.github.io/odyssey/shop-manager.html) 按店名分开记录商品。售价与回收价按组结算，回收价留空表示不回收，库存留空表示不限量，库存为零表示售罄。
- 点击章节或店名旁的羽笔可改名或删除。新记录需点击创建，已有记录的有效修改自动保存在当前浏览器中。撤销仅在当前页面会话有效。
- 两个编辑器分开导出 JSON。导入会替换对应编辑器的全部记录，请先备份。更换设备、浏览器或从本地文件切换到公网时，可通过 JSON 迁移。数据不上传到 GitHub，不会自动应用到游戏服务器。

## 本地运行

使用 Node.js 24 和 npm。

```sh
npm ci
npm run dev
```

执行 `npm run build` 后可直接打开 `dist/index.html`。在 [src/pages-data.js](src/pages-data.js) 中维护篇章、表头和内容。给相应的 `table` 调用传入第六个参数，按表头顺序填写二维数组，首列会作为搜索标题。

## 发布

每次推送到 `main` 后，[GitHub Actions](https://github.com/krivelively/odyssey/actions/workflows/pages.yml) 都会重新构建并将 `dist` 发布到 GitHub Pages。也可以在工作流页面手动运行。
