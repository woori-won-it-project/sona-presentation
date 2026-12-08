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

    function progress() {
      // Replace only the resting fill inside the original track.
      const track = [1355, 638, 461, 12];
      rectangle(node("clipPath", {id: "tech-progress-track"}, definitions), track, {rx: 6});
      const bar = node("g", {"clip-path": "url(#tech-progress-track)"}, svg);
      rectangle(bar, [1474, 638, 226, 12], {fill: "#e8eff6"});
      const fill = rectangle(bar, [1355, 638, 226, 12], {fill: "#577a9e", rx: 6});
      play(fill, [
        {transform: "translateX(-226px)"},
        {transform: "translateX(461px)"}
      ], {duration: 2200, iterations: Infinity, easing: "cubic-bezier(.4,0,.6,1)"});
    }

    function downloadLens() {
      const cx = 1093.94;
      const cy = 481.94;
      const radius = 131.08;
      const bounds = [959, 348, 270, 269];
      const [x, y, width, height] = bounds;
      const front = node("clipPath", {id: "tech-download-lens"}, definitions);
      node("circle", {cx, cy, r: radius}, front);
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
      const artwork = node("g", {class: "tech-download-lens", "clip-path": "url(#tech-download-lens)"}, svg);
      artwork.style.transformOrigin = `${cx}px ${cy}px`;
      node("image", {href: source, width: 1920, height: 1080}, artwork);
      play(artwork, [
        {opacity: 0, transform: "scale(.86)", easing: "cubic-bezier(.16,.75,.32,1)"},
        {opacity: 1, transform: "scale(1.012)", offset: .76, easing: settle},
        {opacity: 1, transform: "scale(1)"}
      ], {duration: 670, fill: "both"});
    }

    return {animations, reveal, send, progress, downloadLens};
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
    36({reveal}) {
      const groups = [[101, 360, 389, 591], [530, 360, 417, 591], [982, 360, 401, 591], [1428, 360, 388, 591]];
      groups.forEach((bounds, index) => reveal(bounds, 90 + index * 430, 610));
    },
    38({reveal, downloadLens}) {
      downloadLens();
      reveal([1016, 613, 126, 102], 760, 420);
      reveal([1230, 304, 563, 670], 1310, 590);
    },
    39({progress}) {
      progress();
    },
    41({reveal}) {
      const normal = [[90, 395, 511, 214], [702, 395, 511, 214], [1323, 395, 511, 214]];
      normal.forEach((bounds, index) => reveal(bounds, 240 + index * 410, 510));
      reveal([79, 667, 1761, 221], 1470, 570);
      reveal([445, 910, 1030, 68], 1930, 560);
    },
    42({reveal}) {
      const groups = [[150, 393, 520, 518], [719, 393, 490, 518], [1274, 393, 489, 518]];
      groups.forEach((bounds, index) => reveal(bounds, 90 + index * 490, 650));
    }
  };

  function sync() {
    const page = reducedMotion.matches || detail.hidden ? null :
      detail.querySelector("#essay.tech-section .pdf-page[data-tech-motion].current");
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
  reducedMotion.addEventListener("change", sync);
  sync();
})();
