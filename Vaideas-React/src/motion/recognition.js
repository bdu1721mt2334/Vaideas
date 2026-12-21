export function mountRecognition({ all, reduced, fine }) {
  all(".wins button").forEach((b) => {
    b.onpointerdown = b.onpointermove = (e) => {
      if (reduced.matches || (!fine.matches && e.pointerType !== "touch")) return;
      const r = b.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width,
        y = (e.clientY - r.top) / r.height;
      b.style.cssText =
        "--a:" +
        (5 - y * 10) +
        "deg;--b:" +
        (14 * x - 7) +
        "deg;--x:" +
        100 * x +
        "%;--y:" +
        100 * y +
        "%";
    };
    b.onpointercancel = b.onpointerleave = () => (b.style.cssText = "");
  });
}
