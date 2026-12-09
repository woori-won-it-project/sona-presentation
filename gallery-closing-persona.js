(() => {
  const detail = document.querySelector("#detail");
  const motion = window.sonaMotionPreference ?? matchMedia("(prefers-reduced-motion: reduce)");
  const namespace = "http://www.w3.org/2000/svg";
  const assetPath = "assets/slides/closing-persona/";
  const center = 960;
  const eyeLine = 400;
  const sceneDuration = 4000;
  const fadeDuration = 600;
  const slogan = "고객에게 전달되기 전, 먼저 읽는 SONA";
  const groupPhoto = {file: "group.png", width: 824, height: 618};
  const finalPanelWidth = 976;
  // Align the eye midpoint and scale per cutout. Reading and writing keep their downward gaze.
  const scenes = [
    {file: "photo.png", caption: "한 사람의 생활에서", size: [1086, 1448], eyes: [591, 348], scale: .445},
    {file: "hybrid.png", caption: "단서를 모으면", size: [1122, 1402], eyes: [583, 361], scale: .473},
    {file: "clay.png", caption: "가상 고객 한 명이 됩니다", size: [1122, 1402], eyes: [590, 386], scale: .459},
    {file: "reading.png", caption: "설명서를 읽고", size: [1122, 1402], eyes: [598, 435], scale: .458, gazeDrop: 12},
    {file: "writing.png", caption: "자기 말로 적고", size: [512, 682], eyes: [270, 249], scale: .925, gazeDrop: 23},
    {file: "answering.png", caption: "메모로 답합니다", size: [1122, 1402], eyes: [589, 375], scale: .462}
  ];
  const imagesReady = Promise.allSettled([...scenes, groupPhoto].map(({file}) => {
    const image = new Image();
    image.src = assetPath + file;
    return image.decode().then(() => image);
  }));
  let active = null;

  function node(tag, attributes, parent) {
    const element = document.createElementNS(namespace, tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    parent.append(element);
    return element;
  }

  function caption(parent, text) {
    const element = node("text", {x: center, y: 947, "text-anchor": "middle",
      fill: "#29465d", "font-family": "P, sans-serif", "font-size": 62, "font-weight": 650}, parent);
    element.textContent = text;
    return element;
  }

  function start(page) {
    const surface = page.querySelector(".closing-persona-content");
    const background = page.querySelector("#closing-persona-background");
    const run = {page, timer: 0, animations: []};
    active = run;
    background.style.removeProperty("x");
    background.style.removeProperty("width");
    surface.replaceChildren();
    const layers = scenes.map(({file, caption: text, size: [width, height], eyes: [x, y], scale, gazeDrop = 0}, index) => {
      const layer = node("g", {opacity: index === 0 ? 1 : 0, "clip-path": "url(#closing-persona-crop)"}, surface);
      node("image", {href: assetPath + file, x: center - x * scale, y: eyeLine + gazeDrop - y * scale,
        width: width * scale, height: height * scale}, layer);
      const label = caption(surface, text);
      label.setAttribute("opacity", index === 0 ? 1 : 0);
      return {layer, label};
    });
    const group = node("g", {opacity: 0}, surface);
    node("image", {href: assetPath + groupPhoto.file, x: center - groupPhoto.width / 2,
      y: background.y.baseVal.value + (background.height.baseVal.value - groupPhoto.height) / 2,
      width: groupPhoto.width, height: groupPhoto.height}, group);
    const end = caption(surface, slogan);
    end.setAttribute("opacity", 0);
    const description = surface.ownerSVGElement.querySelector("title");
    description.textContent = scenes[0].caption;

    function animate(element, frames) {
      if (!motion.matches) {
        run.animations.push(element.animate(frames, {
          duration: fadeDuration, easing: "ease-in-out"
        }));
      }
    }

    function fade(element, from, to, separateText = false) {
      element.setAttribute("opacity", to);
      const frames = [{opacity: from}, {opacity: to}];
      if (separateText) frames.splice(1, 0, {opacity: 0, offset: .5});
      animate(element, frames);
    }

    function advance(index) {
      if (active !== run) return;
      run.animations = [];
      if (index === layers.length) {
        const initialPanel = {x: `${background.x.baseVal.value}px`, width: `${background.width.baseVal.value}px`};
        const finalPanel = {x: `${center - finalPanelWidth / 2}px`, width: `${finalPanelWidth}px`};
        background.style.setProperty("x", finalPanel.x);
        background.style.width = finalPanel.width;
        animate(background, [initialPanel, finalPanel]);
        fade(layers[index - 1].layer, 1, 0);
        fade(group, 0, 1);
        fade(layers[index - 1].label, 1, 0, true);
        fade(end, 0, 1, true);
        description.textContent = slogan;
        return;
      }
      fade(layers[index - 1].layer, 1, 0);
      fade(layers[index].layer, 0, 1);
      fade(layers[index - 1].label, 1, 0, true);
      fade(layers[index].label, 0, 1, true);
      description.textContent = scenes[index].caption;
      run.timer = setTimeout(advance, sceneDuration, index + 1);
    }

    imagesReady.then(() => {
      if (active === run) run.timer = setTimeout(advance, sceneDuration, 1);
    });
  }

  function sync() {
    const page = detail.hidden ? null : detail.querySelector(".pdf-closing-page.current");
    if (page === (active?.page ?? null)) return;
    if (active) {
      clearTimeout(active.timer);
      active.animations.forEach(animation => animation.cancel());
      active = null;
    }
    if (page) start(page);
  }

  new MutationObserver(sync).observe(detail, {
    subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden"]
  });
  sync();
})();
