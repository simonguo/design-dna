// Runs inside Chromium. Collect style values only, without page text or markup.
export function sample() {
  const counts = {};
  function add(group, value) {
    if (!value) return;
    counts[group] ??= new Map();
    const key = JSON.stringify(value);
    counts[group].set(key, (counts[group].get(key) || 0) + 1);
  }
  function top(group, limit = 10) {
    return [...(counts[group] || [])]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([key, count]) => ({ value: JSON.parse(key), count }));
  }

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const cache = new Map();
  function hex(css) {
    if (!cache.has(css)) {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
      const bytes = ctx.getImageData(0, 0, 1, 1).data;
      const parts = bytes[3] === 255 ? bytes.slice(0, 3) : bytes;
      cache.set(
        css,
        bytes[3] ? '#' + [...parts].map((x) => x.toString(16).padStart(2, '0')).join('') : null
      );
    }
    return cache.get(css);
  }
  function type(s) {
    return {
      family: s.fontFamily,
      size: s.fontSize,
      weight: s.fontWeight,
      lineHeight: s.lineHeight,
      tracking: s.letterSpacing,
      style: s.fontStyle,
    };
  }
  function role(el, s, rect) {
    if (
      el.matches(
        'button,[role=button],input:is([type=button],[type=submit]),a[class*="btn" i],a[class*="button" i]'
      )
    )
      return 'button';
    if (el.matches('a[href]')) return 'link';
    if (el.matches('input,select,textarea,[role=textbox]')) return 'input';
    if (
      el.matches('article,[data-slot=card]') ||
      [...el.classList].some((x) => /(^|[-_])card$/i.test(x))
    )
      return 'card';
    if (el.matches('[class*="badge" i],[class*="chip" i],[class*="pill" i]')) return 'badge';
    if (el.matches('nav,header,footer')) return el.localName;
    if (el.matches('h1,h2,h3,h4,h5,h6,p,small,label')) return el.localName;
    if (rect.width >= 140 && rect.height >= 64 && s.boxShadow !== 'none' && parseFloat(s.borderRadius))
      return 'panel';
  }
  function motion(s, prefix) {
    const timings = s[prefix + 'TimingFunction'].split(/,\s*(?![^()]*\))/);
    const delays = s[prefix + 'Delay'].split(', ');
    const durations = s[prefix + 'Duration'].split(', ');
    const targets = s[prefix === 'animation' ? 'animationName' : 'transitionProperty'].split(', ');
    targets.forEach((target, i) => {
      const duration = durations[i % durations.length];
      if (target === 'none' || !parseFloat(duration)) return;
      add('motion', {
        kind: prefix,
        target,
        duration,
        easing: timings[i % timings.length],
        delay: delays[i % delays.length],
      });
    });
  }
  let elements = 0;
  const roles = new Set();
  const root = getComputedStyle(document.documentElement);
  const body = getComputedStyle(document.body);
  const background = hex(body.backgroundColor) || hex(root.backgroundColor);
  const foreground = hex(body.color);
  if (hex(root.backgroundColor)) add('colors', hex(root.backgroundColor));
  function* walk(root) {
    for (const el of root.children) {
      if (['script', 'style', 'noscript', 'template', 'link', 'meta'].includes(el.localName)) continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.opacity === '0' || style.contentVisibility === 'hidden')
        continue;
      yield el;
      if (el.shadowRoot) yield* walk(el.shadowRoot);
      yield* walk(el);
    }
  }
  let truncated = false;
  for (const el of walk(document.body)) {
    if (elements >= 3500) {
      truncated = true;
      break;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1 || rect.right <= 0 || rect.bottom <= 0) continue;
    const s = getComputedStyle(el);
    if (s.visibility !== 'visible' || s.opacity === '0') continue;
    elements++;
    const kind = role(el, s, rect);
    const text = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    const bg = hex(s.backgroundColor);
    const fg = hex(s.color);
    add('colors', bg);
    if (el instanceof SVGGraphicsElement && el.localName !== 'svg' && el.localName !== 'g') {
      for (const paint of [s.fill, s.stroke])
        if (CSS.supports('color', paint)) add('colors', hex(paint));
    }
    for (const pseudo of ['::before', '::after']) {
      const part = getComputedStyle(el, pseudo);
      if (
        !['none', 'normal'].includes(part.content) &&
        part.display !== 'none' &&
        part.visibility === 'visible' &&
        part.opacity !== '0'
      ) {
        add('colors', hex(part.backgroundColor));
        if (part.content !== '""') add('colors', hex(part.color));
        motion(part, 'animation');
      }
    }
    if (text || kind === 'input' || (kind === 'button' && el.localName === 'input')) {
      add('colors', fg);
      add('typography', type(s));
    }
    const borders = [];
    for (const edge of ['Top', 'Right', 'Bottom', 'Left']) {
      const border = 'border' + edge;
      if (parseFloat(s[border + 'Width'])) borders.push(hex(s[border + 'Color']));
      for (const attr of ['padding', 'margin']) {
        const length = s[attr + edge];
        if (parseFloat(length) > 0 && length.endsWith('px')) add('spacing', length);
      }
    }
    for (const value of new Set(borders)) add('colors', value);
    for (const gap of [s.rowGap, s.columnGap]) {
      if (parseFloat(gap) > 0 && gap.endsWith('px')) add('spacing', gap);
    }
    if (/[1-9]/.test(s.borderRadius)) add('radii', s.borderRadius);
    if (s.boxShadow !== 'none') add('shadows', s.boxShadow);
    motion(s, 'transition');
    motion(s, 'animation');
    if (kind) {
      roles.add(kind);
      add(kind, {
        ...type(s),
        color: fg,
        background: bg,
        padding: s.padding,
        radius: s.borderRadius,
        border: s.borderTopWidth + ' ' + s.borderTopStyle + ' ' + s.borderTopColor,
        shadow: s.boxShadow,
      });
    }
  }
  const vars = {};
  for (const key of root) {
    if (!/^--[\w-]{1,70}$/.test(key)) continue;
    const value = root.getPropertyValue(key).trim();
    if (
      CSS.supports('color', value) &&
      !/^(currentcolor|inherit|revert|initial|unset)|var\(|url\(/i.test(value)
    ) {
      if (hex(value)) vars[key] = hex(value);
    } else if (/^-?\d*\.?\d+(px|rem|em|ms|s|%)$/.test(value)) vars[key] = value;
    if (Object.keys(vars).length >= 150) break;
  }
  if (hex(body.backgroundColor)) add('colors', hex(body.backgroundColor));
  if (!elements && document.body.innerText.trim()) {
    elements = 1;
    add('typography', type(body));
    add('colors', foreground);
  }
  return {
    elements,
    truncated,
    background,
    foreground,
    body: type(body),
    colors: top('colors', 24),
    typography: top('typography', 16),
    spacing: top('spacing', 16),
    radii: top('radii'),
    shadows: top('shadows'),
    motion: top('motion', 16),
    components: Object.fromEntries([...roles].map((key) => [key, top(key, key === 'button' ? 8 : 4)])),
    variables: vars,
  };
}
