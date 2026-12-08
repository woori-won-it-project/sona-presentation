(() => {
  const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const url = new URL(location.href);
  const savedKey = 'sona.presentation.motion';
  let mode = url.searchParams.get('motion');
  if (mode === null) {
    try { mode = localStorage.getItem(savedKey); } catch {}
  }
  const fullMotion = mode === 'full';
  window.sonaMotionPreference = fullMotion ? matchMedia('not all') : systemMotion;

  function enableMotionStyles(rules) {
    for (const rule of rules) {
      if (rule instanceof CSSMediaRule) {
        const condition = rule.media.mediaText.replace(/\s+/g, '');
        if (condition === '(prefers-reduced-motion:no-preference)') rule.media.mediaText = 'all';
        if (condition === '(prefers-reduced-motion:reduce)') rule.media.mediaText = 'not all';
      }
      if (rule.cssRules) enableMotionStyles(rule.cssRules);
    }
  }
  if (fullMotion) {
    for (const sheet of document.styleSheets) enableMotionStyles(sheet.cssRules);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const control = document.createElement('button');
    control.type = 'button';
    control.id = 'presentation-motion';
    control.textContent = fullMotion ? '동작 설정 되돌리기' : '발표 효과 켜기';
    control.hidden = !fullMotion && !systemMotion.matches;
    control.addEventListener('click', () => {
      const preference = fullMotion ? 'system' : 'full';
      try { localStorage.setItem(savedKey, preference); } catch {}
      url.searchParams.set('motion', preference);
      location.replace(url);
    });
    systemMotion.addEventListener('change', () => {
      control.hidden = !fullMotion && !systemMotion.matches;
    });
    document.body.append(control);
  }, { once: true });
})();
