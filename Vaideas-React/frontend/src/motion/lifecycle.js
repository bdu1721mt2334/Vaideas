// Keep the animation loops, timers and browser subscriptions scoped to one React mount.
export function lifecycle() {
  const controller = new AbortController();
  const { signal } = controller;
  const cleanups = [];
  const frames = new Set();
  function listen(target, type, handler, options = {}) {
    target.addEventListener(type, handler, { ...options, signal });
  }
  function requestFrame(callback) {
    if (signal.aborted) return 0;
    const id = window.requestAnimationFrame((time) => {
      frames.delete(id);
      callback(time);
    });
    frames.add(id);
    return id;
  }
  function cancelFrame(id) {
    frames.delete(id);
    window.cancelAnimationFrame(id);
  }
  function observe(observer) {
    cleanups.push(() => observer.disconnect());
    return observer;
  }
  function dispose() {
    controller.abort();
    frames.forEach(cancelFrame);
    cleanups.reverse().forEach((cleanup) => cleanup());
  }
  return {
    signal,
    listen,
    requestFrame,
    cancelFrame,
    dispose,
    watch: (...args) => observe(new IntersectionObserver(...args)),
    resized: (...args) => observe(new ResizeObserver(...args)),
    onDispose: (fn) => cleanups.push(fn),
  };
}
