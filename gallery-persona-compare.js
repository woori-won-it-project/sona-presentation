(() => {
  const detail = document.querySelector("#detail");
  const motion = window.sonaMotionPreference ?? matchMedia("(prefers-reduced-motion: reduce)");
  const profiles = [
    {name: "석주연", avatar: "seokjuyeon", age: "27세", literacy: "높음", highlight: "#dceaf4", gender: "여자",
      job: "무직", reading: "숫자·조건·예외까지 꼼꼼히 메모"},
    {name: "김진수", avatar: "kimjinsu", age: "25세", literacy: "낮음", highlight: "#eee3d4", gender: "남자",
      job: "일반 비서", reading: "큰 줄기 및 가지만, 숫자는 거의 안 적음"}
  ];
  let active = null;
  let overlay = null;
  let previousFocus = null;
  let closing = false;

  function profileMarkup(profile, x) {
    return `<g transform="translate(${x} 0)">
      <image href="assets/slides/persona-avatar-${profile.avatar}.svg" x="0" y="233" width="168" height="161"/>
      <text x="194" y="333" font-size="66" font-weight="650">${profile.name}</text>
      <rect y="430" width="752" height="151" rx="22" fill="#f2eee7"/>
      <g fill="#526f85" font-size="34">
        <text x="42" y="480">나이</text>
        <text x="258" y="480">금융 이해도</text>
        <text x="526" y="480">가구 형태</text>
      </g>
      <rect x="248" y="496" width="136" height="61" rx="30" fill="${profile.highlight}"/>
      <g font-size="44" font-weight="650">
        <text x="42" y="542">${profile.age}</text>
        <text x="316" y="542" text-anchor="middle">${profile.literacy}</text>
        <text x="526" y="542">1인 가구</text>
      </g>
      <g font-size="37">
        <g font-weight="620">
          <text y="659">성별</text><text y="735">학력</text><text y="811">직업</text><text y="887">읽기 방식</text>
        </g>
        <g fill="#526f85">
          <text x="202" y="659">${profile.gender}</text>
          <text x="202" y="735">4년제 대학교</text>
          <text x="202" y="811">${profile.job}</text>
          <text y="950">${profile.reading}</text>
        </g>
      </g>
    </g>`;
  }

  function remove() {
    overlay.remove();
    overlay = null;
    closing = false;
    previousFocus?.focus?.({preventScroll: true});
    previousFocus = null;
  }

  function close() {
    if (!overlay || closing) return;
    if (motion.matches) {
      remove();
      return;
    }
    closing = true;
    const current = overlay;
    const opacity = getComputedStyle(current).opacity;
    current.animate([{opacity}, {opacity: 0}], {
      duration: 180, easing: "cubic-bezier(.2,.65,.25,1)", fill: "forwards"
    }).finished.then(() => {
      if (overlay === current) remove();
    }, () => {});
  }

  function sync() {
    const page = detail.hidden ? null : detail.querySelector('.pdf-page[data-pdf-page="42"].current');
    if (page === active) return;
    close();
    active = page;
  }

  function open() {
    if (overlay) remove();
    previousFocus = document.activeElement;
    overlay = document.createElement("div");
    overlay.className = "persona-compare-screen";
    overlay.innerHTML = `<section class="persona-compare-panel" role="dialog" aria-modal="true" aria-labelledby="persona-compare-title">
      <button type="button" class="persona-compare-close" aria-label="비교 닫기">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 6 12 12m0-12L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      <svg viewBox="0 0 1920 1080" font-family="P, sans-serif" fill="#29465d">
        <text id="persona-compare-title" x="960" y="174" text-anchor="middle" font-size="62" font-weight="650">페르소나 상세 정보 비교</text>
        <path d="M960 230v741" stroke="#b7c6d2" stroke-opacity=".65" stroke-width="2"/>
        ${profileMarkup(profiles[0], 112)}
        ${profileMarkup(profiles[1], 1056)}
      </svg>
    </section>`;
    const button = overlay.querySelector("button");
    button.addEventListener("click", close);
    document.body.append(overlay);
    button.focus({preventScroll: true});
  }

  window.sonaPersonaCompareStep = direction => {
    sync();
    if (!active) return false;
    if (overlay && !closing) {
      if (direction > 0) return false;
      close();
      return true;
    }
    if (direction < 0) return false;
    open();
    return true;
  };

  window.sonaPersonaCompareKey = event => {
    sync();
    if (!active || event.altKey || event.ctrlKey || event.metaKey || event.target?.isContentEditable ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName)) return false;
    const back = ["Escape", "ArrowLeft", "ArrowUp", "PageUp"].includes(event.key);
    const forward = ["ArrowRight", "ArrowDown", "PageDown"].includes(event.key);
    if (overlay && !closing) {
      if (event.key === "Tab") {
        event.preventDefault();
        overlay.querySelector("button").focus({preventScroll: true});
        return true;
      }
      if ((forward && !event.repeat) || (!back && !forward)) return false;
      if (back && !event.repeat) close();
    } else {
      if (event.key !== "ArrowRight") return false;
      if (!event.repeat) open();
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    return true;
  };

  document.addEventListener("keydown", window.sonaPersonaCompareKey, true);
  new MutationObserver(sync).observe(detail, {
    subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden"]
  });
  sync();
})();
