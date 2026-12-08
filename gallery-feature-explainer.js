(() => {
  const features = [
    {
      anchorX: 610,
      title: "검증 질문 생성",
      points: [
        "실제 분쟁사례 기반 검증 문항 생성",
        "AI 추천 문항 선택 및 정답 승인",
        "담당자의 직접 질문 작성"
      ]
    },
    {
      anchorX: 960,
      title: "페르소나 실험",
      points: [
        {artwork: `<svg viewBox="1032 540 779 155" role="img" aria-label="81명 가상 소비자 패널, 금융지식 상·중·하 분포">
          <image href="assets/slides/page-015.png" width="1920" height="1080"/>
        </svg>`},
        "고객 유형별 상품설명서 이해도 검증",
        "동일한 상품설명서와 승인 문항으로 실험"
      ]
    },
    {
      anchorX: 1310,
      title: "분석 리포트",
      points: [
        "문항별·고객 유형별 오답 분석",
        "선택지별 응답 분포 및 정답 근거 확인",
        "자신에게 유리하게 해석한 치명적 오답 구분"
      ]
    },
    {
      anchorX: 1660,
      title: "수정 제안 및 재실험",
      points: [
        "오해 유발 문장의 수정안 및 수정 이유 제안",
        "AI 수정 범위",
        ["보험약관 수정 제외", "금액·지급 조건 유지", "놓치기 쉬운 예외 강조"],
        ["동일 문항·페르소나로 재실험", "수정 전후 문장 및 오답률 비교"]
      ]
    }
  ];

  const detail = document.querySelector("#detail");
  const reduced = window.sonaMotionPreference ?? matchMedia("(prefers-reduced-motion: reduce)");
  const ease = "cubic-bezier(.2,.65,.25,1)";
  const clear = {backdropFilter: "blur(0px)", backgroundColor: "rgba(24, 39, 55, 0)"};
  const dimmed = {backdropFilter: "blur(.17cqw)", backgroundColor: "rgba(24, 39, 55, .10)"};
  const dismissedStep = features.length + 1;
  const launchDelay = 165;
  let overview = null;
  let layer = null;
  let backdrop = null;
  let card = null;
  let step = 0;
  let closing = false;

  function removeLayer() {
    layer?.remove();
    layer = null;
    backdrop = null;
    card = null;
    closing = false;
  }

  function reset() {
    removeLayer();
    overview = null;
    step = 0;
  }

  function activeOverview() {
    return !detail.hidden && detail.querySelector('.features-section .pdf-page[data-pdf-page="14"].current .pdf-frame');
  }

  function anchorFrame(feature) {
    // In the 1920 × 1080 artwork, the pill and icon centers are at y=420 and y=566.
    const x = (feature.anchorX - 960) / 19.2;
    const y = (493 - 540) / 19.2;
    return {transform: `translate(${x}cqw, ${y}cqw) scale(.065)`, opacity: 0};
  }

  function emphasizeSource(feature) {
    const x = feature.anchorX;
    const cue = document.createElement("div");
    cue.className = "feature-explainer-source";
    cue.style.left = `${x / 19.2}%`;
    cue.innerHTML = `<svg viewBox="${x - 100} 380 200 280" aria-hidden="true" focusable="false">
      <clipPath id="feature-explainer-source-cutout">
        <rect x="${x - 55}" y="390" width="110" height="60" rx="30"/>
        <circle cx="${x}" cy="566" r="89"/>
      </clipPath>
      <image href="assets/slides/page-014.png" width="1920" height="1080" clip-path="url(#feature-explainer-source-cutout)"/>
    </svg>`;
    layer.append(cue);
    cue.animate([
      {transform: "translateX(-50%) scale(1)", opacity: 1, easing: ease},
      {transform: "translateX(-50%) scale(1.055)", opacity: 1, offset: .52, easing: ease},
      {transform: "translateX(-50%) scale(1.055)", opacity: 0}
    ], {duration: 320}).finished.then(() => cue.remove(), () => {});
  }

  function show(frame, next) {
    const feature = features[next - 1];
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "feature-explainer";
      backdrop = document.createElement("div");
      backdrop.className = "feature-explainer-backdrop";
      layer.append(backdrop);
      frame.append(layer);
      if (!reduced.matches) {
        backdrop.animate([clear, dimmed], {
          delay: launchDelay, duration: 360, easing: ease, fill: "backwards"
        });
      }
    }

    card = document.createElement("section");
    card.className = "feature-explainer-card";
    card.setAttribute("aria-labelledby", "feature-explainer-title");
    const title = document.createElement("h2");
    title.id = "feature-explainer-title";
    const badge = document.createElement("span");
    badge.className = "feature-explainer-number";
    badge.textContent = `0${next + 1}`;
    title.append(badge, document.createTextNode(feature.title));
    // Reuse the matching clay icon from the original high-resolution overview.
    const icon = document.createElement("div");
    icon.className = "feature-explainer-icon";
    icon.innerHTML = `<svg viewBox="${feature.anchorX - 90} 476 180 180" aria-hidden="true" focusable="false">
      <image href="assets/slides/page-014.png" width="1920" height="1080"/>
    </svg>`;
    const list = document.createElement("ul");
    list.dataset.feature = badge.textContent;
    for (const point of feature.points) {
      const item = document.createElement("li");
      if (Array.isArray(point)) {
        for (const criterion of point) {
          const line = document.createElement("span");
          line.textContent = criterion;
          item.append(line);
        }
      } else if (typeof point === "string") {
        item.textContent = point;
      } else {
        item.innerHTML = point.artwork;
      }
      list.append(item);
    }
    const body = document.createElement("div");
    body.className = "feature-explainer-body";
    body.append(icon, list);
    card.append(title, body);
    if (!reduced.matches) emphasizeSource(feature);
    layer.append(card);
    if (reduced.matches) return;

    card.animate([anchorFrame(feature), {transform: "none", opacity: 1}], {
      delay: launchDelay, duration: 500, easing: ease, fill: "backwards"
    });
    for (const [number, item] of [icon, ...list.children].entries()) {
      item.animate([{opacity: 0, transform: "translateY(.32cqw)"}, {opacity: 1, transform: "none"}], {
        delay: 415 + number * 115, duration: 380, easing: ease, fill: "backwards"
      });
    }
  }

  async function move(frame, next) {
    closing = true;
    const currentLayer = layer;
    const currentCard = card;
    const closes = next === 0 || next === dismissedStep;
    if (!reduced.matches) {
      const exit = currentCard.animate([{transform: "none", opacity: 1}, anchorFrame(features[step - 1])], {
        duration: 330, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards"
      });
      if (closes) backdrop.animate([dimmed, clear], {duration: 330, easing: ease, fill: "forwards"});
      await exit.finished.catch(() => {});
    }
    if (layer !== currentLayer || activeOverview() !== frame) return;
    currentCard.remove();
    step = next;
    if (closes) removeLayer();
    else {
      closing = false;
      show(frame, step);
    }
  }

  window.sonaFeatureExplanationDirection = direction => {
    const frame = activeOverview();
    if (!frame) {
      if (overview) reset();
      return direction;
    }
    if (overview !== frame) {
      reset();
      overview = frame;
    }
    if (closing || card?.getAnimations({subtree: true}).some(animation => animation.playState === "running")) return 0;
    const next = step + direction;
    if (next < 0 || next > dismissedStep) return direction;
    if (card) void move(frame, next);
    else {
      step = next;
      show(frame, step);
    }
    return 0;
  };

  new MutationObserver(() => {
    if (overview && overview !== activeOverview()) reset();
  }).observe(detail, {subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden"]});
  reduced.addEventListener("change", () => {
    if (reduced.matches) layer?.getAnimations({subtree: true}).forEach(animation => animation.finish());
  });
})();
