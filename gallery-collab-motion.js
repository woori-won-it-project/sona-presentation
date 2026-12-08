/* Start only the current Section 07 scene. Removing the class cancels its CSS animations. */
(() => {
  const detail = document.querySelector('#detail');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = null;

  function sync() {
    const scene = detail.hidden || document.hidden || reduced.matches
      ? null : detail.querySelector('.collab-scene-page.current .collab-scene');
    if (scene === active) return;
    active?.classList.remove('collab-playing');
    active = scene;
    active?.classList.add('collab-playing');
  }

  new MutationObserver(sync).observe(detail, {subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden']});
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  sync();
})();
