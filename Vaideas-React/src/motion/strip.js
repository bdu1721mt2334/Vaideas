import * as THREE from "three";

// One atlas and one deformable grid keep the film continuous across frame boundaries.
export function makeStrip(canvas, frames) {
  const options = {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  };
  const gl =
    canvas.getContext("webgl2", options) || canvas.getContext("webgl", options);
  const paint = gl ? null : canvas.getContext("2d");
  const renderer = gl
    ? new THREE.WebGLRenderer({ canvas, context: gl, ...options })
    : null;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 4);
  camera.position.z = 1;
  const atlas = document.createElement("canvas");
  atlas.width = 2048;
  atlas.height = 1440;
  const ctx = atlas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = "#090609";
  ctx.fillRect(0, 0, atlas.width, atlas.height);
  const texture = new THREE.CanvasTexture(atlas);
  texture.flipY = false;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  let pending = 0,
    disposed = false;
  const images = frames.map((id, i) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (disposed) return;
      const x = (i % 4) * 512,
        y = Math.floor(i / 4) * 360;
      const scale = Math.max(498 / image.width, 280 / image.height);
      const w = 498 / scale,
        h = 280 / scale;
      ctx.drawImage(
        image,
        (image.width - w) / 2,
        (image.height - h) / 2,
        w,
        h,
        x + 7,
        y + 40,
        498,
        280,
      );
      ctx.fillStyle = "#ffebd5";
      for (let j = 0; j < 16; j++) {
        for (const v of [10, 331]) {
          ctx.beginPath();
          ctx.roundRect(x + 7 + j * 32, y + v, 18, 19, 3);
          ctx.fill();
        }
      }
      if (!pending)
        pending = requestAnimationFrame(() => {
          texture.needsUpdate = true;
          pending = 0;
        });
    };
    image.src = id + ".webp";
    return image;
  });
  const uniforms = {
    frames: { value: texture },
    offset: { value: 0 },
    stride: { value: 5 },
    wash: { value: 0 },
    phase: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.DoubleSide,
    vertexShader: `
     varying vec2 st;
     varying float depth;
     void main(){
       st=uv;
       depth=position.z;
       gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.);
     }`,
    fragmentShader: `
     uniform sampler2D frames;
     uniform float offset, stride, wash, phase;
     varying vec2 st;
     varying float depth;
     void main(){
       float u=offset+(st.x-.5)*stride;
       float i=mod(floor(u),16.);
       vec2 tile=vec2(mod(i,4.),floor(i/4.));
       vec2 local=vec2(fract(u),1.-st.y);
       vec3 c=texture2D(frames,(tile+clamp(local,.002,.998))/4.).rgb;
       float l=dot(c,vec3(.299,.587,.114));
       c=mix(c,vec3(l*1.07,l*.37,l*.33),wash*.62);
       c*=.95+depth*1.25;
       float shine=pow(max(0.,cos(st.x*19.+phase+st.y*.24)),14.);
       c+=vec3(1.,.7,.6)*shine*.115;
       float rim=1.-smoothstep(.002,.01,min(st.y,1.-st.y));
       c+=vec3(.68,.27,.17)*rim;
       gl_FragColor=vec4(c,1.);
     }`,
  });
  const segments = 110;
  const geometry = new THREE.PlaneGeometry(1, 1, segments, 1);
  const pos = geometry.attributes.position;
  pos.setUsage(THREE.DynamicDrawUsage);
  const strip = new THREE.Mesh(geometry, material);
  strip.frustumCulled = false;
  scene.add(strip);
  let w, h, aspect;
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    aspect = w / h;
    camera.aspect = aspect;
    camera.fov = (360 / Math.PI) * Math.atan(0.5 / aspect);
    camera.updateProjectionMatrix();
    if (paint) {
      const ratio = Math.min(devicePixelRatio, 1.45, 1660 / w);
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      return;
    }
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, 1.65, 2400 / w, 1600 / h),
    );
    renderer.setSize(w, h, false);
  }
  resize();
  // Project the same ribbon onto a 2D canvas on devices without WebGL.
  // Subdivide at tile boundaries so a moving image never bleeds into the next row.
  function renderProjected() {
    const W = canvas.width,
      H = canvas.height;
    paint.resetTransform();
    paint.clearRect(0, 0, W, H);
    const project = (idx) => {
      const scale = W / (1 - pos.getZ(idx));
      return [W * 0.5 + pos.getX(idx) * scale, H * 0.5 - pos.getY(idx) * scale];
    };
    const stride = uniforms.stride.value,
      offset = uniforms.offset.value;
    let a = project(0),
      b = project(segments + 1);
    for (let i = 0; i < segments; i++) {
      const c = project(i + 1),
        d = project(i + 2 + segments);
      if (
        Math.max(a[0], b[0], c[0], d[0]) >= 0 &&
        Math.min(a[0], b[0], c[0], d[0]) <= W
      ) {
        const u = offset + (i / segments - 0.5) * stride;
        const du = stride / segments;
        const angleX = (c[0] - a[0] + d[0] - b[0]) * 0.5,
          angleY = (c[1] - a[1] + d[1] - b[1]) * 0.5;
        const downX = (b[0] - a[0] + d[0] - c[0]) * 0.5,
          downY = (b[1] - a[1] + d[1] - c[1]) * 0.5;
        paint.setTransform(
          angleX,
          angleY,
          downX,
          downY,
          a[0] + (c[0] - a[0] - angleX) * 0.5,
          a[1] + (c[1] - a[1] - angleY) * 0.5,
        );
        const over = 1.25 / Math.max(1, Math.abs(angleX));
        const tile = Math.floor(u),
          fraction = u - tile;
        const end = Math.min(1, (1 - fraction) / du);
        function stamp(idx, from, start, amount) {
          idx = (idx + 16) % 16;
          paint.drawImage(
            atlas,
            ((idx % 4) + from) * 512,
            Math.floor(idx / 4) * 360,
            du * amount * 512,
            360,
            start - over * 0.5,
            0,
            amount + over,
            1,
          );
        }
        stamp(tile, fraction, 0, end);
        if (end < 1) stamp(tile + 1, 0, end, 1 - end);
      }
      a = c;
      b = d;
    }
    paint.resetTransform();
    paint.globalCompositeOperation = "source-atop";
    paint.fillStyle = "rgba(135,12,5," + uniforms.wash.value * 0.29 + ")";
    paint.fillRect(0, 0, W, H);
    paint.globalCompositeOperation = "source-over";
  }
  function render({ t, reveal, exit, x, y, clock }) {
    if (!w || !h) {
      resize();
      if (!w || !h) return;
    }
    const mobile = aspect <= 0.95;
    const idle = 1 - reveal;
    const width =
      idle * Math.min(mobile ? 0.27 : 0.135, 0.245 / aspect) +
      reveal * Math.min(mobile ? 0.54 : 0.29, 0.53 / aspect);
    const height = (width * 360) / 512,
      span = 1.74;
    const phase = Math.sin(clock * 0.48) * 0.48 + x * 0.9 + t * 3;
    const pitch = mobile ? 0.056 : 0.26;
    // Vary depth along the strip and rotate each cross-section around its tangent.
    for (let i = 0; i <= segments; i++) {
      const u = (i / segments - 0.5) * span;
      const a = u * 7.2 + phase;
      const z = Math.sin(a) * (mobile ? 0.072 : 0.105) + 0.012 * x;
      const roll = Math.cos(a) * 0.47 + y * 0.3;
      const rest = mobile ? 0.386 : 0.758;
      const center =
        rest * idle +
        0.49 * reveal -
        exit * 0.87 -
        (u - 0.17 * idle) * pitch +
        Math.sin(u * 9 + phase - 1.35) *
          (mobile ? 0.009 + reveal * 0.012 : 0.029 + reveal * 0.014) +
        y * (mobile ? 0.012 : 0.026);
      for (let row = 0; row < 2; row++) {
        const d = (0.5 - row) * height;
        const depth = z + d * Math.sin(roll);
        pos.setXYZ(
          i + row * (segments + 1),
          u + (d * pitch) / aspect + x * 0.012,
          ((0.5 - center) * (1 - z)) / aspect + d * Math.cos(roll),
          depth,
        );
      }
    }
    pos.needsUpdate = true;
    uniforms.stride.value = span / width;
    uniforms.offset.value =
      8 + (t - 0.42) * 3.75 + idle * (0.52 * Math.sin(clock * 0.34) + x * 0.28);
    uniforms.phase.value = phase * 0.8 + clock * 0.35;
    uniforms.wash.value = idle;
    if (paint) renderProjected();
    else renderer.render(scene, camera);
  }
  return {
    render,
    resize,
    dispose() {
      disposed = true;
      images.forEach((image) => (image.onload = null));
      cancelAnimationFrame(pending);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer?.dispose();
    },
  };
}
