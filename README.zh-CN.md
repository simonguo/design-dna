# Design DNA

输入网址，生成可视化设计报告、Design Tokens、`DESIGN.md` 和 Codex / Claude Code Skill。使用本地 Chromium 采样，无需模型 API Key。

[**打开交互演示**](https://simonguo.github.io/design-dna/?lang=zh-CN) · [English](README.md) · [深色预览](docs/dark.png) · [查看 DESIGN.md 样例](docs/DESIGN.md)

```sh
npx github:simonguo/design-dna https://example.com --lang zh-CN --open
```

![从示例页提取的配色、字体与商品卡片预览](docs/preview.png)

## 快速体验

需要 Node.js 20+、npm、Git 和 Chrome 或 Edge。命令从 GitHub 获取本项目。npm 上的无作用域包 `design-dna` 属于其他作者，请保留命令中的 `github:simonguo/`。

```sh
# 使用内置示例复现上图
npx github:simonguo/design-dna --demo

# 以手机宽度采样，额外等待 2 秒
npx github:simonguo/design-dna https://rsuitejs.com --width 390 --wait 2000 -o mobile-report
```

打开终端输出的 `index.html`，点击色块、字体和组件即可复制对应值。如果两次采样有颜色差异，可以切换明暗主题。台灯商品卡是用采样结果组合的新界面，预览会限制极端尺寸并补齐缺失值。原始测量值请看 JSON。

没有 Chrome 或 Edge 时可以用 `npx playwright-core install chromium` 安装 Chromium，或将 `DESIGN_DNA_BROWSER` 设为 Chromium 可执行文件路径。运行环境需支持浏览器沙箱。

## 语言与采样选项

| 参数 | 效果 |
| --- | --- |
| `--lang auto` | 默认跟随系统语言，未匹配时使用英语。可选 `zh-CN`、`en`、`ja`、`es`。 |
| `--open` | 生成后自动用默认浏览器打开。 |
| `--scroll` | 采样前向下滚动最多八屏再回到顶部，尝试触发懒加载，可能产生额外网络请求。 |
| `--dark-class dark` | 深色采样时额外给 HTML 根节点添加指定的类名，适用于依赖类名切换主题的页面。 |

分享时只需发送 **index.html**。在报告中切换语言，就能下载对应语言的 ZIP，包含设计文档、两份 Skill、CSS 和 JSON。磁盘上的原文件保持命令行指定的语言。解压后请打开“显示隐藏文件”查看技能目录。在线演示输入网址后会生成一条命令，复制到自己的终端即可分析。

## 让 AI 使用设计规范

默认生成到 `design-dna/<域名>/`。重复运行会自动加序号。用 `-o` 或 `--out` 指定的目录需要尚未创建。

| 文件 | 用途 |
| --- | --- |
| `index.html` | 离线报告、配色和组件效果预览 |
| `DESIGN.md` | 颜色、字体、间距、圆角、阴影、组件变体和动效规范 |
| `tokens.json` | 采样值、使用次数、部分根级 CSS 变量和主题差异 |
| `tokens.css` | 可直接引用的 `--dna-*` 变量，检测到主题变化时包含深色覆盖规则 |
| `.agents/skills/dna-<域名>/` | Codex Skill 和参考文件 |
| `.claude/skills/dna-<域名>/` | Claude Code Skill 和参考文件 |

可以直接让 AI 阅读 `DESIGN.md` 和 `tokens.css`。需要反复使用时，先检查生成内容，再将对应工具的完整 Skill 目录复制到目标项目。假设在项目根目录执行过 `--demo`，下面两行按需选一行。

```sh
mkdir -p .agents/skills && cp -R design-dna/forma.studio/.agents/skills/dna-forma-studio .agents/skills/
mkdir -p .claude/skills && cp -R design-dna/forma.studio/.claude/skills/dna-forma-studio .claude/skills/
```

新会话中可以这样提需求。

> 使用 dna-forma-studio Skill，为我的产品实现响应式定价页。保留现有文案，沿用实测的字体层级、按钮和卡片样式。检查明暗两套主题，并标明哪些样式是推断的。

## 采样范围

Playwright 分别使用浅色和深色系统偏好，在两个独立浏览器上下文中加载同一个 HTTP(S) 页面。每次最多采样 3,500 个已渲染元素，基于计算样式统计频率，按标签、角色及类名推断组件，记录 CSS 动画和过渡的时长、延迟及缓动函数。

- 默认窗口为 1440 × 960，`--width` 可选 320–3840。`--wait` 为额外等待时间，可选 0–30000 毫秒，默认 600。
- 每个主题最多保留 24 种颜色、16 种文字样式、16 种间距、10 种圆角、10 种阴影、16 种动效和 150 个简单根变量。每类组件最多 4 种变体，按钮最多 8 种。网页报告展示其中一部分。
- 高频颜色可能来自边框，间距可能包含布局自动分配的空间。明暗主题的排序可能变化，接入产品时应按组件用途核对。
- 只采集当前页面状态。支持开放的 Shadow DOM 及部分伪元素样式。手动切换主题、悬停、懒加载、封闭的 Shadow DOM、iframe、图片及画布内容可能遗漏。动态内容也可能造成主题差异。字体仅记录名称，本地缺少字体时预览会回退。
- 仅分析有权访问的页面。浏览器会执行站点脚本并发起网络请求。使用或分享前检查导出文件。请勿直接将本地 CLI 暴露为允许任意网址的公共服务。

## 本地开发

```sh
git clone https://github.com/simonguo/design-dna.git
cd design-dna
npm ci
npm test
npm run demo
```

欢迎[参与贡献](CONTRIBUTING.md)。测试使用本地网页和 Chromium。采用 [MIT 许可证](LICENSE)。
