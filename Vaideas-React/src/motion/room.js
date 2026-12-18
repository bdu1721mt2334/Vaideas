// Adapted from the supplied print-gallery room and camera rig.
import * as THREE from "three";
export function buildRoom(canvas, invalidate) {
  let disposed = false,
    renderer,
    pendingInvalidate = false;
  function queueInvalidate() {
    if (disposed || pendingInvalidate) return;
    pendingInvalidate = true;
    queueMicrotask(() => {
      pendingInvalidate = false;
      if (!disposed) invalidate();
    });
  }
  const params = {
    antialias: devicePixelRatio < 2,
    alpha: false,
    powerPreference: "default",
  };
  const gl =
    canvas.getContext("webgl2", params) || canvas.getContext("webgl", params);
  if (gl) {
    renderer = new THREE.WebGLRenderer({ canvas, context: gl, ...params });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.55));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
  }
  const scene = new THREE.Scene();
  const WALL = new THREE.Color("#272323");
  scene.background = WALL.clone();
  scene.fog = new THREE.Fog(new THREE.Color("#272323"), 10, 46);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 100);

  const R = 18,
    RIN = 12.2,
    H = 6.2,
    EYE = 1.62,
    N = 36,
    STEP = (Math.PI * 2) / N;
  const PW = 1.36,
    PH = PW * (763 / 567),
    PY = 1.95;

  // lights: soft gallery wash
  scene.add(new THREE.HemisphereLight(0xfffdf6, 0xe9cfa6, 1.55));
  const amb = new THREE.AmbientLight(0xfff6e6, 0.55);
  scene.add(amb);

  // gradient helper
  function gradTex(stops, w = 4, h = 256, horiz = false) {
    const c = document.createElement("canvas");
    c.width = horiz ? h : w;
    c.height = horiz ? w : h;
    const x = c.getContext("2d");
    const g = horiz
      ? x.createLinearGradient(0, 0, c.width, 0)
      : x.createLinearGradient(0, 0, 0, c.height);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    x.fillStyle = g;
    x.fillRect(0, 0, c.width, c.height);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  // outer wall (we are inside it)
  const outerWall = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, H, 160, 1, true),
    new THREE.MeshBasicMaterial({
      side: THREE.BackSide,
      map: gradTex([
        [0, "#1C1A21"],
        [0.2, "#302c2a"],
        [0.6, "#302c2a"],
        [0.86, "#25222B"],
        [1, "#18161C"],
      ]),
    }),
  );
  outerWall.position.y = H / 2;
  scene.add(outerWall);
  // inner pillar
  const innerWall = new THREE.Mesh(
    new THREE.CylinderGeometry(RIN, RIN, H, 120, 1, true),
    new THREE.MeshBasicMaterial({
      map: gradTex([
        [0, "#1E1C23"],
        [0.3, "#322e2c"],
        [0.8, "#302c2a"],
        [1, "#1A181F"],
      ]),
    }),
  );
  innerWall.position.y = H / 2;
  scene.add(innerWall);
  // floor: radial gradient so it reads warmer near the walls
  function floorTex() {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(256, 256, (256 * RIN) / R, 256, 256, 256);
    g.addColorStop(0, "#16141A");
    g.addColorStop(0.55, "#1F1D24");
    g.addColorStop(1, "#18161C");
    x.fillStyle = g;
    x.fillRect(0, 0, 512, 512);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(R, 160),
    new THREE.MeshBasicMaterial({ map: floorTex() }),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const ceil = new THREE.Mesh(
    new THREE.CircleGeometry(R, 160),
    new THREE.MeshBasicMaterial({ color: "#211E26", side: THREE.BackSide }),
  );
  ceil.rotation.x = -Math.PI / 2;
  ceil.position.y = H;
  scene.add(ceil);

  // halo + shadow textures
  function radial(inner, outer, a) {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, inner);
    g.addColorStop(a, inner);
    g.addColorStop(1, outer);
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const haloTex = radial("rgba(255,190,125,0.95)", "rgba(255,190,125,0)", 0.35);
  function topGlowTex(rgb, a) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 512;
    const x = c.getContext("2d");
    // light source just above the frame's top edge (36% down the texture), spreading wide and falling softly down the wall
    x.save();
    x.translate(128, 186);
    x.scale(1, 1.3);
    let g = x.createRadialGradient(0, 0, 0, 0, 0, 128);
    g.addColorStop(0, "rgba(" + rgb + "," + a + ")");
    g.addColorStop(0.32, "rgba(" + rgb + "," + a * 0.62 + ")");
    g.addColorStop(0.66, "rgba(" + rgb + "," + a * 0.2 + ")");
    g.addColorStop(1, "rgba(" + rgb + ",0)");
    x.fillStyle = g;
    x.fillRect(-128, -186, 256, 512);
    x.restore();
    // fade the lower half so the glow reads as light from the top, not a ring around the frame
    x.globalCompositeOperation = "destination-in";
    const v = x.createLinearGradient(0, 0, 0, 512);
    v.addColorStop(0, "rgba(0,0,0,1)");
    v.addColorStop(0.4, "rgba(0,0,0,1)");
    v.addColorStop(0.7, "rgba(0,0,0,.16)");
    v.addColorStop(0.9, "rgba(0,0,0,0)");
    x.fillStyle = v;
    x.fillRect(0, 0, 256, 512);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const topGlow = topGlowTex("255,190,125", 0.95);
  const shadowTex = radial("rgba(0,0,0,0.5)", "rgba(0,0,0,0)", 0.25);

  const frames = []; // {slot, idx, group, print}
  const frameMat = new THREE.MeshBasicMaterial({ color: "#B8893E" });
  const frameGeo = new THREE.BoxGeometry(PW + 0.07, PH + 0.07, 0.06);
  const printGeo = new THREE.PlaneGeometry(PW, PH);
  const GLOW_W = PW * 1.75,
    GLOW_H = PH * 1.6,
    GLOW_Y = PY + PH * 0.276;
  function bentPlane(w, h, rr, sign) {
    // sign +1: concave outer wall, -1: convex inner pillar
    const geo = new THREE.PlaneGeometry(w, h, 32, 1),
      p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      p.setZ(i, sign * (rr - Math.sqrt(rr * rr - x * x)));
    }
    p.needsUpdate = true;
    return geo;
  }
  const haloGeoOut = bentPlane(GLOW_W, GLOW_H, R - 0.02, 1),
    haloGeoIn = bentPlane(GLOW_W, GLOW_H, RIN + 0.02, -1);
  const shadowGeo = new THREE.PlaneGeometry(PW * 1.25, PH * 1.18);
  const labelGeo = new THREE.PlaneGeometry(0.92, (0.92 * 260) / 640);
  /* ---------------- camera poses ---------------- */
  // pose: th (angle round the axis), r (radius), yaw (0 = along the corridor, PI/2 = facing the outer wall), y, pitch
  const WALK = { r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 };
  const FOCUS = { r: R - 4.26, yaw: Math.PI / 2, y: PY - 0.52, pitch: 0 },
    FOCUS_IN = { r: RIN + 4.26, yaw: -Math.PI / 2, y: PY - 0.52, pitch: 0 };

  const SMALL = matchMedia(
    "(max-width:819px), (orientation:portrait) and (max-width:1100px), (orientation:landscape) and (max-height:500px)",
  );

  const WALK_M = { r: 15.4, yaw: -0.42, y: 1.9, pitch: -0.1 },
    FOCUS_M = { r: R - 5.2, yaw: Math.PI / 2, y: PY - 1.05, pitch: 0 },
    FOCUS_M_IN = { r: RIN + 5.2, yaw: -Math.PI / 2, y: PY - 1.05, pitch: 0 };
  const portrait = () => SMALL.matches && innerWidth < innerHeight;
  function poseFor(kind, th, side = "out") {
    const inn = side === "in";
    return {
      th,
      ...(kind === "walk"
        ? portrait()
          ? WALK_M
          : WALK
        : portrait()
          ? inn
            ? FOCUS_M_IN
            : FOCUS_M
          : inn
            ? FOCUS_IN
            : FOCUS),
    };
  }
  const tmpL = new THREE.Vector3();
  function applyPose(p) {
    const c = Math.cos(p.th),
      s = Math.sin(p.th);
    camera.position.set(p.r * c, p.y, p.r * s);
    const tx = s,
      tz = -c; // forward tangent (centre on the left)
    const dx = Math.cos(p.yaw) * tx + Math.sin(p.yaw) * c,
      dz = Math.cos(p.yaw) * tz + Math.sin(p.yaw) * s;
    tmpL.set(camera.position.x + dx, p.y + p.pitch, camera.position.z + dz);
    camera.lookAt(tmpL);
  }
  const lerp = (a, b, t) => a + (b - a) * t;
  // camera travel leads, turn lags: the print slides in from the right and settles (as in the reel)
  const glidePose = (a, b, t) => {
    const m = 1 - Math.pow(1 - t, 4),
      q = 1 - Math.pow(1 - t, 2),
      c = 1 - Math.pow(1 - t, 3);
    return {
      th: lerp(a.th, b.th, m),
      r: lerp(a.r, b.r, c),
      yaw: lerp(a.yaw, b.yaw, q),
      y: lerp(a.y, b.y, c),
      pitch: lerp(a.pitch, b.pitch, c),
    };
  };
  const mixPose = (a, b, t) => ({
    th: lerp(a.th, b.th, t),
    r: lerp(a.r, b.r, t),
    yaw: lerp(a.yaw, b.yaw, t),
    y: lerp(a.y, b.y, t),
    pitch: lerp(a.pitch, b.pitch, t),
  });

  const step = Math.PI / 30,
    printTexs = [],
    labels = [];
  const lookup = new Map();
  const blurCanvas = document.createElement("canvas");
  blurCanvas.width = 10;
  blurCanvas.height = 9;
  const blurCtx = blurCanvas.getContext("2d");
  let selected = -1,
    oneWall = false,
    catalog = [];
  function makeTexture(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer
      ? Math.min(4, renderer.capabilities.getMaxAnisotropy())
      : 1;
    return t;
  }
  function texture(item) {
    const [title, cat, id] = item;
    if (lookup.has(id)) return lookup.get(id);
    const texture = makeTexture(384, 518),
      g = texture.image.getContext("2d");
    const label = makeTexture(384, 156),
      l = label.image.getContext("2d");
    const src = ({ 563: 312, 119: 116, 150: 157, 263: 421 }[id] || id) + ".webp";
    let started = false;
    const img = new Image();
    img.decoding = "async";
    function draw() {
      if (disposed) return;
      g.fillStyle = "#161516";
      g.fillRect(0, 0, 384, 518);
      if (img.naturalWidth) {
        const aspect = img.naturalWidth / img.naturalHeight;
        const wide = aspect > 1.03;
        if (id === 135) {
          const H = 384 / aspect;
          g.drawImage(img, 0, (518 - H) * 0.42, 384, H);
        } else if (!wide) {
          const w = Math.min(384, 518 * aspect),
            h = w / aspect;
          g.drawImage(img, (384 - w) / 2, (518 - h) / 2, w, h);
        } else {
          const h = 384 / aspect;
          g.save();
          g.globalAlpha = 0.42;
          blurCtx.drawImage(img, 0, 0, 10, 9);
          g.drawImage(blurCanvas, 192 - 300 * aspect, -41, 600 * aspect, 600);
          g.restore();
          g.drawImage(img, 0, 220 - h / 2, 384, h);
        }
        if (!wide) {
          texture.needsUpdate = true;
          queueInvalidate();
          return;
        }
      }
      g.fillStyle = "#fff7e9";
      g.textAlign = "center";
      g.font = "48px Display";
      g.fillText(title, 192, 424, 344);
      g.font = "bold 16px DM";
      g.fillStyle = "#faaa7d";
      g.fillText(cat.toUpperCase(), 192, 465);
      texture.needsUpdate = true;
      queueInvalidate();
    }
    const entry = {
      texture,
      label,
      load(priority = "auto") {
        if (started || disposed) return;
        started = true;
        img.fetchPriority = priority;
        img.onload = draw;
        img.src = src;
      },
    };
    lookup.set(id, entry);
    l.fillStyle = "#f9efe3";
    l.font = "46px Display";
    l.fillText(title, 8, 53, 368);
    l.fillStyle = "#dfc3aa";
    l.font = "30px DM";
    l.fillText(cat, 8, 101, 368);
    draw();
    return entry;
  }
  function set(items) {
    catalog = items;
    oneWall = canvas.clientWidth / canvas.clientHeight < 1.14;
    for (const f of frames) {
      scene.remove(f.group);
      f.group.children.forEach((obj) => obj.material.dispose());
    }
    selected = -1;
    frames.length = 0;
    const list = items.map((item, i) => {
      const pair = texture(item);
      printTexs[i] = pair.texture;
      labels[i] = pair.label;
      return {
        idx: i,
        a: -i * step,
        side: !oneWall && i % 2 ? "in" : "out",
        pair,
      };
    });
    list.forEach(({ side, a, idx, pair }, s) => {
      const g = new THREE.Group(),
        rr = side === "out" ? R - 0.02 : RIN + 0.02;
      g.position.set(rr * Math.cos(a), 0, rr * Math.sin(a));
      if (side === "out") g.lookAt(0, 0, 0);
      else g.lookAt(2 * g.position.x, 0, 2 * g.position.z);
      const halo = new THREE.Mesh(
        side === "out" ? haloGeoOut : haloGeoIn,
        new THREE.MeshBasicMaterial({
          map: topGlow,
          transparent: true,
          depthWrite: false,
          fog: true,
        }),
      );
      halo.position.set(0, GLOW_Y, 0.005);
      g.add(halo);
      const sh = new THREE.Mesh(
        shadowGeo,
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
        }),
      );
      sh.position.set(0.05, PY - 0.06, 0.01);
      g.add(sh);
      const fr = new THREE.Mesh(frameGeo, frameMat.clone());
      fr.position.set(0, PY, 0.045);
      g.add(fr);
      const pr = new THREE.Mesh(
        printGeo,
        new THREE.MeshBasicMaterial({ map: printTexs[idx] }),
      );
      pr.position.set(0, PY, 0.077);
      g.add(pr);
      pr.userData.slot = s;
      const lb = new THREE.Mesh(
        labelGeo,
        new THREE.MeshBasicMaterial({ map: labels[idx], transparent: true }),
      );
      lb.position.set(-PW / 2 + 0.46, PY - PH / 2 - 0.42, 0.02);
      g.add(lb);
      scene.add(g);
      frames.push({
        slot: s,
        idx,
        side,
        a,
        group: g,
        print: pr,
        border: fr,
        label: lb,
        halo,
        pair,
      });
    });
  }

  const ray = new THREE.Raycaster(),
    mouse = new THREE.Vector2();
  let w, h, pose, origin, ctx;
  if (!renderer) ctx = canvas.getContext("2d");
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    if (renderer) renderer.setSize(w, h, false);
    else {
      const ratio = Math.min(devicePixelRatio, 1.45);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    camera.aspect = w / h;
    if (oneWall !== camera.aspect < 1.14 && catalog.length) set(catalog);
    camera.fov = oneWall
      ? 58
      : Math.max(56, (2 * Math.atan(1.012 / camera.aspect) * 180) / Math.PI);
    camera.updateProjectionMatrix();
  }
  function pick(x, y) {
    const b = canvas.getBoundingClientRect();
    mouse.set(((x - b.left) / w) * 2 - 1, (-(y - b.top) / h) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects(
      [innerWall, ...frames.filter((f) => f.group.visible).map((f) => f.print)],
      false,
    )[0];
    return hit?.object.userData.slot ?? -1;
  }
  // Place the action on the lower part of the actual artwork in screen space.
  function promptPosition(index, focused = false) {
    const print = frames[index].print;
    const p = print
      .localToWorld(new THREE.Vector3(0, -PH * (focused ? 0.085 : 0.24), 0.005))
      .project(camera);
    return [((p.x + 1) * w) / 2, ((1 - p.y) * h) / 2];
  }
  function focus() {
    origin = pose;
  }
  function render(pos, focusIndex = -1, amount = 0, entrance = 1) {
    if (!w || !h || !frames.length) return;
    const near = Math.max(0, Math.min(frames.length - 1, Math.round(pos)));
    const at = focusIndex < 0 ? near : focusIndex;
    if (at !== selected) {
      if (frames[selected])
        frames[selected].border.material.color.set("#ac865d");
      selected = at;
      frames[at].border.material.color.set("#ff392e");
    }
    const f = frames[at],
      onPhone = oneWall;
    const offset = oneWall ? 0.137 : 0.283;
    let p = poseFor("walk", -Math.min(pos, frames.length - 1) * step + offset);
    p.r = 15.03;
    p.yaw = oneWall ? 0.791 : -0.19;
    p.pitch = oneWall ? -0.008 : -0.038;
    if (entrance < 1) {
      const k = entrance,
        dist =
          Math.max(PH / 1.36, PW / (1.38 * camera.aspect)) /
          Math.tan((camera.fov * Math.PI) / 360);
      p.r = lerp(R - 0.097 - dist, p.r, k);
      p.th *= k;
      p.y = lerp(PY, p.y, k);
      p.yaw = lerp(
        Math.atan2(
          (R - 0.097) * Math.cos(p.th) - p.r,
          (R - 0.097) * Math.sin(p.th),
        ),
        p.yaw,
        k * k,
      );
      p.pitch *= k;
    }
    if (focusIndex >= 0 && origin) {
      const look = poseFor("focus", f.a, f.side);
      look.y = PY - 0.1;
      const dist = onPhone
        ? Math.min(4.7, Math.max(3.05, 1.51 / camera.aspect))
        : 3.25;
      look.r = f.side === "out" ? R - dist : RIN + dist;
      p = glidePose(origin, look, amount);
      {
        const a = p.th - f.a,
          r = f.side === "out" ? R : RIN;
        const yaw = Math.atan2(r * Math.cos(a) - p.r, r * Math.sin(a));
        p.yaw = lerp(origin.yaw, yaw, 1 - (1 - amount) ** 2);
      }
    }
    pose = p;
    applyPose(p);
    camera.updateMatrixWorld();
    const visibleQueue = [];
    for (const row of frames) {
      row.label.visible = !onPhone && amount < 0.37 && entrance > 0.77;
      row.group.visible = Math.abs(row.a - p.th) < 1.63;
      if (Math.abs(row.a - p.th) < 2.2) visibleQueue.push(row);
    }
    visibleQueue.sort((a, b) => Math.abs(a.slot - at) - Math.abs(b.slot - at));
    for (const row of visibleQueue) {
      row.pair.load(Math.abs(row.slot - at) <= 1 ? "high" : "low");
    }
    if (renderer) renderer.render(scene, camera);
    else paintCanvas();
  }
  // Preserve the same camera, real projection and hit testing without hardware acceleration.
  function paintCanvas() {
    const g = ctx,
      V = new THREE.Vector3();
    scene.updateMatrixWorld();
    function point(x, y, z) {
      V.set(x, y, z).applyMatrix4(camera.matrixWorldInverse);
      if (V.z > -0.08) return null;
      const depth = -V.z;
      V.applyMatrix4(camera.projectionMatrix);
      return [((V.x + 1) * w) / 2, ((1 - V.y) * h) / 2, depth];
    }
    const p = pose;
    const fill = g.createLinearGradient(0, 0, 0, h);
    fill.addColorStop(0, "#171319");
    fill.addColorStop(0.57, "#332f2d");
    fill.addColorStop(1, "#211b1c");
    g.fillStyle = fill;
    g.fillRect(0, 0, w, h);
    const floor = g.createLinearGradient(0, h * 0.47, 0, h);
    floor.addColorStop(0, "#312a29");
    floor.addColorStop(0.36, "#19181a");
    floor.addColorStop(1, "#171619");
    // Trace the nearest cylindrical wall at each bearing. One continuous
    // polygon avoids seams between columns and masks prints behind the pillar.
    const fy = (h * 0.5) / Math.tan((camera.fov * Math.PI) / 360);
    let boundary = 0;
    g.fillStyle = floor;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w + 3; x += 3) {
      const u = (x - w * 0.5) / fy,
        l = 1 + u * u;
      const dot = p.r * (Math.sin(p.yaw) + u * Math.cos(p.yaw));
      let disc = dot * dot - l * (p.r * p.r - RIN * RIN);
      let z = (-dot + Math.sqrt(dot * dot + l * (R * R - p.r * p.r))) / l;
      if (dot < 0 && disc >= 0) {
        z = (-dot - Math.sqrt(disc)) / l;
        boundary = x + 1;
      }
      const y = h * 0.5 + (fy * (p.y + p.pitch * z)) / (z - p.pitch * p.y);
      g.lineTo(x, y);
    }
    g.lineTo(w + 3, h);
    g.closePath();
    g.fill();
    g.strokeStyle = "#f3debd1a";
    g.lineWidth = 1;
    g.stroke();
    if (boundary > 0 && boundary < w) {
      const shade = g.createLinearGradient(0, 0, boundary, 0);
      shade.addColorStop(0, "#18141411");
      shade.addColorStop(0.8, "#160e0c22");
      shade.addColorStop(1, "#1712119e");
      g.fillStyle = shade;
      g.fillRect(0, 0, boundary, h);
    }
    function projectArt(obj, W, H) {
      const v = new THREE.Vector3();
      return [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ].map(([x, y]) => {
        v.set((x * W) / 2, (y * H) / 2, 0).applyMatrix4(obj.matrixWorld);
        return point(v.x, v.y, v.z);
      });
    }
    function plane(pts, texture) {
      if (pts.some((x) => !x)) return;
      const [a, b, c, d] = pts;
      if (b[0] < 0 || a[0] > w || a[0] >= b[0]) return;
      const n = Math.max(4, Math.min(90, Math.ceil((b[0] - a[0]) / 4)));
      for (let k = 0; k < n; k++) {
        const u = k / n,
          f = (u * b[2]) / (a[2] + (b[2] - a[2]) * u),
          q = (k + 1) / n,
          fn = (q * b[2]) / (a[2] + (b[2] - a[2]) * q);
        const y = lerp(a[1], b[1], f);
        g.drawImage(
          texture,
          u * texture.width,
          0,
          texture.width / n,
          texture.height,
          lerp(a[0], b[0], f),
          y,
          (b[0] - a[0]) * (fn - f) + 0.72,
          lerp(d[1], c[1], f) - y,
        );
      }
    }
    for (const row of [...frames].reverse()) {
      if (!row.group.visible) continue;
      const pts = projectArt(row.print, PW, PH);
      if (pts.some((x) => !x)) continue;
      const [a, b, c, d] = pts;
      if (a[0] >= b[0] || b[0] < 0 || a[0] > w) continue;
      if (
        (row.side === "out" && b[0] < boundary) ||
        (row.side === "in" && a[0] > boundary)
      )
        continue;
      g.save();
      if (row.side === "out" && boundary > 0) {
        g.beginPath();
        g.rect(boundary, 0, w, h);
        g.clip();
      }
      g.globalAlpha = Math.min(1, 10 / a[2]);
      const x = (a[0] + b[0]) / 2,
        y = (a[1] + b[1]) / 2;
      const shine = g.createRadialGradient(
        x,
        y,
        0,
        x,
        y,
        Math.max(1, (d[1] - a[1]) * 0.8),
      );
      shine.addColorStop(0, "#ffbc76d0");
      shine.addColorStop(0.4, "#ffbc7659");
      shine.addColorStop(1, "#ffb57000");
      g.fillStyle = shine;
      const r = Math.max(1, (d[1] - a[1]) * 0.8);
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
      g.beginPath();
      pts.forEach(([a, b]) => g.lineTo(a, b));
      g.closePath();
      g.strokeStyle = row.idx === selected ? "#ff753a" : "#b58a58";
      g.lineWidth = Math.max(1, (b[0] - a[0]) * 0.046);
      g.stroke();
      plane(pts, row.print.material.map.image);
      if (row.label.visible)
        plane(projectArt(row.label, 0.92, 0.37), row.label.material.map.image);
      g.restore();
    }
  }
  function dispose() {
    disposed = true;
    const resources = new Set([frameMat]);
    for (const { texture, label } of lookup.values()) {
      resources.add(texture);
      resources.add(label);
    }
    scene.traverse((obj) => {
      if (obj.geometry) resources.add(obj.geometry);
      if (obj.material) {
        resources.add(obj.material);
        if (obj.material.map) resources.add(obj.material.map);
      }
    });
    resources.forEach((resource) => resource.dispose());
    lookup.clear();
    renderer?.dispose();
  }
  return { render, set, resize, pick, promptPosition, focus, dispose };
}