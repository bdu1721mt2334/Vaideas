const lite = document.documentElement.classList.contains("lite");
// A single strip of film, from the bottom of the opening shot to the chapter stack.
const frames = [
  452, 497, 275, 180, 211, 490, 263, 563, 516, 530, 150, 596, 199, 104, 549,
  577,
];
export function createFilm({
  stage,
  hero,
  listen,
  onDispose,
  requestFrame,
  signal,
  reduced,
  smooth,
}) {
  const gate = stage.querySelector(".filmGate"),
    canvas = gate.querySelector("canvas"),
    backup = gate.querySelector(".filmBackup");
  let progress = 0,
    model,
    pending = false,
    active = true,
    queued = false,
    last = 0,
    clock = 0,
    dirty = true;
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0;
  const ready = () =>
    active &&
    !document.hidden &&
    !document.querySelector("dialog[open]") &&
    progress < 0.94 &&
    !reduced.matches;
  function schedule() {
    if (!queued && ready()) {
      queued = true;
      requestFrame(draw);
    }
  }
  function stopWebgl() {
    model?.dispose();
    model = null;
    canvas.hidden = true;
    backup.hidden = false;
    schedule();
  }
  async function init() {
    if (pending || reduced.matches) return;
    pending = true;
    if (lite) return stopWebgl();
    try {
      const { makeStrip } = await import("./strip.js");
      if (signal.aborted) return;
      model = makeStrip(canvas, frames);
      schedule();
    } catch {
      stopWebgl();
    }
  }
  function draw(now) {
    queued = false;
    if (!ready()) return;
    const delta = now - last;
    if (!dirty && delta < 31) {
      schedule();
      return;
    }
    if (document.documentElement.classList.contains("entering")) {
      schedule();
      return;
    }
    const dt = Math.min(delta, 55);
    clock += dt / 1000;
    last = now;
    dirty = false;
    x += (tx - x) * (1 - Math.exp(-dt / 240));
    y += (ty - y) * (1 - Math.exp(-dt / 240));
    const t = progress,
      reveal = smooth(t, 0, 0.4),
      exit = smooth(t, 0.5, 0.94);
    const alpha = (1 - exit) * (0.77 + 0.23 * reveal);
    gate.style.opacity = lite ? 0.88 * (1 - smooth(t, 0.04, 0.43)) : alpha;
    gate.style.setProperty("--clear", 36 * (1 - reveal) + "%");
    gate.style.setProperty("--opaque", 56 * (1 - reveal) + "%");
    if (model) model.render({ t, reveal, exit, x, y, clock });
    else if (!lite && !backup.hidden)
      backup.style.transform =
        "translate3d(" +
        (0.4 - t) * 28 +
        "%, " +
        (0.41 - t) * 148 +
        "svh,0) rotate(-10deg)";
    if (model && t < 0.88 && (t < 0.37 || Math.abs(tx - x) + Math.abs(ty - y) > 0.001))
      schedule();
  }
  listen(hero, "pointermove", (e) => {
    tx = e.clientX / innerWidth - 0.5;
    ty = e.clientY / innerHeight - 0.5;
    schedule();
  });
  listen(hero, "pointerleave", () => {
    tx = 0;
    ty = 0;
  });
  listen(canvas, "webglcontextlost", stopWebgl);
  listen(window, "resize", () => {
    model?.resize();
    schedule();
  });
  listen(document, "visibilitychange", schedule);
  listen(document, "close", schedule, { capture: true });
  listen(reduced, "change", init);
  onDispose(() => {
    active = false;
    model?.dispose();
  });
  init();
  return {
    set(t) {
      progress = t;
      if (t >= 0.94 || reduced.matches) {
        gate.style.opacity = 0;
        return;
      }
      dirty = true;
      schedule();
    },
  };
}
