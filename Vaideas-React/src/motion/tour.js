export function mountTour({
  scroll,
  $,
  all,
  work,
  clamp,
  smooth,
  showProject,
  renderGrid,
  project,
  screenDialog,
  reduced,
  fine,
  listen,
  watch,
  resized,
  storyUnit,
  requestFrame,
  signal,
  onDispose,
}) {
  // The tour shares the page's native scroll position. Its last stop leads into the results.

  const section = $("#exhibition"),
    stage = $(".galleryStage"),
    canvas = $("#room");
  const run = $("#run"),
    name = $("#currentWork"),
    bar = $(".tourBar"),
    end = $(".lastFrame");
  const prev = $(".tourCtrl .prev"),
    next = $(".tourCtrl .next");
  const views = all(".views button"),
    filters = all(".filters button");
  const route = [work[1], work[0], ...work.slice(2)];
  const inspect = $(".inspection"),
    more = $("#moreInfo");
  let list = route,
    filter = "All",
    grid = reduced.matches;
  let entrance = 0,
    lead = 0,
    loaded = false,
    room,
    near = false,
    broken = false,
    unit = 140;
  let pos = 0,
    target = 0,
    current = -1,
    playing = false,
    entryTime = 0,
    last = 0,
    frame = 0,
    focus = -1,
    amount = 0,
    returning = false,
    catchingUp = false,
    finished = false,
    drag;
  const prompt = $(".printPrompt");
  let hovered = -1,
    pointer;
  function clearPrompt() {
    pointer = null;
    hovered = -1;
    prompt.classList.remove("visible");
    canvas.style.cursor = "";
  }
  const promptText = prompt.querySelector("span");
  function openFocused() {
    if (focus < 0 || amount !== 1 || returning || project.open) return;
    clearPrompt();
    showProject(list[focus]);
  }
  function highlight() {
    if (
      !pointer ||
      !room ||
      !fine.matches ||
      stage.inert ||
      grid ||
      playing ||
      finished ||
      project.open ||
      returning
    ) {
      clearPrompt();
      return;
    }
    const focused = focus >= 0;
    if (focused && amount < 1) return;
    const hit = room.pick(pointer.x, pointer.y);
    if (hit < 0 || (focused && hit !== focus)) return clearPrompt();
    if (hovered !== hit) {
      hovered = hit;
      promptText.textContent = focused ? "Open" : "Open print";
      prompt.classList.toggle("focused", focused);
      prompt.setAttribute(
        "aria-label",
        (focused ? "Open project " : "Open print ") + list[hit][0],
      );
    }
    const [x, y] = room.promptPosition(hit, focused);
    prompt.style.left = clamp(x, 83, stage.clientWidth - 83) + "px";
    prompt.style.top = clamp(y, 106, stage.clientHeight - 116) + "px";
    prompt.classList.add("visible");
    canvas.style.cursor = "pointer";
  }
  prompt.onclick = () => {
    if (focus >= 0) openFocused();
    else if (hovered >= 0) show(hovered);
  };
  listen(canvas, "pointerleave", (event) => {
    if (event.relatedTarget !== prompt && !prompt.contains(event.relatedTarget))
      clearPrompt();
  });
  listen(prompt, "pointerleave", (event) => {
    if (event.relatedTarget !== canvas) clearPrompt();
  });
  listen(window, "blur", clearPrompt);
  listen(project, "close", invalidate);
  listen(canvas, "pointerenter", (event) => {
    if (event.pointerType === "mouse" && !drag) {
      pointer = { x: event.clientX, y: event.clientY };
      highlight();
    }
  });
  function size() {
    clearPrompt();
    const stableHeight = reduced.matches ? stage.clientHeight : storyUnit();
    unit = clamp(stableHeight * 0.24, 145, 250);
    lead = grid || reduced.matches ? 0 : storyUnit();
    section.style.setProperty("--lead", lead + "px");
    section.style.setProperty("--runway", (list.length + 1) * unit + "px");
    if (!grid && near) room?.resize();
    sync();
    invalidate();
  }
  function invalidate() {
    if (!grid && near && !frame) frame = requestFrame(paint);
  }
  function go(p) {
    scroll.jump(
      section.offsetTop + lead + clamp(p, 0, list.length + 0.98) * unit,
    );
    target = clamp(p, 0, list.length);
    invalidate();
  }
  function stop() {
    if (!playing) return;
    playing = false;
    run.textContent = "Play tour";
    run.setAttribute("aria-pressed", "false");
  }
  function start() {
    clearPrompt();
    if (playing) return stop();
    if (grid || focus >= 0) return;
    playing = true;
    run.textContent = "Pause tour";
    run.setAttribute("aria-pressed", "true");
    if (pos >= list.length - 0.1) pos = 0;
    entryTime = performance.now() - pos * 2380;
    go(pos);
  }
  function sync() {
    if (grid) return;
    const d = scroll.position - section.offsetTop;
    const p = (d - lead) / unit,
      j = lead ? clamp(d / lead) : 1;
    const nextEntrance = smooth(j, 0.565, 1);
    const nextTarget = clamp(p, 0, list.length);
    const moved = nextEntrance !== entrance || nextTarget !== target;
    entrance = nextEntrance;
    stage.style.setProperty("--controls", smooth(j, 0.71, 0.99));
    if (stage.inert !== j < 0.91) stage.inert = j < 0.91;
    target = nextTarget;
    if (p < -1 || p > list.length + 1) stop();
    if (focus >= 0 && !project.open && Math.abs(target - pos) > 0.045)
      release();
    if (moved || focus >= 0 || current === -1 || playing) invalidate();
  }
  function release() {
    if (focus < 0 || returning) return;
    clearPrompt();
    returning = true;
    inspect.hidden = true;
    stage.classList.remove("examining");
    invalidate();
  }
  more.onclick = openFocused;
  $("#leave").onclick = release;
  canvas.onclick = (event) => {
    if (focus < 0 || amount < 1 || returning || project.open) return;
    if (room.pick(event.clientX, event.clientY) === focus) openFocused();
    else release();
  };
  function show(i) {
    clearPrompt();
    if (focus >= 0 || i < 0 || i >= list.length || grid || finished) return;
    stop();
    if (!room || reduced.matches) {
      showProject(list[i]);
      return;
    }
    room.focus();
    focus = i;
    amount = 0;
    returning = false;
    last = performance.now();
    inspect.querySelector("strong").textContent = list[i][0];
    stage.classList.add("examining");
    go(pos);
    invalidate();
  }
  function paint(now) {
    frame = 0;
    if (!near || grid || document.hidden) return;
    const dt = clamp(now - last, 1, 52);
    last = now;
    if (playing && room) {
      const clock = Math.max(0, (now - entryTime) / 2380);

      go(clock);
      if (target >= list.length) stop();
    } else if (playing) entryTime = now - pos * 2380;
    const delta = target - pos;
    if (focus >= 0) {
      amount = clamp(amount + dt * (returning ? -1 / 580 : 1 / 910));
      if (returning && amount <= 0) {
        focus = -1;
        returning = false;
        // Wheel travel can continue while the camera moves back from a print.
        catchingUp = Math.abs(delta) > 0.04;
      }
    } else {
      // Avoid a second layer of inertia during Lenis wheel and link travel.
      if (scroll.smooth && !catchingUp) pos = target;
      else
        pos += delta * (1 - Math.exp(-dt / (playing ? 70 : drag ? 55 : 112)));
      if (Math.abs(target - pos) < 0.04) catchingUp = false;
      if (Math.abs(target - pos) < 0.004 || reduced.matches) pos = target;
    }
    const index =
      focus >= 0 ? focus : clamp(Math.round(pos), 0, list.length - 1);
    const done = pos > list.length - 0.32;
    if (done !== finished) {
      finished = done;
      end.hidden = !done;
      bar.hidden = done;
      if (done && !reduced.matches)
        end.animate(
          [
            { opacity: 0, transform: "scale(1.09)" },
            { opacity: 1, transform: "scale(1)" },
          ],
          { duration: 580, easing: "ease-out" },
        );
    }
    if (index !== current) {
      current = index;
      name.children[0].textContent =
        list[index][1] +
        "  ·  " +
        String(index + 1).padStart(2, "0") +
        " / " +
        list.length;
      name.children[1].textContent = list[index][0];
      name.children[2].textContent =
        list[index][1] === "Key art" ? "View artwork" : "View project";
      prev.disabled = index === 0;
      if (!reduced.matches && Math.abs(delta) < 1.9)
        name.children[1].animate(
          [
            { opacity: 0.4, transform: "translateY(6px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 270, easing: "ease-out" },
        );
    }
    if (room && !project.open) room.render(pos, focus, amount, entrance);
    if (pointer) highlight();
    if (focus >= 0 && amount === 1 && !returning && inspect.hidden) {
      inspect.hidden = false;
      more.focus({ preventScroll: true });
    }
    if (
      playing ||
      (Math.abs(pos - target) > 0.003 && focus < 0) ||
      (focus >= 0 && (returning || amount < 1))
    )
      invalidate();
  }
  function step(n) {
    if (focus >= 0) return;
    stop();
    go((finished ? list.length : Math.round(target)) + n);
  }
  function changeView(index, move = true) {
    clearPrompt();
    stop();
    grid = index === 1;
    focus = -1;
    amount = 0;
    returning = false;
    catchingUp = false;
    section.classList.toggle("index", grid);
    views.forEach((b, i) => b.setAttribute("aria-pressed", i === index));

    if (grid) renderGrid(filter);
    else {
      renderGrid(null);
      if (near) load();
    }
    size();
    inspect.hidden = true;
    stage.classList.remove("examining");
    if (grid) {
      stage.inert = false;
      stage.style.setProperty("--controls", 1);
    }
    if (move) {
      scroll.refresh();
      scroll.jump(
        section.offsetTop + (reduced.matches ? 0 : storyUnit()),
      );
    }
    sync();
  }
  function changeFilter(b) {
    stop();
    filter = b.textContent;
    list = route.filter((item) => filter === "All" || item[1] === filter);
    filters.forEach((f) => f.setAttribute("aria-pressed", f === b));
    current = -1;
    pos = target = 0;
    room?.set(list);
    changeView(grid ? 1 : 0);
  }
  async function load() {
    if (loaded || grid) return;
    loaded = true;
    try {
      const mod = await import("./room.js");
      await document.fonts.ready;
      if (signal.aborted) return;
      room = mod.buildRoom(canvas, invalidate);
      onDispose(() => room.dispose());
      room.set(list);
      size();
      invalidate();
    } catch (e) {
      if (!signal.aborted) {
        console.error(e);
        fallback();
      }
    }
  }
  function fallback() {
    broken = true;
    views[0].hidden = true;
    views[0].style.display = "none";
    changeView(1, false);
  }
  listen(canvas, "webglcontextlost", fallback);
  canvas.onpointerdown = (e) => {
    clearPrompt();
    if (!room || e.button !== 0 || focus >= 0) return;
    stop();
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      start: pos,
      moved: false,
    };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!drag) {
      if (e.pointerType !== "touch" && fine.matches && room) {
        pointer = { x: e.clientX, y: e.clientY };
        highlight();
      }
      return;
    }
    if (e.pointerId !== drag.id) return;
    const dx = drag.x - e.clientX;
    if (Math.abs(dx) > 7) drag.moved = true;
    if (drag.moved) go(drag.start + dx / clamp(innerWidth * 0.17, 95, 255));
  };
  canvas.onpointerup = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    if (drag.moved) go(target);
    else if (Math.abs(e.clientY - drag.y) < 10)
      show(room.pick(e.clientX, e.clientY));
    drag = null;
  };
  canvas.onpointercancel = () => {
    drag = null;
  };
  listen(window, "keydown", (e) => {
    if (
      grid ||
      project.open ||
      screenDialog.open ||
      stage.getBoundingClientRect().top > 6 ||
      section.getBoundingClientRect().bottom < innerHeight * 0.92
    )
      return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    } else if (e.key === "Escape") {
      stop();
      release();
    } else if (
      [
        "ArrowDown",
        "ArrowUp",
        "PageDown",
        "PageUp",
        "Home",
        "End",
        " ",
      ].includes(e.key)
    )
      stop();
  });
  listen(
    window,
    "wheel",
    () => {
      if (playing) stop();
    },
    { passive: true },
  );
  listen(
    window,
    "touchstart",
    (e) => {
      if (playing && e.target !== run) stop();
    },
    { passive: true },
  );
  listen(document, "click", (e) => {
    if (playing && e.target !== run) stop();
  });
  listen(document, "visibilitychange", () => {
    if (document.hidden) stop();
    else {
      sync();
      invalidate();
    }
  });
  prev.onclick = () => step(-1);
  next.onclick = () => step(1);
  name.onclick = () => {
    stop();
    if (current >= 0) showProject(list[current]);
  };
  run.onclick = start;
  $("#replay").onclick = () => {
    pos = 0;
    go(0);
    if (!reduced.matches) start();
  };
  views.forEach((b, i) => (b.onclick = () => changeView(i)));
  filters.forEach((b) => (b.onclick = () => changeFilter(b)));
  listen(reduced, "change", () =>
    changeView(reduced.matches || broken ? 1 : 0, false),
  );
  listen(window, "resize", size);
  resized(size).observe(stage);
  scroll.subscribe(() => { if (near) sync(); });
  watch(
    ([e]) => {
      near = e.isIntersecting;
      if (near) {
        room?.resize();
        load();
        sync();
        invalidate();
      } else {
        stop();
        focus = -1;
        pos = target;
        inspect.hidden = true;
        stage.classList.remove("examining");
      }
    },
    { rootMargin: "170% 0px" },
  ).observe(section);
  changeView(grid ? 1 : 0, false);
}
