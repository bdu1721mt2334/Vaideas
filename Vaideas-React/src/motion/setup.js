import { createScroll } from "./scroll";
import { work } from "../data/projects";
import { lifecycle } from "./lifecycle";
import { mountStory } from "./story";
import { mountCinema } from "./cinema";
import { mountTour } from "./tour";
import { mountRecognition } from "./recognition";

export function mountMotion({ openProject, renderGrid }) {
  const life = lifecycle();
  const { listen, requestFrame, cancelFrame, watch, onDispose } = life;
  const $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)];
  const header = $("header"),
    hero = $(".hero"),
    screenDialog = $("#screen"),
    video = $("video"),
    music = $("#score"),
    project = $("#project");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)"),
    fine = matchMedia("(pointer:fine)");
  const services = [
    ["Film production", "Stories in", "Motion"],
    ["Live experiences", "Live on", "Stage"],
    ["Brand campaigns", "Brands in", "Focus"],
  ];
  const shots = all(".shots > *");
  let scene = 0,
    moving = false;
  async function changeScene(dir) {
    if (moving || hero.inert) return;
    moving = true;
    const past = shots[scene];
    scene = (scene + dir + shots.length) % shots.length;
    const next = shots[scene];
    $(".jacket img").src = next.src || shots[0].src;
    const [service, first, second] = services[scene];
    $(".serviceLine span").textContent = service;
    $("h1 span:first-child b").textContent = first;
    $("h1 strong").textContent = second;
    if (!reduced.matches)
      all("h1 b").forEach((line, i) =>
        line.animate(
          [{ transform: "translateY(103%)" }, { transform: "translateY(0)" }],
          {
            duration: 780,
            delay: i * 80,
            fill: "backwards",
            easing: "cubic-bezier(.19,.78,.15,1)",
          },
        ),
      );

    $(".count").textContent = "0" + (scene + 1);
    $(".rail div").style.transform = "translateX(" + scene * 100 + "%)";
    // Swap the background and brand layer in the same frame as the heading.
    // Only the incoming scene animates, so no old image can show through.
    past.classList.remove("current");
    next.classList.add("current");
    if (!reduced.matches) {
      const opts = { duration: 700, easing: "cubic-bezier(.22,.72,.19,1)" };
      const incoming = next.animate(
        [
          { opacity: 0.25, transform: `translateX(${dir * 3}%) scale(1.1)` },
          { opacity: 1, transform: "none" },
        ],
        opts,
      );
      if (next.classList.contains("brandScene")) {
        $(".brandOrbit").animate(
          [{ opacity: 0 }, { opacity: 1 }],
          { ...opts, duration: 480, delay: 100, fill: "backwards" },
        );
      }
      await Promise.allSettled([incoming.finished]);
    }
    moving = false;
  }
  $(".sceneNav .prev").onclick = () => changeScene(-1);
  $(".sceneNav .next").onclick = () => changeScene(1);
  let touch;
  listen(
    hero,
    "touchstart",
    (e) => {
      touch = e.touches[0];
    },
    { passive: true },
  );
  listen(
    hero,
    "touchend",
    (e) => {
      if (!touch) return;
      let x = e.changedTouches[0].clientX - touch.clientX,
        y = e.changedTouches[0].clientY - touch.clientY;
      if (Math.abs(x) > 55 && Math.abs(x) > 1.6 * Math.abs(y))
        changeScene(x < 0 ? 1 : -1);
      touch = null;
    },
    { passive: true },
  );
  listen(window, "keydown", (e) => {
    if ($("dialog[open]") || scrollY > hero.clientHeight * 0.6) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft")
      changeScene(e.key === "ArrowRight" ? 1 : -1);
  });
  const lens = $(".lens");
  listen(hero, "pointermove", (e) => {
    if ((!fine.matches && e.pointerType !== "touch") || reduced.matches) return;
    lens.style.setProperty(
      "--rx",
      (e.clientY / innerHeight - 0.5) * -1.4 + "deg",
    );
    lens.style.setProperty(
      "--ry",
      (e.clientX / innerWidth - 0.5) * 1.55 + "deg",
    );
  });
  listen(hero, "pointerleave", () => {
    lens.style.removeProperty("--rx");
    lens.style.removeProperty("--ry");
  });
  const dust = $("#dust"),
    c = dust.getContext("2d");
  let w,
    h,
    loop = 0,
    last = 0;
  function resize() {
    if (w === hero.clientWidth && h === hero.clientHeight) return;
    w = dust.width = hero.clientWidth;
    h = dust.height = hero.clientHeight;
  }
  resize();
  life.resized(resize).observe(hero);
  const sparks = Array.from({ length: 125 }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: 0.3 + Math.random(),
    v: Math.random(),
    a: Math.random() * 6.28,
  }));
  function paint(time) {
    loop = requestFrame(paint);
    if (time - last < 31) return;
    last = time;
    c.clearRect(0, 0, w, h);
    c.fillStyle = ["#ffbda8", "#ffd5c9", "#ffe0a2"][scene];
    for (const p of sparks) {
      const t = time * 0.00004 * (0.55 + p.v);
      const f = (p.y + t) % 1;
      const x =
        (0.95 - 0.6 * p.x - 0.2 * f) * w + Math.sin(f * 5 + p.a) * 18 * p.z;
      const y = h * (0.8 - f * 0.75) + Math.cos(f * 6 + p.a) * 15 * p.z;
      c.globalAlpha =
        (0.2 + 0.32 * p.v) *
        Math.sin(f * Math.PI) ** 2 *
        (0.7 + 0.3 * Math.sin(p.a + time * 0.002));
      c.beginPath();
      c.arc(x, y, p.z * (0.6 + p.v * 0.9), 0, Math.PI * 2);
      c.fill();
    }
  }
  let visible = true;
  function animate() {
    cancelFrame(loop);
    if (
      visible &&
      !hero.inert &&
      !document.hidden &&
      !reduced.matches &&
      !$("dialog[open]")
    )
      loop = requestFrame(paint);
  }
  watch((entries) => {
    visible = entries[0].isIntersecting;
    $(".shots").style.animationPlayState = visible ? "running" : "paused";
    animate();
  }).observe(hero);
  listen(reduced, "change", animate);
  let sound = false;
  music.volume = 0.4;
  function syncSound() {
    if (sound && !document.hidden && !screenDialog.open) {
      music.play().catch(() => {
        if (!music.paused || screenDialog.open || document.hidden) return;
        sound = false;
        syncSound();
      });
    } else music.pause();
    $("#sound span:last-child").textContent = sound ? "Sound on" : "Sound off";
    $("#sound").setAttribute("aria-pressed", sound);
  }
  listen(document, "visibilitychange", () => {
    animate();
    syncSound();
  });
  $("#sound").onclick = () => {
    sound = !sound;
    syncSound();
  };
  $("#show").onclick = () => {
    screenDialog.showModal();
    animate();
    syncSound();
    video.currentTime = 0;
    video.play().catch(() => {});
  };
  screenDialog.onclose = () => {
    video.pause();
    syncSound();
    animate();
  };

  listen(project, "close", animate);
  listen(project, "beforetoggle", (event) => {
    if (event.newState === "open") cancelFrame(loop);
  });
  listen($("#screen .close"), "click", () => screenDialog.close());
  onDispose(() => {
    video.pause();
    music.pause();
  });
  const observer = watch(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        if (!reduced.matches)
          entry.target.animate(
            [
              {
                transform: "perspective(950px) translateY(56px) rotateX(8deg)",
                opacity: 0,
              },
              { opacity: 1, transform: "none" },
            ],
            { duration: 860, easing: "cubic-bezier(.2,.7,.1,1)" },
          );
      }),
    { threshold: 0.08 },
  );
  all(".section h2,.intro p,details,form").forEach((el) =>
    observer.observe(el),
  );

  const context = {
    scroll: createScroll(life, reduced),
    ...life,
    $,
    all,
    header,
    hero,
    work,
    screenDialog,
    project,
    reduced,
    fine,
    animate,
    showProject: openProject,
    renderGrid,
  };
  const story = mountStory(context);
  mountCinema({ ...context, ...story });
  mountTour({ ...context, ...story });
  mountRecognition(context);
  return life.dispose;
}
