export function mountCinema({
  $,
  all,
  stage,
  work,
  clamp,
  smooth,
  reduced,
  showProject,
  listen,
  requestFrame,
  cancelFrame,
  watch,
  onDispose,
}) {
  // Vaideas' own flame is the centre of the opening push-in.

  const intro = $("#ignite"),
    root = document.documentElement;
  const fire = $("#ignite canvas"),
    g = fire.getContext("2d");
  const sparks = Array.from({ length: 52 }, () => [
    Math.random(),
    Math.random(),
    Math.random() * 2 - 1,
    Math.random() * 10,
  ]);
  let start,
    frame,
    done = false;
  function flame(ms) {
    if (!start) start = ms;
    const t = (ms - start) / 1000;
    if (t > 2.46) {
      finish();
      return;
    }
    const heat = smooth(t, 0.14, 0.52);
    g.clearRect(0, 0, 480, 560);
    g.globalCompositeOperation = "lighter";
    const corona = g.createRadialGradient(240, 418, 2, 240, 418, 234);
    corona.addColorStop(0, "#ff8a2099");
    corona.addColorStop(0.32, "#ff530839");
    corona.addColorStop(1, "#ff511000");
    g.fillStyle = corona;
    g.globalAlpha = heat;
    g.fillRect(0, 0, 480, 560);
    for (let i = 0; i < 8; i++) {
      const u = t * 6 + i * 4,
        x = 240 + Math.sin(i * 5) * 23,
        y = 427 + Math.cos(i) * 10;
      const h =
        (98 + 50 * Math.sin(1.7 * u) + 30 * Math.cos(2.15 * u) + i * 7) *
        (heat + 0.4 * smooth(t, 1.34, 1.84));
      const tip = x + 28 * Math.sin(u) - 19 * Math.cos(2 * u);
      const fill = g.createLinearGradient(x, y, x, y - h);
      fill.addColorStop(0, "#ffce64");
      fill.addColorStop(0.4, "#ff721b");
      fill.addColorStop(1, "#e9250100");
      g.fillStyle = fill;
      g.globalAlpha = heat * (i < 3 ? 0.52 : 0.29);
      g.beginPath();
      g.moveTo(x - 22, y);
      g.bezierCurveTo(x - 47, y - h * 0.41, tip + 28, y - h * 0.58, tip, y - h);
      g.bezierCurveTo(tip + 55, y - h * 0.6, x + 19, y - h * 0.21, x + 19, y);
      g.fill();
    }
    for (const [q, r, v, a] of sparks) {
      const u = (q + t * (0.6 + r * 0.66)) % 1;
      g.fillStyle = r > 0.5 ? "#ff9c40" : "#ff5510";
      g.globalAlpha = heat * Math.sin(u * Math.PI) * 0.95;
      g.beginPath();
      g.ellipse(
        240 + v * (30 + u * 130) + Math.cos(7 * u + a) * 16,
        420 - u * (160 + r * 240),
        1 + 2 * q,
        1 + r * 5,
        v * 0.32,
        0,
        Math.PI * 2,
      );
      g.fill();
    }
    frame = requestFrame(flame);
  }
  function finish() {
    if (done) return;
    done = true;
    cancelFrame(frame);
    root.classList.remove("entering");
    intro.style.display = "none";
    if (!reduced.matches && scrollY < 40) {
      all("h1 b").forEach((b, i) =>
        b.animate(
          [
            { transform: "translateY(108%) rotate(3deg)" },
            { transform: "none" },
          ],
          {
            duration: 780,
            delay: i * 78,
            easing: "cubic-bezier(.21,.8,.18,1)",
          },
        ),
      );
    }
  }
  if (root.classList.contains("entering")) {
    intro.onclick = finish;
    listen(window, "keydown", finish, { once: true });
    listen(window, "wheel", finish, { once: true, passive: true });
    listen(window, "touchmove", finish, { once: true, passive: true });
    listen(
      window,
      "scroll",
      () => {
        if (scrollY > 4) finish();
      },
      { once: true },
    );
    frame = requestFrame(flame);
    const timer = setTimeout(finish, 2900);
    onDispose(() => clearTimeout(timer));
  } else intro.style.display = "none";

  const countIn = watch(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      countIn.disconnect();
      if (reduced.matches) return;
      const nums = all(".stats b"),
        start = performance.now();
      function tick(now) {
        const n = clamp((now - start) / 1300);
        nums.forEach(
          (el) =>
            (el.textContent = Math.round(
              Number(el.dataset.number) * (1 - (1 - n) ** 3),
            )),
        );
        if (n < 1) requestFrame(tick);
      }
      requestFrame(tick);
    },
    { threshold: 0.25 },
  );
  countIn.observe($(".stats"));
  all(".wins button").forEach(
    (b) =>
      (b.onclick = () =>
        showProject(work.find((w) => w[2] === Number(b.dataset.src)))),
  );
  const sleeve = $(".musicSleeve"),
    songs = all("[data-song]");
  const selectSong = (b, first = false) => {
    const item = work.find((w) => w[2] === Number(b.dataset.song));
    songs.forEach((el) => el.setAttribute("aria-pressed", el === b));
    sleeve.href = "https://www.youtube.com/watch?v=" + item[5];
    sleeve.setAttribute("aria-label", "Watch " + item[0] + " on YouTube");
    const src = item[2] + ".webp";
    sleeve.style.setProperty("--sleeve", "url(" + src + ")");
    sleeve.firstChild.src = src;
    if (!first && !reduced.matches) {
      sleeve.animate(
        [
          { transform: "rotateY(62deg) translateZ(12px)", opacity: 0.45 },
          { transform: "rotateY(0)", opacity: 1 },
        ],
        { duration: 560, easing: "cubic-bezier(.2,.7,.1,1)" },
      );
      $(".vinyl").animate([{ translate: "-30% 0" }, { translate: "0 0" }], {
        duration: 740,
        easing: "ease-out",
      });
    }
  };
  songs.forEach((b) => (b.onclick = () => selectSong(b)));
  selectSong(songs[0], true);
  watch(
    ([e]) =>
      ($(".vinyl").style.animationPlayState = e.isIntersecting
        ? "running"
        : "paused"),
  ).observe($(".turntable"));
}
