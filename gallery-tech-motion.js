(() => {
  const detail = document.querySelector("#detail");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const namespace = "http://www.w3.org/2000/svg";
  const paper = "#faf9f6";
  const blue = "#547697";
  const settle = "cubic-bezier(.25,.1,.25,1)";
  const contentEase = "cubic-bezier(.2,.65,.25,1)";
  const contentDuration = 550;
  const lensDesigns = {
    35: {center: [1070, 590], radius: 282, source: [735, 405],
      artwork: ["persona-lens-jinsu.png", 863.45, 417.74, 413.1, 344.52], fill: "#faf8f3"},
    38: {center: [1093.94, 481.94], radius: 131.08, source: [865, 416],
      artwork: ["pdf-download-lens-button.png", 979.94, 447.284, 228, 69.312], fill: "#f7fafd"},
    39: {center: [1562.5, 518], radius: 295.5 * .85, source: [932, 520],
      artwork: ["analysis-progress-lens.png", 1340, 316, 444, 444], fill: "#f3f7fa"}
  };
  const researchRows = [
    [[125, 440, 1654, 107], "#f8f7f3"],
    [[125, 580, 1654, 107], "#f8f7f3"],
    [[125, 721, 1654, 107], "#f8f7f3"],
    [[94, 868, 1732, 116], paper]
  ];
  const sessionCards = [[95, 426, 413, 439], [534, 426, 413, 439],
    [973, 426, 413, 439], [1412, 426, 413, 439]];
  const focusSteps = {"34": 2, "41": 2};
  let activePage = null;
  let profilePage = null;
  let profileLens = null;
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

  function overlayFor(frame, name, persistent = false) {
    return node("svg", {
      class: `tech-slide-motion ${persistent ? "tech-slide-focus " : ""}${name}`,
      viewBox: "0 0 1920 1080", "aria-hidden": "true", focusable: "false"
    }, frame);
  }

  function pulseCrop(svg, source, [x, y, width, height], color, {
    scale, lift = 0, duration = lift ? 680 : 480, easing = settle, peakAt = .4
  }) {
    const bounds = [x, y, width, height];
    rectangle(svg, bounds, {fill: color});
    const clipId = "tech-pulse-crop";
    rectangle(node("clipPath", {id: clipId}, svg), bounds, lift ? {rx: 28} : {});
    const group = node("g", {class: "tech-pulse"}, svg);
    node("image", {href: source, width: 1920, height: 1080, "clip-path": `url(#${clipId})`}, group);
    group.style.transformOrigin = `${x + width / 2}px ${y + height / 2}px`;
    const rest = {transform: "scale(1)", filter: "drop-shadow(0 0 0 transparent)"};
    const peak = lift ? {
      transform: `translateY(-${lift}px) scale(${scale})`,
      filter: "drop-shadow(0 8px 9px #20394c30)"
    } : {transform: `scale(${scale})`};
    return group.animate([
      {...rest, easing},
      {...peak, offset: peakAt, easing},
      rest
    ], {duration});
  }

  function collaborationLens(svg, number, travel = true) {
    const design = lensDesigns[number];
    const {center: [cx, cy], source: [sx, sy], radius, artwork: [file, x, y, width, height]} = design;
    const defs = node("defs", {}, svg);
    const clipId = `tech-lens-${number}`;
    const rim = radius * (8.7 / 206);
    const clip = node("clipPath", {id: clipId}, defs);
    node("circle", {cx, cy, r: radius - rim}, clip);
    const maskId = `tech-connector-${number}`;
    const mask = node("mask", {id: maskId, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 1920, height: 1080}, defs);
    rectangle(mask, [0, 0, 1920, 1080], {fill: "white"});
    node("circle", {cx, cy, r: radius - .5, fill: "black"}, mask);

    // Map the original slide 60 connector from its source and lens to this slide's pair.
    const refX = 1202, refY = 472, refDx = 380, refDy = -196;
    const angle = (dx, dy) => Math.atan2(dy, dx) * 180 / Math.PI;
    const distance = Math.hypot(cx - sx, cy - sy);
    const length = distance / Math.hypot(refDx, refDy);
    const ux = (cx - sx) / distance, uy = (cy - sy) / distance;
    // Keep the stretched connector behind the rim, even for distant source cards.
    const cone = node("clipPath", {id: `${maskId}-cone`}, defs);
    node("polygon", {points: `${sx},${sy} ${cx-uy*radius*.95},${cy+ux*radius*.95} ${cx+uy*radius*.95},${cy-ux*radius*.95}`}, cone);
    const connector = node("g", {
      class: travel ? "tech-lens-connect" : "", "mask": `url(#${maskId})`, "clip-path": `url(#${maskId}-cone)`
    }, svg);
    node("image", {
      href: "assets/slides/collaboration-lens-connector.png", x: 820, y: 265, width: 588, height: 414,
      transform: `translate(${cx} ${cy}) rotate(${angle(cx-sx,cy-sy)}) scale(${length} ${radius/206}) rotate(${-angle(refDx,refDy)}) translate(${-refX} ${-refY})`
    }, connector);

    const lens = node("g", {class: travel ? "tech-lens-travel" : "tech-lens"}, svg);
    lens.style.transformOrigin = `${cx}px ${cy}px`;
    if (travel) {
      lens.style.setProperty("--lens-start-x", `${sx-cx}px`);
      lens.style.setProperty("--lens-start-y", `${sy-cy}px`);
      lens.style.setProperty("--lens-rise-x", `${(sx-cx)*.975}px`);
      lens.style.setProperty("--lens-rise-y", `${(sy-cy)*.975}px`);
    }
    node("circle", {cx, cy, r: radius, fill: "white", class: "tech-lens-rim"}, lens);
    const content = node("g", {"clip-path": `url(#${clipId})`}, lens);
    node("circle", {cx, cy, r: radius, fill: design.fill}, content);
    node("image", {href: `assets/slides/${file}`, x, y, width, height}, content);
    return {lens, content, defs};
  }

  function buildMotion(svg, source) {
    const animations = [];
    const definitions = node("defs", {}, svg);

    function play(element, frames, timing) {
      const animation = element.animate(frames, timing);
      animations.push(animation);
      return animation;
    }

    function reveal(bounds, delay, duration = 460, easing = settle) {
      const cover = rectangle(svg, bounds, {fill: paper});
      play(cover, [{opacity: 1}, {opacity: 0}], {delay, duration, easing, fill: "both"});
    }

    function revealGroup(bounds, delay, from = "scale(.98)", duration = 460, easing = "cubic-bezier(.16,1,.3,1)", moveCrop = false) {
      const [x, y, width, height] = bounds;
      rectangle(svg, bounds, {fill: paper});
      const clipId = `tech-group-${delay}`;
      rectangle(node("clipPath", {id: clipId}, definitions), bounds, {});
      const group = node("g", {"clip-path": `url(#${clipId})`}, svg);
      const artwork = node("image", {href: source, width: 1920, height: 1080}, group);
      const target = moveCrop ? group : artwork;
      target.style.transformOrigin = `${x + width / 2}px ${y + height / 2}px`;
      play(target, [
        {opacity: 0, transform: from, easing},
        {opacity: 1, transform: "none"}
      ], {delay, duration, fill: "both"});
    }

    function enterGroup(bounds, delay) {
      revealGroup(bounds, delay, "translateY(10px)", contentDuration, contentEase);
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

    function downloadLens() {
      collaborationLens(svg, 38);
    }

    function progressLens() {
      const {lens, content, defs} = collaborationLens(svg, 39, false);
      const track = [1399, 634, 385, 8];
      rectangle(content, [1398, 632, 387, 11], {fill: "white"});
      rectangle(node("clipPath", {id: "tech-progress-track"}, defs), track, {rx: 5});
      const bar = node("g", {"clip-path": "url(#tech-progress-track)"}, content);
      rectangle(bar, track, {fill: "#e8eff6"});
      const fill = rectangle(bar, [1534, 634, 189, 8], {fill: "#577a9e", rx: 4});
      if (reducedMotion.matches) return;

      const playBar = () => {
        fill.setAttribute("x", 1399);
        play(fill, [
          {transform: "translateX(-189px)"},
          {transform: "translateX(385px)"}
        ], {duration: 2200, iterations: Infinity, easing: "cubic-bezier(.4,0,.6,1)"});
      };
      play(lens, [
        {opacity: 0, transform: "scale(.78)", easing: "cubic-bezier(.16,.8,.28,1)"},
        {opacity: 1, transform: "scale(1.055)", offset: .62, easing: settle},
        {opacity: 1, transform: "scale(1)"}
      ], {duration: 670, fill: "both"});
      playBar();
    }

    return {animations, reveal, revealGroup, enterGroup, send, downloadLens, progressLens};
  }

  // These keys use the printed slide numbers. Slides without a sequence stay static.
  const sequences = {
    33({reveal}) {
      const boxes = [[198, 384, 490, 592], [790, 453, 937, 158], [790, 612, 937, 170], [790, 782, 937, 169]];
      boxes.forEach((bounds, index) => reveal(bounds, 65 + index * 195, contentDuration, contentEase));
    },
    34({reveal, send}) {
      [[380, 678], [811, 1107], [1243, 1539]].forEach(([start, end], index) => send(start, 471, end, 510 + index * 570));
      reveal([300, 838, 1291, 130], 2180, contentDuration, contentEase);
    },
    36({enterGroup}) {
      const groups = [[101, 360, 389, 591], [530, 360, 417, 591], [982, 360, 401, 591], [1428, 360, 388, 591]];
      groups.forEach((bounds, index) => enterGroup(bounds, 65 + index * 195));
    },
    38({reveal, downloadLens}) {
      // Mask the arrow tip beneath the lens rim until the full arrow fades in.
      if (!reducedMotion.matches) reveal([1016, 608, 126, 107], 760, 420);
      downloadLens();
      if (reducedMotion.matches) return;
      reveal([1230, 304, 563, 670], 1310, 590);
    },
    39({progressLens}) {
      progressLens();
    },
    40({revealGroup}) {
      sessionCards.forEach((bounds, index) => {
        revealGroup(bounds, index * 120, "translateX(-18px)", 400, contentEase, true);
      });
    },
    42({revealGroup}) {
      // Include the incoming arrow in the same crop as the next column.
      const groups = [[155, 397, 511, 535], [670, 397, 544, 535], [1220, 397, 554, 535]];
      groups.forEach((bounds, index) => revealGroup(bounds, 140 + index * 360, "translateX(-14px)", 640, settle));
    }
  };

  function renderRecovery(overlay, source, step) {
    const normal = [79, 321, 1761, 305];
    const recovery = [79, 667, 1761, 311];
    if (step === 0) rectangle(overlay, normal, {fill: paper});
    const recoveryCover = step < 2 ? rectangle(overlay, recovery, {fill: paper}) : null;
    if (step === 0 || reducedMotion.matches) return;

    const {animations, revealGroup} = buildMotion(overlay, source);
    if (step === 1) {
      revealGroup([79, 321, 260, 65], 0);
      revealGroup([79, 391, 525, 235], 80);
      revealGroup([620, 391, 600, 235], 320);
      revealGroup([1240, 391, 600, 235], 560);
    } else {
      revealGroup([79, 667, 260, 70], 0);
      revealGroup([327, 763, 1264, 37], 80);
      revealGroup([250, 804, 190, 66], 81);
      revealGroup([870, 804, 180, 66], 321);
      revealGroup([1440, 804, 270, 66], 561);
      revealGroup([448, 902, 1030, 76], 1021);
    }
    Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      if (recoveryCover) overlay.replaceChildren(recoveryCover);
      else overlay.remove();
    });
  }

  function showVectorExample(frame) {
    const overlay = document.createElement("div");
    overlay.className = "tech-vector-example";
    overlay.innerHTML = `
      <svg viewBox="0 0 1920 1080" role="img" aria-labelledby="tech-vector-example-title"
           font-family="P, sans-serif" text-anchor="middle">
        <title id="tech-vector-example-title">벡터 검색 예시</title>
        <rect x="260" y="194" width="1400" height="692" rx="28" fill="#fff"/>
        <g fill="#edf2f5">
          <rect x="335" y="273" width="520" height="220" rx="20"/>
          <rect x="1065" y="273" width="520" height="220" rx="20"/>
        </g>
        <g fill="#4b6274" font-size="38" font-weight="600">
          <text x="595" y="346">검색어</text>
          <text x="1325" y="346">실제 고객 표현 예시</text>
        </g>
        <g fill="#29465d" font-size="54" font-weight="700">
          <text x="595" y="435">감액</text>
          <text x="1325" y="435">보험금을 반만 받았다</text>
        </g>
        <path d="M921 383h76m-27-23 27 23-27 23" fill="none" stroke="#557a99"
              stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="335" y="547" width="520" height="260" rx="20" fill="#e7e7e7"/>
        <rect x="1065" y="547" width="520" height="260" rx="20" fill="#ddeccf"/>
        <g font-size="52" font-weight="700">
          <text x="595" y="626" fill="#505458">키워드 검색</text>
          <text x="1325" y="626" fill="#30492a">벡터 검색</text>
        </g>
        <g fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
          <path d="m580 655 30 30m0-30-30 30" stroke="#62666a"/>
          <path d="m1309 673 11 11 21-28" stroke="#3d5a31"/>
        </g>
        <g font-size="39" font-weight="600">
          <text x="595" y="757" fill="#505458">일치하는 단어 없음</text>
          <text x="1325" y="757" fill="#30492a">유사한 의미 탐색</text>
        </g>
      </svg>`;
    frame.append(overlay);
    if (!reducedMotion.matches) {
      overlay.animate([{opacity: 0}, {opacity: 1}], {duration: 240, easing: contentEase});
    }
    return overlay;
  }

  function renderFocus() {
    const vectorExample = focusPage?.dataset.techMotion === "34";
    if (vectorExample && focusStep !== 1 && focusOverlay?.classList.contains("tech-vector-example") && !reducedMotion.matches) {
      const overlay = focusOverlay;
      const opacity = getComputedStyle(overlay).opacity;
      overlay.getAnimations().forEach(animation => animation.cancel());
      const exit = overlay.animate([{opacity}, {opacity: 0}], {duration: 180, easing: contentEase, fill: "forwards"});
      exit.finished.then(() => {
        overlay.remove();
        if (focusOverlay === overlay) focusOverlay = null;
      }, () => {});
      return;
    }
    focusOverlay?.getAnimations({subtree: true}).forEach(animation => animation.cancel());
    focusOverlay?.remove();
    focusOverlay = null;
    if (!focusPage) return;
    const frame = focusPage.querySelector(".pdf-frame");
    if (vectorExample) {
      if (focusStep === 1) focusOverlay = showVectorExample(frame);
      return;
    }
    focusOverlay = node("svg", {
      class: "tech-slide-motion tech-slide-focus", viewBox: "0 0 1920 1080", "aria-hidden": "true", focusable: "false"
    }, frame);
    renderRecovery(focusOverlay, frame.querySelector(".pdf-original").src, focusStep);
  }

  window.sonaTechFocusStep = direction => {
    if (!focusPage || detail.hidden || !focusPage.classList.contains("current")) return false;
    const next = focusStep + direction;
    if (next < 0 || next > focusSteps[focusPage.dataset.techMotion]) return false;
    focusStep = next;
    renderFocus();
    return true;
  };

  function syncProfile(current) {
    const page = current?.dataset.techMotion === "35" && current.classList.contains("profile-expanded") ? current : null;
    if (page === profilePage) return;
    profileLens?.remove();
    profilePage = page;
    profileLens = page ? overlayFor(page.querySelector(".pdf-frame"), "tech-profile-lens", true) : null;
    if (profileLens) collaborationLens(profileLens, 35);
  }

  function sync() {
    const current = detail.hidden ? null :
      detail.querySelector("#essay.tech-section .pdf-page[data-tech-motion].current");
    syncProfile(current);
    const nextFocusPage = focusSteps[current?.dataset.techMotion] ? current : null;
    if (nextFocusPage !== focusPage) {
      focusPage = nextFocusPage;
      focusStep = 0;
      renderFocus();
    }
    const persistentLens = ["38", "39"].includes(current?.dataset.techMotion);
    const page = reducedMotion.matches && !persistentLens ? null : current;
    if (page === activePage) return;

    stopMotion();
    activePage = page;
    stopMotion = () => {};
    if (!page) return;

    const frame = page.querySelector(".pdf-frame");
    const source = frame.querySelector(".pdf-original");
    const number = page.dataset.techMotion;
    if (number !== "35" && number !== "37" && !sequences[number]) return;
    const overlay = overlayFor(null, "tech-entrance", persistentLens);
    // Keep the original cards covered while Chrome decodes the animation source.
    if (number === "40") {
      sessionCards.forEach(bounds => rectangle(overlay, bounds, {fill: paper}));
      frame.append(overlay);
    }
    let cancelled = false;
    let animations = [];
    stopMotion = () => {
      cancelled = true;
      animations.forEach(animation => animation.cancel());
      overlay.remove();
    };
    source.decode().then(async () => {
      if (cancelled) return;
      if (number === "40") overlay.replaceChildren();
      else frame.append(overlay);
      if (number === "35") {
        animations = [pulseCrop(overlay, source.src, [1400, 369, 284, 91], paper, {scale: 1.12})];
      } else if (number === "37") {
        for (const row of researchRows) {
          if (cancelled) return;
          overlay.replaceChildren();
          const pulse = pulseCrop(overlay, source.src, ...row, {
            scale: 1.009, duration: 680, easing: "cubic-bezier(.45,0,.55,1)", peakAt: .5
          });
          animations = [pulse];
          await pulse.finished.catch(() => {});
        }
        overlay.remove();
        return;
      } else {
        const motion = buildMotion(overlay, source.src);
        animations = motion.animations;
        sequences[number](motion);
      }
      if (!persistentLens) {
        Promise.allSettled(animations.map(animation => animation.finished)).then(() => overlay.remove());
      }
    }, () => {
      // The original slide remains visible if an animation image is unavailable.
      overlay.remove();
    });
  }

  new MutationObserver(sync).observe(detail, {
    subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden"]
  });
  reducedMotion.addEventListener("change", () => {
    if (["38", "39"].includes(activePage?.dataset.techMotion)) {
      stopMotion();
      activePage = null;
    }
    sync();
    renderFocus();
  });
  sync();
})();
