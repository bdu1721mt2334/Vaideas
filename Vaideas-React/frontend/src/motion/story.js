import { createFilm } from "./film";
export function mountStory({
  scroll,
  $,
  all,
  header,
  hero,
  work,
  reduced,
  fine,
  animate,
  showProject,
  listen,
  requestFrame,
  resized,
  onDispose,
  signal,
}) {
  // The cover, album and chapter stack share one native-scroll timeline.
  const opening = $("#opening"),
    stage = $(".stage"),
    collection = $(".collection"),
    record = $(".disc"),
    articles = all(".chapters article"),
    chapterNav = $(".chapterControls");
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  function smooth(x, a, b) {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  }
  // finish.css reserves 5.45 stable viewport units for the opening.
  // Using the changing visual height here would rewind the animation on scroll.
  const storyUnit = () => opening.offsetHeight / 5.45;
  const stops = [0.94, 1.73, 2.49, 3.3];
  const turns = [1.07, 1.86, 2.62];
  const ticks = all(".ticks button"),
    sleeves = all(".sleeve");
  ticks.forEach((tick, i) => (tick.onclick = () => jumpChapter(i)));
  all("[data-case]").forEach(
    (b) => (b.onclick = () => showProject(work[+b.dataset.case])),
  );
  $("#firstStory").onclick = () => jumpChapter(1);
  function jumpChapter(n) {
    scroll.travel(opening.offsetTop + stops[n] * storyUnit());
  }
  const progress = $("#progress"),
    artArea = $(".case-area"),
    team = $(".team"),
    portraits = all(".team figure");
  let layout,
    scheduled = 0,
    cur = -1;
  function measure() {
    const height = stage.offsetHeight,
      width = stage.clientWidth;
    layout = {
      height,
      timelineHeight: storyUnit(),
      width,
      size: artArea.offsetWidth,
      cx: artArea.offsetLeft,
      cy: artArea.offsetTop,
    };
    schedule();
  }
  function schedule() {
    if (!scheduled) scheduled = requestFrame(drawStory);
  }
  const film = createFilm({
    stage,
    hero,
    listen,
    onDispose,
    requestFrame,
    signal,
    reduced,
    smooth,
  });
  // Only damp direct browser input. Wheel and link motion is already eased by Lenis.
  let position,
    lastTime = 0;
  function drawStory(now) {
    scheduled = 0;
    const y = Math.max(0, scroll.position);
    header.classList.toggle("pin", y > 60);
    progress.style.transform =
      "scaleX(" +
      clamp(
        y / Math.max(1, document.documentElement.scrollHeight - innerHeight),
      ) +
      ")";
    if (reduced.matches) {
      film.set(1);
      position = undefined;
      stage.style.cssText = "";
      stage.inert = false;
      hero.style.cssText = "";
      hero.inert = false;
      hero.hidden = false;
      $(".lens").style.translate = "none";
      $(".lens").style.scale = "";
      $(".copy").style.cssText = "";
      $(".heroBar").style.opacity = 1;
      portraits.forEach((p) => (p.style.transform = ""));
      return;
    }
    const { width, height, timelineHeight, size, cx, cy } = layout;
    const tr = team.getBoundingClientRect();
    if (tr.top < innerHeight + 150 && tr.bottom > -150) {
      const f =
        clamp((innerHeight - tr.top) / (innerHeight + tr.height)) * 2 - 1;
      portraits.forEach((el, i) => {
        el.style.transform =
          "translate3d(0," +
          (i % 2 === 1 ? 1 : -1) * f * Math.min(83, width * 0.05) +
          "px,0)";
      });
    }
    // Once the opening has faded, avoid updating all four sleeves on each gallery frame.
    if (y > 4.6 * timelineHeight && position >= 4.6) return;
    const target = clamp(y / timelineHeight, 0, 5.45);
    const dt = clamp(now - lastTime, 1, 52);
    lastTime = now;
    if (
      scroll.smooth ||
      position == null ||
      target > 3.45 ||
      Math.abs(target - position) > 1.5
    )
      position = target;
    position += (target - position) * (1 - Math.exp(-dt / 52));
    if (Math.abs(target - position) > 0.00015) schedule();
    else position = target;
    const t = position;
    film.set(t);
    const join = clamp(t - 3.45),
      pull = smooth(join, 0, 0.365);
    stage.style.opacity = 1 - smooth(join, 0.37, 0.56);
    stage.inert = join > 0.33;
    stage.style.visibility = join > 0.57 ? "hidden" : "visible";
    if (t < 4.6) {
      const post = Math.min((height * 0.68 * 567) / 763, width * 0.69);
      const W = size + (post - size) * pull,
        H = size + ((post * 763) / 567 - size) * pull;
      artArea.style.transform =
        "translate(-50%,-50%) translate(" +
        (width * 0.5 - cx) * pull +
        "px," +
        (height * 0.5 - cy) * pull +
        "px)";
      Object.assign(sleeves[3].style, {
        width: W + "px",
        height: H + "px",
        left: (size - W) / 2 + "px",
        top: (size - H) / 2 + "px",
      });
      sleeves[3].querySelector("strong").style.opacity = 1 - pull;
      if (join > 0) $(".set").style.rotate = "y 0deg";
    }
    const fold = smooth(t, 0, 0.82),
      open = smooth(t, 0.53, 0.94);
    if (hero.inert !== t > 0.32) {
      hero.inert = t > 0.32;
      animate();
    }
    if (hero.hidden !== t >= 0.85) hero.hidden = t >= 0.85;
    if (!hero.hidden) {
      const side = size * 0.5;
      const margins = [
        cy - side,
        width - cx - side,
        height - cy - side,
        cx - side,
      ];
      hero.style.clipPath =
        t > 0
          ? "inset(" +
            margins.map((v) => (v * fold).toFixed(1) + "px").join(" ") +
            " round " +
            fold * 5 +
            "px)"
          : "none";
      hero.style.opacity = 1 - smooth(t, 0.48, 0.81);
      $(".copy").style.transform =
        "translateY(" + -smooth(t, 0, 0.44) * 68 + "px)";
      $(".copy").style.opacity = 1 - smooth(t, 0, 0.36);
      $(".heroBar").style.opacity = 1 - smooth(t, 0, 0.21);
      const scale = 1 - (1 - size / height) * smooth(t, 0.22, 0.82);
      $(".lens").style.scale = scale;
      $(".lens").style.translate =
        (cx - width * 0.5) * fold + "px " + (cy - height * 0.5) * fold + "px";
    }
    if (collection.inert !== t < 0.5) collection.inert = t < 0.5;
    if (y < timelineHeight * 4.65 || cur === -1) {
      const change = turns.map((start) => smooth(t, start, start + 0.53));
      const index = change.filter((p) => p > 0.5).length;
      const time = change.reduce((a, b) => a + b, 0);
      const pulse = Math.sin(time * Math.PI) ** 2;
      if (cur !== index) {
        cur = index;
        articles.forEach((a, i) => {
          a.inert = i !== cur;
          ticks[i].setAttribute("aria-pressed", i === cur);
        });
        collection.style.setProperty(
          "--accent",
          ["222,29,48", "74,142,144", "95,137,55", "218,47,29"][index],
        );
      }
      articles.forEach((a, i) => {
        const d = i - time;
        a.style.opacity =
          open *
          (1 - smooth(join, 0, 0.28)) *
          (1 - smooth(Math.abs(d), 0.08, 0.535));
        a.style.transform =
          "translate3d(0," + ((1 - open) * 50 + clamp(d, -1, 1) * 53) + "px,0)";
      });
      chapterNav.style.opacity = open * (1 - pull);
      const show = smooth(t, 0.34, 0.72);
      sleeves.forEach((el, i) => {
        const away = change[i] || 0;
        const depth = Math.max(0, i - time);
        const x = depth * size * 0.018 - away * size * 0.09;
        const tilt = show * (-3 + depth * 3.6) * (1 - pull) - away * 16;
        const lift = -depth * size * 0.044 + away * height * 0.67;
        el.style.transform =
          "translate3d(" +
          x +
          "px," +
          lift +
          "px," +
          (-depth * size * 0.05 + away * 80) +
          "px) rotateY(" +
          (6 * show * (1 - pull) - 16 * away) +
          "deg) rotateZ(" +
          tilt +
          "deg) rotateX(" +
          (away * 13 + 2 * show * (1 - pull)) +
          "deg)";
        el.style.opacity = (1 - smooth(away, 0.56, 0.97)) * show;
        el.style.visibility = away === 1 ? "hidden" : "visible";
      });
      record.style.opacity = show * (1 - pull);
      record.style.transform =
        "translate3d(" +
        open * (0.49 - 0.32 * pulse) * (1 - pull) * size +
        "px,0," +
        -size * 0.24 +
        "px) rotateY(-9deg) rotateZ(" +
        (open * 320 + time * 250 + t * 20) +
        "deg)";
    }
  }
  scroll.subscribe(schedule);
  listen(window, "resize", measure);
  resized(measure).observe(stage);
  resized(schedule).observe(document.body);
  listen(reduced, "change", measure);
  measure();
  portraits.forEach((el) => {
    listen(el, "pointerenter", (e) => {
      if (reduced.matches || (!fine.matches && e.pointerType !== "touch")) return;
      const box = el.getBoundingClientRect();
      const velocity = clamp(
        (e.clientX - box.left) / box.width - 0.5,
        -0.5,
        0.5,
      );
      el.animate(
        [
          { rotate: "0deg" },
          { rotate: velocity * 6 + "deg", offset: 0.27 },
          { rotate: -velocity * 2 + "deg", offset: 0.65 },
          { rotate: "0deg" },
        ],
        { duration: 770, easing: "ease-out" },
      );
    });
  });
  // The lantern follows the pointer with frame-rate-independent easing.
  const lamp = $(".light"),
    target = { x: 0, y: 0 },
    pos = { x: 0, y: 0 };
  let lightFrame,
    lastLight = 0;
  function illuminate(now) {
    const gain = 1 - Math.exp(-Math.min(50, now - lastLight) / 135);
    lastLight = now;
    pos.x += (target.x - pos.x) * gain;
    pos.y += (target.y - pos.y) * gain;
    lamp.style.setProperty("--lx", pos.x + "px");
    lamp.style.setProperty("--ly", pos.y + "px");
    lightFrame = 0;
    if (Math.hypot(pos.x - target.x, pos.y - target.y) > 0.55)
      lightFrame = requestFrame(illuminate);
  }
  listen(hero, "pointermove", (e) => {
    if (reduced.matches || hero.inert || (!fine.matches && e.pointerType !== "touch")) return;
    target.x = e.clientX;
    target.y = e.clientY;
    if (!hero.classList.contains("lit")) Object.assign(pos, target);
    hero.classList.add("lit");
    if (!lightFrame) lightFrame = requestFrame(illuminate);
  });
  listen(hero, "pointerleave", () => hero.classList.remove("lit"));
  listen(collection, "pointermove", (e) => {
    if ((!fine.matches && e.pointerType !== "touch") || reduced.matches) return;
    $(".set").style.rotate = "y " + (e.clientX / innerWidth - 0.5) * 12 + "deg";
  });
  listen(collection, "pointerleave", () => ($(".set").style.rotate = "y 0deg"));

  return { clamp, smooth, stage, storyUnit };
}
