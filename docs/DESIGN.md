# Design DNA · forma.studio

Measured at 1440 × 960 CSS pixels. Counts reflect sampled uses. Indices follow frequency within each mode.

## Dark mode

Color differences under system preferences in background, foreground, header, nav, link, button, h1, badge, card, h2, p, footer. Verify dynamic content before assigning semantic names.

Use `tokens.css` for CSS variables. See `tokens.json` for counts, root variables and component variants.

## light preference

28 elements. Canvas `#f9f6ee`, body text `#242820`, body font `Arial, sans-serif`.

### colors

Variable | Value | Uses
--- | --- | ---
`--dna-color-1` | `#242820` | `14`
`--dna-color-2` | `#f9f6ee` | `5`
`--dna-color-3` | `#e3dfd3` | `5`
`--dna-color-4` | `#fffef9` | `4`
`--dna-color-5` | `#626456` | `3`
`--dna-color-6` | `#c3d2b4` | `2`
`--dna-color-7` | `#f5cf67` | `1`
`--dna-color-8` | `#e94c27` | `1`

### spacing

Variable | Value | Uses
--- | --- | ---
`--dna-space-1` | `24px` | `22`
`--dna-space-2` | `12px` | `12`
`--dna-space-3` | `16px` | `12`
`--dna-space-4` | `20px` | `10`
`--dna-space-5` | `32px` | `3`
`--dna-space-6` | `4px` | `2`

### radii

Variable | Value | Uses
--- | --- | ---
`--dna-radius-1` | `32px` | `4`
`--dna-radius-2` | `10px` | `4`
`--dna-radius-3` | `18px` | `3`
`--dna-radius-4` | `20px` | `1`

### shadows

Variable | Value | Uses
--- | --- | ---
`--dna-shadow-1` | `rgba(23, 24, 12, 0.04) 0px 4px 16px 0px` | `3`

### Typography

ID | Family | Size | Weight | Line height | Tracking | Style | Uses
--- | --- | --- | --- | --- | --- | --- | ---
`1` | `Arial` | `14px` | `600` | `20px` | `normal` | `normal` | `5`
`2` | `Arial, sans-serif` | `16px` | `400` | `24px` | `normal` | `normal` | `4`
`3` | `Georgia, serif` | `32px` | `400` | `33.28px` | `-1px` | `normal` | `3`
`4` | `Arial, sans-serif` | `14px` | `400` | `21px` | `normal` | `normal` | `2`
`5` | `Arial, sans-serif` | `16px` | `700` | `24px` | `normal` | `normal` | `1`
`6` | `Georgia, serif` | `72px` | `400` | `74.88px` | `-3px` | `normal` | `1`
`7` | `Arial` | `12px` | `600` | `18px` | `normal` | `normal` | `1`

### Components

Role | Text | Fill | Family | Size / weight | Padding | Radius | Top border | Shadow | Uses
--- | --- | --- | --- | --- | --- | --- | --- | --- | ---
`header-1` | `#242820` | `transparent` | `Arial, sans-serif` | `16px / 400` | `0px` | `0px` | `0px none rgb(36, 40, 32)` | `none` | `1`
`nav-1` | `#242820` | `transparent` | `Arial, sans-serif` | `16px / 400` | `0px` | `0px` | `0px none rgb(36, 40, 32)` | `none` | `1`
`link-1` | `#242820` | `transparent` | `Arial, sans-serif` | `14px / 400` | `0px` | `0px` | `0px none rgb(36, 40, 32)` | `none` | `2`
`button-1` | `#f9f6ee` | `#242820` | `Arial` | `14px / 600` | `12px 20px` | `32px` | `0px none rgb(249, 246, 238)` | `none` | `4`
`h1-1` | `#242820` | `transparent` | `Georgia, serif` | `72px / 400` | `0px` | `0px` | `0px none rgb(36, 40, 32)` | `none` | `1`
`badge-1` | `#242820` | `#c3d2b4` | `Arial` | `12px / 600` | `4px 12px` | `20px` | `0px none rgb(36, 40, 32)` | `none` | `1`
`card-1` | `#242820` | `#fffef9` | `Arial, sans-serif` | `16px / 400` | `24px` | `18px` | `1px solid rgb(227, 223, 211)` | `rgba(23, 24, 12, 0.04) 0px 4px 16px 0px` | `3`
`h2-1` | `#242820` | `transparent` | `Georgia, serif` | `32px / 400` | `0px` | `0px` | `0px none rgb(36, 40, 32)` | `none` | `3`
`p-1` | `#626456` | `transparent` | `Arial, sans-serif` | `16px / 400` | `0px` | `0px` | `0px none rgb(98, 100, 86)` | `none` | `3`
`footer-1` | `#242820` | `transparent` | `Arial, sans-serif` | `16px / 400` | `24px 0px` | `0px` | `1px solid rgb(227, 223, 211)` | `none` | `1`
`label-1` | `#242820` | `transparent` | `Arial, sans-serif` | `16px / 400` | `0px` | `0px` | `0px none rgb(36, 40, 32)` | `none` | `1`
`input-1` | `#242820` | `#fffef9` | `Arial` | `14px / 600` | `12px 20px` | `10px` | `1px solid rgb(227, 223, 211)` | `none` | `1`

### Motion

