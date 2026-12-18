export function mountAward({
  $,
  all,
  reduced,
  fine,
  listen,
  watch,
  requestFrame,
}) {
  const el = $("#trophy"),
    g = el.getContext("2d"),
    tau = 2 * Math.PI;
  let angle = 0,
    goal = 0,
    drag,
    visible = false,
    frame = 0,
    last = 0;
  const gold = [
    "#492609",
    "#efb344",
    "#fffbd6",
    "#a96a1d",
    "#7d4512",
    "#ffdc72",
    "#fffbea",
    "#965719",
  ];
  const glass = [
    "#bcaa7b",
    "#fffef0",
    "#8c7240",
    "#fffbe1",
    "#e8c170",
    "#937750",
    "#fffef1",
    "#9d8960",
    "#f9db8f",
    "#dfc9a2",
  ];
  function metal(x, X, palette) {
    const grad = g.createLinearGradient(x, 0, X, 0);
    palette.forEach((v, i) => grad.addColorStop(i / (palette.length - 1), v));
    return grad;
  }
  const mesh = [];
  function curve(path, j) {
    const rows = [];
    for (let i = 0; i <= 58; i++) {
      const t = i / 58,
        q = 1 - t;
      const [x, y, z] = [0, 1, 2].map(
        (k) =>
          path[0][k] * q ** 3 +
          3 * path[1][k] * q * q * t +
          3 * path[2][k] * q * t * t +
          path[3][k] * t ** 3,
      );
      const a = [-0.7, 1.2, -0.93, 2.7][j] + [4.7, 4, 3.1, -2.8][j] * t;
      const w = [26, 17, 14, 11][j] * (0.38 + 0.76 * Math.sin(t * Math.PI));
      rows.push(
        [-1, 1].map((u) => [
          x + u * w * Math.cos(a),
          y + u * w * 0.1,
          z + u * w * Math.sin(a),
        ]),
      );
      if (i)
        mesh.push([rows[i - 1][0], rows[i - 1][1], rows[i][1], rows[i][0]]);
    }
  }
  [
    [
      [-16, 460, 0],
      [-80, 346, 49],
      [181, 318, 6],
      [40, 128, 2],
    ],
    [
      [34, 459, 5],
      [-117, 425, -4],
      [-26, 329, -31],
      [-54, 284, 9],
    ],
    [
      [-54, 284, 9],
      [-103, 204, 51],
      [38, 231, 29],
      [25, 132, 0],
    ],
    [
      [-15, 455, -12],
      [37, 396, 10],
      [-42, 331, 30],
      [-53, 284, 9],
    ],
  ].forEach(curve);
  function draw() {
    g.setTransform(1.5, 0, 0, 1.5, 360, 0);
    g.clearRect(-240, 0, 480, 640);
    const s = Math.sin(angle),
      c = Math.cos(angle);
    function project([x, y, z]) {
      const d = z * c - x * s,
        f = 1550 / (1550 - d);
      return [(x * c + z * s) * f, 300 + (y - 300) * f, d];
    }
    function ellipse(y, r, color) {
      g.fillStyle = color;
      g.beginPath();
      g.ellipse(0, y, r, r * 0.1, 0, 0, tau);
      g.fill();
    }
    function base(y, r, h, dark) {
      const col = metal(
        -r,
        r,
        dark
          ? ["#090704", "#312920", "#141111", "#080706", "#292623", "#100c0b"]
          : gold,
      );
      ellipse(y + h, r, col);
      g.fillRect(-r, y, r * 2, h);
      ellipse(y, r, dark ? "#29211b" : "#dca954");
    }
    base(598, 93, 14);
    base(481, 89, 118, true);
    base(469, 93, 12);
    base(456, 61, 13);
    g.save();
    g.translate(s * 62, 540);
    g.scale(Math.max(0.001, c), 1);
    g.textAlign = "center";
    g.fillStyle = "#efca8e";
    g.font = "46px Georgia,serif";
    g.fillText("CCA", 0, 0);
    g.font = "10px DM";
    g.fillText("CRITICS’ CHOICE", 0, 17);
    g.fillText("AWARDS", 0, 32);
    g.restore();
    function face(points, col) {
      g.beginPath();
      points.forEach((v) => g.lineTo(v[0], v[1]));
      g.closePath();
      g.fillStyle = col;
      g.fill();
      g.strokeStyle = col;
      g.lineWidth = 1;
      g.stroke();
    }
    const star = Array.from({ length: 10 }, (_, i) => {
      const a = (i * tau) / 10 - 1.69,
        r = i % 2 ? 42 : 92;
      return [Math.cos(a) * r, 122 + Math.sin(a) * r, 0];
    });
    const faces = mesh.map((row) => ({ v: row.map(project) }));
    for (let i = 0; i < 10; i++) {
      const a = star[i],
        b = star[(i + 1) % 10],
        A = [a[0], a[1], -15],
        B = [b[0], b[1], -15];
      faces.push(
        { v: [[0, 120, 28], a, b].map(project), col: glass[i] },
        { v: [[0, 120, -42], B, A].map(project), col: glass[9 - i] },
        { v: [a, b, B, A].map(project), col: "#c4a260" },
      );
    }
    faces.forEach(
      (f) => (f.z = f.v.reduce((n, p) => n + p[2], 0) / f.v.length),
    );
    faces
      .sort((a, b) => a.z - b.z)
      .forEach(({ v, col }) =>
        face(v, col || metal(v[0][0], v[1][0] + 0.01, gold)),
      );
    const [x, y] = project(star[2]),
      l = g.createRadialGradient(x, y, 0, x, y, 32);
    l.addColorStop(0, "#fffee8");
    l.addColorStop(0.18, "#ffdd8d90");
    l.addColorStop(1, "#ffd68700");
    g.fillStyle = l;
    g.fillRect(x - 32, y - 32, 64, 64);
  }
  function loop(t) {
    frame = 0;
    if (!visible) return;
    if (t - last > 32 || reduced.matches) {
      const a =
        goal + (drag || reduced.matches ? 0 : 0.23 * Math.sin(t * 0.0006));
      angle += (a - angle) * (reduced.matches ? 1 : drag ? 0.5 : 0.15);
      draw();
      last = t;
    }
    if (!reduced.matches) wake();
  }
  function wake() {
    if (visible && !frame) frame = requestFrame(loop);
  }
  watch(([e]) => {
    visible = e.isIntersecting;
    wake();
  }).observe(el);
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    drag = [e.clientX, angle];
  };
  el.onpointermove = (e) => {
    if (drag) {
      goal = drag[1] + (tau * (e.clientX - drag[0])) / el.clientWidth;
      wake();
    }
  };
  el.onlostpointercapture = () => {
    drag = null;
  };
  el.onkeydown = (e) => {
    if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
      e.preventDefault();
      goal += e.key === "ArrowRight" ? 0.4 : -0.4;
      wake();
    }
  };
  $("#turn").onclick = () => {
    goal += reduced.matches ? 0.52 : tau;
    wake();
  };
  listen(reduced, "change", wake);
  all(".wins button").forEach((b) => {
    b.onpointermove = (e) => {
      if (reduced.matches || !fine.matches) return;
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
    b.onpointerleave = () => (b.style.cssText = "");
  });
}
