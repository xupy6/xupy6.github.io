# xupy6.github.io

xupy6 的个人主页：简历、项目索引与博客。纯静态站点，无构建步骤，推送即发布。

**线上地址：<https://xupy6.github.io>**

<p>
  <img alt="HTML" src="https://img.shields.io/badge/HTML-5-e34f26?style=flat-square&logo=html5&logoColor=white">
  <img alt="CSS" src="https://img.shields.io/badge/CSS-3-1572b6?style=flat-square&logo=css3&logoColor=white">
  <img alt="JS" src="https://img.shields.io/badge/JavaScript-ES2022-f7df1e?style=flat-square&logo=javascript&logoColor=black">
  <img alt="Pages" src="https://img.shields.io/badge/Hosted%20on-GitHub%20Pages-222?style=flat-square&logo=github">
</p>

## 页面

| 路径 | 内容 |
| --- | --- |
| `/` | 简历式主页：个人信息、项目、贡献热力图、每日一图、在线音乐、终端 AGENT 动画 |
| `/projects.html` | Selected Work 独立页 |
| `/blog.html` | 博客列表与阅读页（Markdown 渲染、标签筛选、搜索） |
| `/projects/relation-slice/` | Relation Slice 前端构建产物的静态副本 |
| `/projects/autofin/` | AutoFin Flask 前端模板同步出的静态副本 |

## 特性

- **无构建**：直接编辑 HTML / CSS / JS，提交后 GitHub Pages 自动发布。
- **主题与动效**：4 组配色、拉绳开关、悬浮导航、卡片动效，全部原生实现。
- **数据有兜底**：GitHub 仓库、贡献热力图、每日一图、音乐都优先走公开 API，失败时回退到 `data/*.json` 或本地资源。
- **博客**：`blogs/*.md` + front matter，前端读取 `blogs/index.json` 渲染，带标签筛选与全文搜索。

## 目录

```text
.
├── index.html            # 主页
├── projects.html         # 项目页
├── blog.html / blog.js   # 博客页与 Markdown 渲染
├── blogs/                # 博客文章（*.md）与 index.json
├── home.css / home.js    # 主页样式与交互（仓库列表、热力图、音乐、AGENT）
├── styles.css / script.js# 旧版样式（博客早期使用）
├── data/                 # 仓库快照与贡献热力图快照
├── assets/               # 每日一图回退、像素宠物等
├── music/                # 本地音乐回退曲目
└── projects/             # 子项目静态副本
```

## 本地预览

```bash
python3 -m http.server 8000
# 打开 http://127.0.0.1:8000
```

## 外部数据与降级

| 数据 | 来源 | 兜底 |
| --- | --- | --- |
| 项目列表 | GitHub 公开 API | `data/repos.json` |
| 贡献热力图 | `github-contributions-api.jogruber.de` | `data/contributions.json` |
| 每日一图 | `api.xygeng.cn/bing/` | Bing 图 / `assets/daily-fallback.svg` |
| 在线音乐 | Meting 开源 API | `music/tracks.json` |

更新仓库快照：

```bash
gh api 'users/xupy6/repos?per_page=100' \
  --jq '[.[] | {name,full_name,html_url,description,language,stargazers_count,pushed_at,fork,archived,topics}]' \
  > data/repos.json
```

## 写博客

1. 在 `blogs/` 新建 Markdown，文件名带日期，例如 `2026-12-05-chatroom.md`。
2. 头部 front matter：

```markdown
---
title: 标题
date: 2026-12-05
summary: 一句话摘要
tags: Agent, 工程
---
```

3. 在 `blogs/index.json` 里补一条索引，或由后台系统自动重建。
4. 提交并推送。

## 发布

仓库名为 `xupy6.github.io`，GitHub Pages 会把默认分支根目录直接发布为站点。推送到 `main` 即上线，通常 1 分钟内生效。

## 许可

内容（文章、图片）版权归作者所有；代码部分可参考，转载请注明来源。
