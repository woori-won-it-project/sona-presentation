(() => {
  const detail = document.querySelector("#detail");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const namespace = "http://www.w3.org/2000/svg";
  const paper = "#faf9f6";
  const settle = "cubic-bezier(.25,.1,.25,1)";
  const contentEase = "cubic-bezier(.2,.65,.25,1)";
  const contentDuration = 550;
  const lensDesigns = {
    35: {center: [1070, 590], radius: 282, source: [735, 405], sourceRadius: 45,
      artwork: ["persona-lens-jinsu.png", 863.45, 417.74, 413.1, 344.52], fill: "#faf8f3"},
    38: {center: [1069.94, 481.94], radius: 131.08, source: [865, 416], sourceRadius: 48,
      sourceRepair: ["page-046-lens-clean.png", 852, 350, 373, 263],
      artwork: ["pdf-download-lens-button.png", 955.94, 447.284, 228, 69.312], fill: "#f7fafd"},
    39: {center: [1500, 660], radius: 361.692, source: [932, 520],
      artwork: ["analysis-progress-lens.svg", 1179.6, 369.12, 639.36, 639.36], fill: "#f6fbff"}
  };
  const sessionCards = [[95, 426, 413, 439], [534, 426, 413, 439],
    [973, 426, 413, 439], [1412, 426, 413, 439]];
  const focusSteps = {"34": 1, "38": 2, "41": 2};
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

  function collaborationLens(svg, number, slideImage) {
    const design = lensDesigns[number];
    const {center: [cx, cy], source: [sx, sy], radius, artwork: [file, x, y, width, height]} = design;
    const travel = slideImage && !reducedMotion.matches;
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
    node("circle", {cx, cy, r: radius, fill: "white", class: "tech-lens-rim"}, lens);
    const content = node("g", {"clip-path": `url(#${clipId})`}, lens);
    node("circle", {cx, cy, r: radius, fill: design.fill}, content);
    node("image", {href: `assets/slides/${file}`, x, y, width, height}, content);
    if (travel) {
      const startScale = design.sourceRadius / radius;
      lens.style.setProperty("--lens-start-x", `${sx - cx}px`);
      lens.style.setProperty("--lens-start-y", `${sy - cy}px`);
      lens.style.setProperty("--lens-start-scale", startScale);

      // Invert the initial lens transform so the crop starts over its matching slide pixels.
      const crop = node("g", {
        class: "tech-lens-source",
        transform: `translate(${cx} ${cy}) scale(${1 / startScale}) translate(${-sx} ${-sy})`
      }, content);
      node("image", {href: slideImage, width: 1920, height: 1080}, crop);
      if (design.sourceRepair) {
        const [repair, x, y, width, height] = design.sourceRepair;
        node("image", {href: `assets/slides/${repair}`, x, y, width, height}, crop);
      }
      crop.addEventListener("animationend", () => crop.remove(), {once: true});
    }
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

    function downloadLens(delay = 0) {
      collaborationLens(svg, 38, source);
      if (delay && !reducedMotion.matches) {
        svg.querySelector('.tech-lens-travel').style.animationDelay = `${delay}ms, ${delay}ms`;
        svg.querySelector('.tech-lens-source').style.animationDelay = `${delay + 110}ms`;
        svg.querySelector('.tech-lens-connect').style.animationDelay = `${delay + 370}ms`;
      }
    }

    function progressLens() {
      const {lens, content, defs} = collaborationLens(svg, 39);
      const {artwork: [, x, y, width]} = lensDesigns[39];
      const progress = node("g", {transform: `translate(${x} ${y}) scale(${width / 382})`}, content);
      const track = [52, 277, 270, 6];
      rectangle(node("clipPath", {id: "tech-progress-track"}, defs), track, {rx: 3});
      const bar = node("g", {"clip-path": "url(#tech-progress-track)"}, progress);
      rectangle(bar, track, {fill: "#e8eff6"});
      const fill = rectangle(bar, [146, 277, 132, 6], {fill: "#577a9e", rx: 3});
      if (reducedMotion.matches) return;

      const playBar = () => {
        fill.setAttribute("x", 52);
        play(fill, [
          {transform: "translateX(-132px)"},
          {transform: "translateX(270px)"}
        ], {duration: 2200, iterations: Infinity, easing: "cubic-bezier(.4,0,.6,1)"});
      };
      play(lens, [
        {opacity: 0, transform: "scale(.78)", easing: "cubic-bezier(.16,.8,.28,1)"},
        {opacity: 1, transform: "scale(1.055)", offset: .62, easing: settle},
        {opacity: 1, transform: "scale(1)"}
      ], {duration: 670, fill: "both"});
      playBar();
    }

    return {animations, reveal, revealGroup, downloadLens, progressLens};
  }

  // These keys use the printed slide numbers. Slides without a sequence stay static.
  const sequences = {
39({progressLens}) {
      progressLens();
    },
    40({revealGroup}) {
      sessionCards.forEach((bounds, index) => {
        revealGroup(bounds, index * 120, "translateX(-18px)", 400, contentEase, true);
      });
    }
  };

  function renderRecovery(overlay, source, step) {
    const normal = [79, 321, 1761, 305];
    const recovery = [79, 667, 1761, 350];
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
      revealGroup([251.04, 750.16, 1415.68, 41.44], 80);
      revealGroup([164.8, 796.08, 212.8, 73.92], 81);
      revealGroup([859.2, 796.08, 201.6, 73.92], 321);
      revealGroup([1497.6, 796.08, 302.4, 73.92], 561);
      revealGroup([240, 930, 1440, 80], 1021);
    }
    Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      if (recoveryCover) overlay.replaceChildren(recoveryCover);
      else overlay.remove();
    });
  }

  function showVectorExample() {
    const overlay = document.createElement("div");
    overlay.className = "tech-vector-example";
    overlay.innerHTML = `
      <svg viewBox="0 0 1920 1080" role="img" aria-labelledby="tech-vector-example-title"
           font-family="P, sans-serif" text-anchor="middle" style="font-synthesis:none">
        <title id="tech-vector-example-title">‘감액’을 검색한다면?</title>
        <g class="tech-vector-example-content" transform="translate(960 540) scale(1.35) translate(-960 -540)">

        <text x="960" y="269" fill="#29465d" font-size="60" style="font-variation-settings:'wght' 630">‘감액’을 검색한다면?</text>
        <rect x="650" y="306" width="620" height="80" rx="18" fill="#f1f5f8" stroke="#b0c3d1" stroke-width="3"/>
        <g fill="none" stroke="#456780" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="703" cy="343" r="13"/>
          <path d="m712 353 11 11"/>
        </g>
        <text x="751" y="360" fill="#29465d" font-size="39" text-anchor="start" style="font-variation-settings:'wght' 630">감액</text>
        <path d="M960 394v33H618v32m342-32h342v32m-697-13 13 13 13-13m658 0 13 13 13-13"
              fill="none" stroke="#557a99" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="335" y="482" width="565" height="338" rx="20" fill="#e7e7e7"/>
        <rect x="1020" y="482" width="565" height="338" rx="20" fill="#d6e5ef"/>
        <g font-size="47" style="font-variation-settings:'wght' 610">
          <text x="617.5" y="557" fill="#505458">키워드 검색</text>
          <text x="1302.5" y="557" fill="#29465d">벡터 검색</text>
        </g>
        <g fill="none" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
          <g stroke="#62666a">
            <path d="M398 635h18l10 10v22a3 3 0 0 1-3 3h-25a3 3 0 0 1-3-3v-29a3 3 0 0 1 3-3Zm18 0v10h10m-24 8h17m-17 8h12"/>
          </g>
          <g stroke="#29465d">
            <path d="M1083 635h18l10 10v22a3 3 0 0 1-3 3h-25a3 3 0 0 1-3-3v-29a3 3 0 0 1 3-3Zm18 0v10h10m-24 8h17m-17 8h12"/>
          </g>
        </g>
        <g style="font-variation-settings:'wght' 540">
          <text x="632.5" y="667" fill="#505458" font-size="42">‘감액’이라는 단어가 없음</text>
          <text x="1317.5" y="667" fill="#29465d" font-size="42">보험금을 <tspan fill="#203f59" style="font-variation-settings:'wght' 700">반만 받았다</tspan></text>
        </g>
        <path d="M390 713h455m230 0h455" fill="none" stroke="#557a99" stroke-opacity=".3" stroke-width="2"/>
        <g font-size="34" style="font-variation-settings:'wght' 580">
          <text x="617.5" y="770" fill="#505458">단어 일치 기반</text>
          <text x="1302.5" y="770" fill="#365c77">의미 유사성 기반</text>
        </g>
        </g>
      </svg>`;
    document.body.append(overlay);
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
    if (focusPage.dataset.techMotion === '38') {
      const frame = focusPage.querySelector('.pdf-frame');
      focusOverlay = document.createElement('div');
      focusOverlay.className = focusStep === 2 ? 'report-focus-screen report-result-dialog' : 'report-focus-screen report-manual-stage';
      focusOverlay.setAttribute('role', 'region');
      focusOverlay.setAttribute('aria-label', ['분석 리포트 전체 화면', 'PDF 다운로드 강조', '상품설명서 분석 리포트'][focusStep]);
      focusOverlay.style.setProperty('--report-source-width', `${frame.getBoundingClientRect().width * 650 / 1920}px`);
      const image = document.createElement('img');
      image.className = 'report-stage-main';
      image.src = 'assets/slides/' + (focusStep === 2 ? 'report-pdf-summary.svg' : 'report-dashboard.svg');
      image.alt = focusStep === 2 ? '상품설명서 분석 리포트' : '분석 리포트 전체 화면';
      let resultWindow = null;
      if (focusStep === 2) {
        focusOverlay.setAttribute('role', 'dialog');
        focusOverlay.setAttribute('aria-modal', 'true');
        focusOverlay.setAttribute('aria-labelledby', 'report-result-window-title');
        resultWindow = document.createElement('div');
        resultWindow.className = 'report-result-window';
        const heading = document.createElement('h2');
        heading.id = 'report-result-window-title';
        heading.textContent = '실험 버전별 분석 리포트 제공 & PDF 다운로드';
        resultWindow.append(heading, image);
        focusOverlay.append(resultWindow);
        document.body.append(focusOverlay);
      } else {
        focusOverlay.append(image);
        frame.append(focusOverlay);
      }
      if (focusStep === 1) {
        const button = document.createElement('img');
        button.className = 'report-stage-download';
        button.src = 'assets/slides/report-download.svg';
        button.alt = 'PDF 다운로드 확대';
        focusOverlay.append(button);
        if (!reducedMotion.matches) {
          const bounds = image.getBoundingClientRect();
          const scale = Math.min(bounds.width / 1400, bounds.height / 900);
          const x = bounds.left + (bounds.width - 1400 * scale) / 2 + 1318.5 * scale;
          const y = bounds.top + (bounds.height - 900 * scale) / 2 + 103 * scale;
          const target = button.getBoundingClientRect();
          button.animate([
            {opacity: 0, transform: `translate(${x - target.left - target.width / 2}px,${y - target.top - target.height / 2}px) scale(.2)`},
            {opacity: 1, transform: 'none'}
          ], {duration: 720, easing: contentEase});
        }
      }
      if (focusStep === 2 && !reducedMotion.matches) {
        resultWindow.animate([{opacity: 0, transform: 'scale(.97)'}, {opacity: 1, transform: 'none'}],
          {duration: 220, easing: contentEase});
      }
      return;
    }
    const frame = focusPage.querySelector(".pdf-frame");
    if (vectorExample) {
      if (focusStep === 1) focusOverlay = showVectorExample();
      return;
    }
    focusOverlay = node("svg", {
      class: "tech-slide-motion tech-slide-focus", viewBox: "0 0 1920 1080", "aria-hidden": "true", focusable: "false"
    }, frame);
    renderRecovery(focusOverlay, frame.querySelector(".pdf-original").src, focusStep);
  }

  window.sonaTechFocusStep = direction => {
    if (direction > 0 && !detail.hidden) {
      const result = detail.querySelector(".dispute-collection-page.current .dispute-collection-result[hidden]");
      if (result) {
        result.hidden = false;
        return true;
      }
    }
    if (!focusPage || detail.hidden || !focusPage.classList.contains("current")) return false;
    const next = focusStep + direction;
    if (next < 0 || next > focusSteps[focusPage.dataset.techMotion]) return false;
    focusStep = next;
    renderFocus();
    return true;
  };

  function syncProfile(current) {
    const page = current?.dataset.techMotion === "35" && !current.hasAttribute("data-persona-compare-only") && current.classList.contains("profile-expanded") ? current : null;
    if (page === profilePage) return;
    profileLens?.remove();
    profilePage = page;
    profileLens = page ? overlayFor(page.querySelector(".pdf-frame"), "tech-profile-lens", true) : null;
    if (profileLens) collaborationLens(profileLens, 35, page.querySelector(".pdf-original").src);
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
    const persistentLens = current?.dataset.techMotion === "39";
    const page = reducedMotion.matches && !persistentLens ? null : current;
    if (page === activePage) return;

    stopMotion();
    activePage = page;
    stopMotion = () => {};
    if (!page) return;

    const frame = page.querySelector(".pdf-frame");
    const source = frame.querySelector(".pdf-original");
    const number = page.dataset.techMotion;
    if (number !== "35" && !sequences[number]) return;
    const overlay = overlayFor(null, "tech-entrance", persistentLens);
    // Keep the original cards covered while Chrome decodes the animation source.
    if (number === "40") {
      sessionCards.forEach(bounds => rectangle(overlay, bounds, {fill: paper}));
      frame.append(overlay);
    }
    if (number === "38" && !reducedMotion.matches) {
      [[1030, 390, 210, 114.545], [1020, 610, 130, 110], [1240, 235, 675, 745]]
        .forEach(bounds => rectangle(overlay, bounds, {fill: paper}));
      frame.append(overlay);
    }
    let cancelled = false;
    let animations = [];
    stopMotion = () => {
      cancelled = true;
      animations.forEach(animation => animation.cancel());
      overlay.remove();
    };
    source.decode().then(() => {
      if (cancelled) return;
      if (number === "40" || number === "38") overlay.replaceChildren();
      else frame.append(overlay);
      if (number === "35") {
        animations = [pulseCrop(overlay, source.src, [1298, 345, 535, 125], paper, {scale: 1.12})];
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
    profilePage = null;
    if (["38", "39"].includes(activePage?.dataset.techMotion)) {
      stopMotion();
      activePage = null;
    }
    sync();
    renderFocus();
  });
  sync();
})();
