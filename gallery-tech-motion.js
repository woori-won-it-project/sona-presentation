(() => {
  const detail = document.querySelector("#detail");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const namespace = "http://www.w3.org/2000/svg";
  const paper = "#faf9f6";
  const blue = "#547697";
  const settle = "cubic-bezier(.25,.1,.25,1)";
  const downloadLensBackdrop = "assets/slides/page-046-lens-backdrop.png";
  let activePage = null;
  let stopMotion = () => {};
  let focusPage = null;
  let focusStep = 0;
  let focusOverlay = null;

  function node(tag, attributes = {}, parent) {
    const element = document.createElementNS(namespace, tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    parent?.append(element);
    return element;
  }

  function rectangle(parent, [x, y, width, height], attributes) {
    return node("rect", {x, y, width, height, ...attributes}, parent);
  }

  function buildMotion(svg, source) {
    const animations = [];
    const definitions = node("defs", {}, svg);

    function play(element, frames, timing) {
      const animation = element.animate(frames, timing);
      animations.push(animation);
      return animation;
    }

    function reveal(bounds, delay, duration = 460) {
      const cover = rectangle(svg, bounds, {fill: paper});
      play(cover, [{opacity: 1}, {opacity: 0}], {delay, duration, easing: settle, fill: "both"});
    }

    function revealGroup(bounds, delay, from = "scale(.98)", duration = 460) {
      const [x, y, width, height] = bounds;
      rectangle(svg, bounds, {fill: paper});
      const clipId = `tech-group-${delay}`;
      rectangle(node("clipPath", {id: clipId}, definitions), bounds, {});
      const group = node("g", {"clip-path": `url(#${clipId})`}, svg);
      const artwork = node("image", {href: source, width: 1920, height: 1080}, group);
      artwork.style.transformOrigin = `${x + width / 2}px ${y + height / 2}px`;
      play(artwork, [
        {opacity: 0, transform: from, easing: "cubic-bezier(.16,1,.3,1)"},
        {opacity: 1, transform: "none"}
      ], {delay, duration, fill: "both"});
    }

    function send(x, y, endX, delay, {duration = 410, color = blue, length = 30, width = 4} = {}) {
      const signal = node("line", {
        x1: x, x2: x + length, y1: y, y2: y, stroke: color,
        "stroke-width": width, "stroke-linecap": "round", opacity: 0
      }, svg);
      play(signal, [
        {opacity: 0, transform: "translateX(0px)"},
        {opacity: .84, offset: .22},
        {opacity: .84, offset: .72},
        {opacity: 0, transform: `translateX(${endX - x - length}px)`}
      ], {delay, duration, easing: settle});
    }

    function progress(parent) {
      // Replace only the resting fill inside the original track.
      const track = [1355, 638, 461, 12];
      rectangle(node("clipPath", {id: "tech-progress-track"}, definitions), track, {rx: 6});
      const bar = node("g", {"clip-path": "url(#tech-progress-track)"}, parent);
      rectangle(bar, [1474, 638, 226, 12], {fill: "#e8eff6"});
      const fill = rectangle(bar, [1355, 638, 226, 12], {fill: "#577a9e", rx: 6});
      play(fill, [
        {transform: "translateX(-226px)"},
        {transform: "translateX(461px)"}
      ], {duration: 2200, iterations: Infinity, easing: "cubic-bezier(.4,0,.6,1)"});
      return bar;
    }

    function popLens(cx, cy, radius) {
      const clip = node("clipPath", {id: "tech-lens"}, definitions);
      node("circle", {cx, cy, r: radius}, clip);
      const artwork = node("g", {class: "tech-lens", "clip-path": "url(#tech-lens)"}, svg);
      artwork.style.transformOrigin = `${cx}px ${cy}px`;
      node("image", {href: source, width: 1920, height: 1080}, artwork);
      const entrance = play(artwork, [
        {opacity: 0, transform: "scale(.78)", easing: "cubic-bezier(.16,.8,.28,1)"},
        {opacity: 1, transform: "scale(1.055)", offset: .62, easing: settle},
        {opacity: 1, transform: "scale(1)"}
      ], {duration: 670, fill: "both"});
      return {artwork, entrance};
    }

    function downloadLens() {
      const cx = 1093.94;
      const cy = 481.94;
      const radius = 131.08;
      const bounds = [959, 348, 270, 269];
      const [x, y, width, height] = bounds;
      const behind = node("clipPath", {id: "tech-download-lens-backdrop"}, definitions);
      node("circle", {cx, cy, r: radius + 2}, behind);
      const fade = node("linearGradient", {
        id: "tech-download-lens-connector", gradientUnits: "userSpaceOnUse", x1: 969, x2: 1070
      }, definitions);
      node("stop", {offset: 0, "stop-color": "white"}, fade);
      node("stop", {offset: 1, "stop-color": "black"}, fade);
      const connector = node("mask", {
        id: "tech-download-lens-connector-mask", maskUnits: "userSpaceOnUse", x, y, width, height
      }, definitions);
      rectangle(connector, bounds, {fill: "url(#tech-download-lens-connector)"});
      node("circle", {cx, cy, r: radius + 2, fill: paper}, svg);
      node("image", {
        href: downloadLensBackdrop, x, y, width, height,
        "clip-path": "url(#tech-download-lens-backdrop)", mask: "url(#tech-download-lens-connector-mask)"
      }, svg);
      popLens(cx, cy, radius);
    }

    function progressLens() {
      const cx = 1562.5;
      const cy = 518;
      const radius = 295.5;
      const clip = node("clipPath", {id: "tech-progress-lens-backdrop"}, definitions);
      node("circle", {cx, cy, r: radius + 2}, clip);
      const backdrop = node("g", {"clip-path": "url(#tech-progress-lens-backdrop)"}, svg);
      node("circle", {cx, cy, r: radius + 2, fill: paper}, backdrop);
      // Extend a clean column of the screenshot and its callout connector behind the lens.
      const screenshot = node("svg", {
        x: 1264, y: 459, width: 331, height: 357, viewBox: "1200 459 1 357", preserveAspectRatio: "none"
      }, backdrop);
      node("image", {href: source, width: 1920, height: 1080}, screenshot);
      const connector = node("linearGradient", {
        id: "tech-progress-lens-connector", gradientUnits: "userSpaceOnUse",
        x1: 1214, y1: 859, x2: 1385, y2: 657
      }, definitions);
      node("stop", {offset: 0, "stop-color": "white", "stop-opacity": .12}, connector);
      node("stop", {offset: 1, "stop-color": "white", "stop-opacity": .93}, connector);
      node("path", {d: "M1275 459H1595V811L1214 859Z", fill: "url(#tech-progress-lens-connector)"}, backdrop);
      const {artwork, entrance} = popLens(cx, cy, radius);
      const bar = progress(artwork);
      entrance.finished.then(() => {
        svg.append(bar);
        artwork.remove();
        backdrop.remove();
      }, () => {});
    }

    return {animations, reveal, revealGroup, send, downloadLens, progressLens};
  }

  // These keys use the printed slide numbers. Slides without a sequence stay static.
  const sequences = {
    33({reveal}) {
      const boxes = [[198, 384, 490, 592], [790, 453, 937, 158], [790, 612, 937, 170], [790, 782, 937, 169]];
      boxes.forEach((bounds, index) => reveal(bounds, 70 + index * 240, 650));
    },
    34({reveal, send}) {
      [[380, 678], [811, 1107], [1243, 1539]].forEach(([start, end], index) => send(start, 471, end, 510 + index * 570));
      reveal([408, 849, 1075, 108], 2180, 520);
    },
    36({revealGroup}) {
      const groups = [[101, 360, 389, 591], [530, 360, 417, 591], [982, 360, 401, 591], [1428, 360, 388, 591]];
      groups.forEach((bounds, index) => revealGroup(bounds, 80 + index * 270, "translateX(-12px)", 570));
    },
    38({reveal, downloadLens}) {
      downloadLens();
      reveal([1016, 613, 126, 102], 760, 420);
      reveal([1230, 304, 563, 670], 1310, 590);
    },
    39({progressLens}) {
      progressLens();
    },
    40({send}) {
      [159, 598, 1037, 1476].forEach((start, index) => {
        send(start, 636.5, start + 283, 160 + index * 280, {duration: 490, length: 66, width: 3});
      });
    },
    41({revealGroup}) {
      revealGroup([79, 321, 1761, 305], 240);
      revealGroup([79, 667, 1761, 311], 900);
    },
    42({revealGroup}) {
      // Include the incoming arrow in the same crop as the next column.
      const groups = [[155, 397, 511, 535], [670, 397, 544, 535], [1220, 397, 554, 535]];
      groups.forEach((bounds, index) => revealGroup(bounds, 110 + index * 440, "translateY(16px)"));
    }
  };

  function renderFocus() {
    focusOverlay?.getAnimations({subtree: true}).forEach(animation => animation.cancel());
    focusOverlay?.remove();
    focusOverlay = null;
    if (!focusPage || !focusStep) return;

    const frame = focusPage.querySelector(".pdf-frame");
    focusOverlay = node("svg", {
      class: "tech-slide-motion tech-slide-focus", viewBox: "0 0 1920 1080", "aria-hidden": "true", focusable: "false"
    }, frame);
    if (focusStep === 2) {
      const badge = [1017, 834, 330, 74];
      if (reducedMotion.matches) {
        rectangle(focusOverlay, badge, {rx: 12, fill: "none", stroke: blue, "stroke-width": 3});
        return;
      }
      const clip = node("clipPath", {id: "tech-quality-badge"}, focusOverlay);
      rectangle(clip, badge, {rx: 12});
      const artwork = node("g", {"clip-path": "url(#tech-quality-badge)"}, focusOverlay);
      artwork.style.transformOrigin = "1182px 871px";
      node("image", {href: frame.querySelector(".pdf-original").src, width: 1920, height: 1080}, artwork);
      artwork.animate([
        {transform: "scale(1)", easing: settle},
        {transform: "scale(1.055)", offset: .4, easing: settle},
        {transform: "scale(1)"}
      ], {duration: 540}).finished.then(() => artwork.remove(), () => {});
      return;
    }

    const bounds = focusStep === 1 ? [553, 390, 370, 544] : [1485, 696, 283, 94];
    const highlight = rectangle(focusOverlay, bounds, {rx: 18, fill: blue, opacity: .10});
    if (!reducedMotion.matches) {
      highlight.animate([{opacity: 0}, {opacity: .10}], {duration: 330, easing: settle});
    }
  }

  window.sonaTechFocusStep = direction => {
    if (!focusPage || detail.hidden || !focusPage.classList.contains("current")) return false;
    const next = focusStep + direction;
    if (next < 0 || next > 3) return false;
    focusStep = next;
    renderFocus();
    return true;
  };

  function sync() {
    const current = detail.hidden ? null :
      detail.querySelector("#essay.tech-section .pdf-page[data-tech-motion].current");
    const nextFocusPage = current?.dataset.techMotion === "43" ? current : null;
    if (nextFocusPage !== focusPage) {
      focusPage = nextFocusPage;
      focusStep = 0;
      renderFocus();
    }
    const page = reducedMotion.matches ? null : current;
    if (page === activePage) return;

    stopMotion();
    activePage = page;
    stopMotion = () => {};
    if (!page || !sequences[page.dataset.techMotion]) return;

    const frame = page.querySelector(".pdf-frame");
    const source = frame.querySelector(".pdf-original");
    const number = page.dataset.techMotion;
    const overlay = node("svg", {
      class: "tech-slide-motion", viewBox: "0 0 1920 1080", "aria-hidden": "true", focusable: "false"
    });
    let cancelled = false;
    let motion;
    stopMotion = () => {
      cancelled = true;
      motion?.animations.forEach(animation => animation.cancel());
      overlay.remove();
    };
    const ready = [source.decode()];
    if (number === "38") {
      const backdrop = new Image();
      backdrop.src = downloadLensBackdrop;
      ready.push(backdrop.decode());
    }
    Promise.all(ready).then(() => {
      if (cancelled) return;
      motion = buildMotion(overlay, source.src);
      frame.append(overlay);
      sequences[number](motion);
      if (number !== "39") {
        Promise.allSettled(motion.animations.map(animation => animation.finished)).then(() => overlay.remove());
      }
    }, () => {
      // The original slide remains visible if an animation image is unavailable.
    });
  }

  new MutationObserver(sync).observe(detail, {
    subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden"]
  });
  reducedMotion.addEventListener("change", () => {
    sync();
    renderFocus();
  });
  sync();
})();