Kind | Target | Duration | Easing | Delay | Uses
--- | --- | --- | --- | --- | ---
`transition` | `transform` | `0.18s` | `ease-out` | `0s` | `5`
`transition` | `background-color` | `0.2s` | `ease` | `0s` | `5`

## dark preference

28 elements. Canvas `#191b18`, body text `#faf6e9`, body font `Arial, sans-serif`.

### colors

Variable | Value | Uses
--- | --- | ---
`--dna-color-1` | `#faf6e9` | `14`
`--dna-color-2` | `#191b18` | `5`
`--dna-color-3` | `#45493e` | `5`
`--dna-color-4` | `#272a24` | `4`
`--dna-color-5` | `#c7c7b9` | `3`
`--dna-color-6` | `#526846` | `2`
`--dna-color-7` | `#8f692a` | `1`
`--dna-color-8` | `#ff7047` | `1`

### spacing

Variable | Value | Uses
--- | --- | ---
`--dna-space-1` | `24px` | `22`
`--dna-space-2` | `12px` | `12`
`--dna-space-3` | `16px` | `12`
`--dna-space-4` | `20px` | `10`
`--dna-space-5` | `32px` | `3`
`--dna-space-6` | `4px` | `2`

### radii

Variable | Value | Uses
--- | --- | ---
`--dna-radius-1` | `32px` | `4`
`--dna-radius-2` | `10px` | `4`
`--dna-radius-3` | `18px` | `3`
`--dna-radius-4` | `20px` | `1`

### shadows

Variable | Value | Uses
--- | --- | ---
`--dna-shadow-1` | `rgba(23, 24, 12, 0.04) 0px 4px 16px 0px` | `3`

### Typography

ID | Family | Size | Weight | Line height | Tracking | Style | Uses
--- | --- | --- | --- | --- | --- | --- | ---
`1` | `Arial` | `14px` | `600` | `20px` | `normal` | `normal` | `5`
`2` | `Arial, sans-serif` | `16px` | `400` | `24px` | `normal` | `normal` | `4`
`3` | `Georgia, serif` | `32px` | `400` | `33.28px` | `-1px` | `normal` | `3`
`4` | `Arial, sans-serif` | `14px` | `400` | `21px` | `normal` | `normal` | `2`
`5` | `Arial, sans-serif` | `16px` | `700` | `24px` | `normal` | `normal` | `1`
`6` | `Georgia, serif` | `72px` | `400` | `74.88px` | `-3px` | `normal` | `1`
`7` | `Arial` | `12px` | `600` | `18px` | `normal` | `normal` | `1`

### Components

Role | Text | Fill | Family | Size / weight | Padding | Radius | Top border | Shadow | Uses
--- | --- | --- | --- | --- | --- | --- | --- | --- | ---
`header-1` | `#faf6e9` | `transparent` | `Arial, sans-serif` | `16px / 400` | `0px` | `0px` | `0px none rgb(250, 246, 233)` | `none` | `1`
`nav-1` | `#faf6e9` | `transparent` | `Arial, sans-serif` | `16px / 400` | `0px` | `0px` | `0px none rgb(250, 246, 233)` | `none` | `1`
`link-1` | `#faf6e9` | `transparent` | `Arial, sans-serif` | `14px / 400` | `0px` | `0px` | `0px none rgb(250, 246, 233)` | `none` | `2`
`button-1` | `#191b18` | `#faf6e9` | `Arial` | `14px / 600` | `12px 20px` | `32px` | `0px none rgb(25, 27, 24)` | `none` | `4`
`h1-1` | `#faf6e9` | `transparent` | `Georgia, serif` | `72px / 400` | `0px` | `0px` | `0px none rgb(250, 246, 233)` | `none` | `1`
`badge-1` | `#faf6e9` | `#526846` | `Arial` | `12px / 600` | `4px 12px` | `20px` | `0px none rgb(250, 246, 233)` | `none` | `1`
`card-1` | `#faf6e9` | `#272a24` | `Arial, sans-serif` | `16px / 400` | `24px` | `18px` | `1px solid rgb(69, 73, 62)` | `rgba(23, 24, 12, 0.04) 0px 4px 16px 0px` | `3`
`h2-1` | `#faf6e9` | `transparent` | `Georgia, serif` | `32px / 400` | `0px` | `0px` | `0px none rgb(250, 246, 233)` | `none` | `3`
`p-1` | `#c7c7b9` | `transparent` | `Arial, sans-serif` | `16px / 400` | `0px` | `0px` | `0px none rgb(199, 199, 185)` | `none` | `3`
`footer-1` | `#faf6e9` | `transparent` | `Arial, sans-serif` | `16px / 400` | `24px 0px` | `0px` | `1px solid rgb(69, 73, 62)` | `none` | `1`
`label-1` | `#faf6e9` | `transparent` | `Arial, sans-serif` | `16px / 400` | `0px` | `0px` | `0px none rgb(250, 246, 233)` | `none` | `1`
`input-1` | `#faf6e9` | `#272a24` | `Arial` | `14px / 600` | `12px 20px` | `10px` | `1px solid rgb(69, 73, 62)` | `none` | `1`

### Motion

Kind | Target | Duration | Easing | Delay | Uses
--- | --- | --- | --- | --- | ---
`transition` | `transform` | `0.18s` | `ease-out` | `0s` | `5`
`transition` | `background-color` | `0.2s` | `ease` | `0s` | `5`
