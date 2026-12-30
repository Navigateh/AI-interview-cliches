# AI 实习面试手册

**[在线刷题](https://navigateh.github.io/AI-interview-cliches/)** · [面试真题](https://navigateh.github.io/AI-interview-cliches/#real) · [手撕题](https://navigateh.github.io/AI-interview-cliches/#code) · [随机自测](https://navigateh.github.io/AI-interview-cliches/#quiz) · [Markdown 题库](./题库.md)

下载仓库后打开 index.html 即可离线学习。网站使用原生 HTML、CSS 与 JavaScript，无构建依赖、无外部字体、无后端。

## 复习方法

- 面试八股默认显示参考答案。先按专题学一遍，再在自测里按同一专题抽题。LoRA 从 [101 题](https://navigateh.github.io/AI-interview-cliches/#q/101) 开始。
- 面试真题按公开面经考点重新表述，包含实习、校招及综合整理。点击出处可回原帖。题目、算例和参考答案不代表公司官方表述。
- 手撕题默认收起答案，每道都有 Python 或 CUDA C++ 示例。可以在自测页同时勾选「本轮新增」「来自面经」「手撕题」抽取本轮的 43 道面经编程题。原帖只给出题名或方向时，输入、边界、变体、代码和测试由本题库补充。
- 自测时按回答质量标记待复习或已掌握。收藏与待复习的并集进入复习本。记录仅保存在浏览器 localStorage，换浏览器、换站点或清理存储后不会自动迁移。
- 题号 1–58 对应初版，101 起为扩展题，501–595 为多模态与 MoE 学习笔记整理。601–692 为第三版新增问答，701–757 为第三版新增手撕题。编号留空便于以后增加内容。真题、手撕题和重点题是题库的不同视图，数量不可相加。

## 发布到 GitHub Pages

1. 把本目录内的所有文件（含 .nojekyll）放在仓库根目录，或放在仓库的 docs 目录。确保选定目录的第一层包含 index.html。
2. 在仓库 Settings → Pages 中选择 Deploy from a branch，再选 main 和对应的 /(root) 或 /docs，保存。分支名以实际为准。
3. 等待部署结束后从 Pages 打开站点。所有站内资源均为相对路径，可运行在项目子路径下。部署前请确认拟公开的笔记与来源适合公开。

[GitHub Pages 发布源配置](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 增补数据

- data/sources.js 初始化题库，维护面经来源 sources 和延伸阅读 reading。来源键与真实岗位、原帖对应，补充题的来源留空。
- data/field.js 增补面经来源与口述题，data/practice.js 存放新增手撕题，coding 为 true 的题目进入手撕栏目。data/cuda.js 收录 CUDA 示例及 GEMM 题。修改本轮题号范围时同步更新 assets/app.js 的 fresh 筛选。
- scripts/test_cuda.py 是 Windows 下的可选 GPU 对照测试，需要 NVIDIA 显卡、兼容驱动及含 NVRTC 的 CUDA 版 PyTorch。运行 `python scripts/test_cuda.py`，用本机显卡即时编译示例并与 PyTorch 对照。本轮测试环境为 RTX 4060 Laptop GPU 和 PyTorch 2.5.1+cu124。
- data/training.js、algorithms.js、infra.js、coding.js、core.js、multimodal.js 存放各专题。一个对象对应一道主问。id 必须全站唯一且稳定，c 是专题，p 是重点标记，s 是面经键，q 和 a 是纯文本题干及答案。
- 新建数据文件时，在 index.html 中按现有格式放在 sources.js 之后、assets/app.js 之前。代码示例在 data/examples.js 内按题号关联。
- assets/app.js 管理交互，assets/style.css 管理布局。已有链接形如 #q/101，修改题目时保留 id。
- 在此目录运行 `node scripts/export.cjs` 检查编号、来源、题干重复和非空答案，并更新题库.md。运行 `python scripts/test_examples.py` 执行随附示例（需安装 PyTorch，已在 2.5.1 CPU 运算下测试，仅对可信代码运行）。
- 重新导出后将数据文件与题库.md 一起提交。浏览器无需安装 Node 或 PyTorch。

## 资料边界

来源页列出面经、论文和技术文档。个人面经不等于频率统计。量化收益、并行策略、显存估算及模型实现受版本与硬件影响，面试时应先说明假设。开放式设计题提供一种可行思路。
