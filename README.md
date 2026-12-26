# Design DNA

Turn a URL into a design guide, CSS tokens and ready-to-use skills for Codex and Claude Code. Runs locally with Chromium. No AI API key required.

[**Try the interactive demo**](https://simonguo.github.io/design-dna/) · [简体中文](README.zh-CN.md) · [Dark preview](docs/dark.png) · [Example DESIGN.md](docs/DESIGN.md)

```sh
npx github:simonguo/design-dna https://example.com --open
```

![Design DNA report with sampled color swatches, typography and an original product card rendered in the extracted style](docs/preview.png)

## Try it

Use Node.js 20+ with npm, Git and Chrome or Edge installed. The command fetches this project from GitHub. The unscoped npm package named `design-dna` belongs to another project.

```sh
# Recreate the screenshot using the bundled page, without contacting a target site
npx github:simonguo/design-dna --demo

# Sample a narrow viewport and give client rendering another two seconds
npx github:simonguo/design-dna https://rsuitejs.com --width 390 --wait 2000 -o mobile-report
```

You can also run `npx github:simonguo/design-dna --demo --lang ja --open`.

Open the printed `index.html`. Switch themes when available. Click swatches, type rows or components to copy values. The lamp card is a new example styled with the sampled values. It uses layout limits and fallbacks so that missing or extreme values stay readable.

No Chrome or Edge? Install Chromium with `npx playwright-core install chromium` or set `DESIGN_DNA_BROWSER` to a Chromium executable. The browser must support sandboxed execution.

## Languages and capture options

| Option | Behavior |
| --- | --- |
| `--lang auto` | Follows the system locale and falls back to English. Choose [English](https://simonguo.github.io/design-dna/?lang=en), [中文](https://simonguo.github.io/design-dna/?lang=zh-CN), [日本語](https://simonguo.github.io/design-dna/?lang=ja) or [Español](https://simonguo.github.io/design-dna/?lang=es) with `en`, `zh-CN`, `ja` or `es`. |
| `--open` | Opens the result in your default browser. |
| `--scroll` | Scrolls down up to eight screens and returns to the top before sampling. Can trigger additional requests. |
| `--dark-class dark` | Also adds the specified class to the root HTML element during the dark capture, for class-based sites. |

Share just **index.html**. Switch languages in the report and download a ZIP containing the translated guide, both skills, CSS and JSON. The original files on disk stay in the CLI language. Show hidden files to see the skill directories. The public demo builds a command for your own URL. It runs locally in your terminal.

## Use the result

Each run creates `design-dna/<hostname>/`. Repeat runs use numbered folders. An explicit `--out` must point to a new directory.

| File | Contents |
| --- | --- |
| `index.html` | Offline interactive report with a sample product card |
| `DESIGN.md` | Measured type, palette, spacing, corners, shadows, component variants and motion |
| `tokens.json` | Ranked measurements, use counts, selected root CSS variables and theme evidence |
| `tokens.css` | CSS custom properties under `--dna-*` with dark overrides when observed |
| `.agents/skills/dna-<host>/` | Portable Codex skill and local references |
| `.claude/skills/dna-<host>/` | Portable Claude Code skill and local references |

Review the output before use. Copy the **whole skill folder** into the corresponding directory of your target project. For the demo, from that project's root, choose one of these commands.

```sh
mkdir -p .agents/skills && cp -R design-dna/forma.studio/.agents/skills/dna-forma-studio .agents/skills/
mkdir -p .claude/skills && cp -R design-dna/forma.studio/.claude/skills/dna-forma-studio .claude/skills/
```

Then try this prompt in a new session.

> Use the dna-forma-studio skill to design a responsive pricing page for my product. Keep the existing content. Reuse the measured typography, button and surface tokens. Check both themes and tell me which styles you inferred.

For a quick experiment, point your coding agent directly at `DESIGN.md` and `tokens.css`.

## How it works

Playwright loads one HTTP(S) page in two fresh browser contexts using light and dark system preferences. The sampler reads computed styles from up to 3,500 rendered elements per view. It ranks repeated values, converts colors to sRGB hex and groups components using HTML tags, roles and class hints. It records CSS transitions and animations, including timing curves and delays.

- The default viewport is 1440 × 960. `--width` accepts 320–3840. `--wait` adds 0–30000 ms after the load wait, default 600.
- Counts are observations. Margins may include computed layout space. A frequently used color may be a border. Match roles and inspect each theme before building semantic aliases. Ranked indices can change across modes.
- The export keeps the top 24 colors, 16 type styles, 16 spacing values, 10 radii, 10 shadows and 16 motion patterns per view. The report shows a subset. JSON includes up to 150 simple root variables and up to four variants per role, eight for buttons.
- Only the current document and rendered state are sampled. Open shadow roots and selected pseudo-element styles are included. Manual theme toggles, hover states, lazy content, closed shadow roots, iframes, image pixels and canvas artwork can be missed. Dynamic content can also cause color differences. Fonts are referenced by family and may fall back locally.
- Use pages you have permission to inspect. The browser runs site scripts and makes network requests. Inspect generated files as untrusted input before sharing or installing. This is a local CLI. Do not expose it as an unrestricted URL-fetching service.

## Development

```sh
git clone https://github.com/simonguo/design-dna.git
cd design-dna
npm ci
npm test
npm run demo
```

[Contribute code, translations or bug reports](CONTRIBUTING.md). The tests use a local fixture server and Chromium. [MIT](LICENSE).
