# xupy6.github.io

xupy6 的 GitHub Pages 个人主页与简历。

访问地址：

- https://xupy6.github.io/

## 维护方式

这是一个纯静态站点，不依赖 Node、Vite 或构建流程。修改以下文件后直接提交并推送即可自动更新：

- `index.html`：简历式主页内容（项目默认隐藏）
- `projects.html`：Selected Work 独立页，左栏进入
- `home.css`：主页 / 项目页的视觉样式与 4 组配色
- `home.js`：GitHub 仓库自动获取、每日一图、Meting 在线音乐、AGENT ASCII 打字/运行、拉绳工具与配色切换
- `data/repos.json`：GitHub API 限流时使用的公开仓库快照
- `data/contributions.json`：GitHub 贡献热力图快照
- `assets/daily-fallback.svg`：每日一图的本地回退图
- `music/1–3.mp3`、`music/tracks.json`：本地音乐播放器回退曲目
- `styles.css` / `script.js`：博客页面沿用的旧样式与交互

## 主页外部数据

- 项目列表：优先请求 GitHub 公开 API；失败时读取 `data/repos.json` 快照。
- 每日一图：`api.xygeng.cn/bing/`；失败时回退到 Bing 图片或本地 SVG。
- 热力图：`github-contributions-api.jogruber.de`，失败时读取 `data/contributions.json`；自绘为无标签的极简网格。
- 音乐：优先读取 Meting 开源音乐 API，失败时回退 `music/tracks.json`；支持播放、切歌、进度与暂停。
- 终端：运行 `agent.txt` 后显示 `/ \ | _` 组成的 AGENT ASCII 字，不使用 Canvas 循环动画。
- 快速访问：LINUX DO、V2EX、SegmentFault、掘金、Hacker News、CSDN。

更新仓库快照：

```bash
gh api 'users/xupy6/repos?per_page=100' --jq '[.[] | {name,full_name,html_url,description,language,stargazers_count,pushed_at,fork,archived,topics}]' > data/repos.json
```
- `blog.html` / `blog.js`：博客页面与 Markdown 渲染
- `blogs/*.md`：博客文章
- `projects/autofin/`：从 GitHub 仓库 `xupy6/AutoFin` 的 Flask 前端模板同步出的静态托管副本
- `projects/relation-slice/`：Relation Slice 前端构建产物

## 发布

仓库名为 `xupy6.github.io`，GitHub Pages 会把默认分支根目录发布为个人站点。

## 写博客

在 `blogs/` 目录中新建 Markdown 文件，例如 `2026-08-28-agent-note.md`，提交并推送后访问：

- https://xupy6.github.io/blog.html

博客页面会自动读取 GitHub 仓库中的 `blogs/*.md` 文件，不需要手动维护文章列表。

## 项目预览

- AutoFin：https://xupy6.github.io/projects/autofin/
- Relation Slice：https://xupy6.github.io/projects/relation-slice/

GitHub Pages 只能托管静态前端。Relation Slice 的真实上传分析、赛博克隆、DeepSeek 调用，以及 AutoFin 的 Socket.IO / Flask API 功能，仍需要分别启动对应项目的后端服务。
