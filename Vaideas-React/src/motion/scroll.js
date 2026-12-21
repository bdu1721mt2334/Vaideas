import Lenis from "lenis";
import "lenis/dist/lenis.css";

// One scroll position drives the film, gallery camera and section navigation.
// Touch uses the browser's native momentum. Lenis tracks that position, too.
export function createScroll({ listen, onDispose, requestFrame }, reduced) {
  const engine = new Lenis({
    autoRaf: true,
    smoothWheel: true,
    syncTouch: false,
    lerp: 0.12,
    wheelMultiplier: 0.94,
    respectReducedMotion: true,
    prevent: (node) => node.tagName === "DIALOG",
    // Hand the wheel to the field only while its own text can scroll.
    virtualScroll: ({ event, deltaY }) => {
      const field = event.target;
      if (event.type !== "wheel" || field?.tagName !== "TEXTAREA") return true;
      const max = field.scrollHeight - field.clientHeight;
      return deltaY > 0 ? field.scrollTop >= max - 1 : field.scrollTop <= 0;
    },
  });
  const dialogs = [...document.querySelectorAll("dialog")];
  const lockPage = () => {
    if (dialogs.some((dialog) => dialog.open)) engine.stop();
    else engine.start();
  };
  const modalObserver = new MutationObserver(lockPage);
  dialogs.forEach((dialog) =>
    modalObserver.observe(dialog, { attributeFilter: ["open"] }),
  );
  lockPage();
  onDispose(() => {
    modalObserver.disconnect();
    engine.destroy();
  });

  const travel = (target) => {
    const top =
      typeof target === "number"
        ? target
        : target.getBoundingClientRect().top + window.scrollY;
    const distance =
      Math.abs(window.scrollY - top) / Math.max(window.innerHeight, 1);
    engine.scrollTo(target, {
      duration: Math.min(1.45, 0.64 + Math.sqrt(distance) * 0.19),
      easing: (t) => t * t * (3 - 2 * t),
      immediate: reduced.matches,
    });
  };
  // Keep the URL and back button, but avoid a second browser jump on each link.
  listen(document, "click", (event) => {
    if (
      event.defaultPrevented ||
      event.button ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = event.target.closest?.('a[href^="#"]');
    if (!link || link.target || link.hasAttribute("download")) return;
    const section = document.getElementById(link.hash.slice(1));
    if (!section) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    travel(section);
  });
  // React mounts the anchor targets after the browser first parses the URL.
  // Let a restored scroll position take priority on reload and back navigation.
  const initialHash = location.hash;
  if (initialHash)
    requestFrame(() => {
      if (window.scrollY || engine.isScrolling || location.hash !== initialHash)
        return;
      const section = document.getElementById(initialHash.slice(1));
      if (!section) return;
      engine.resize();
      engine.scrollTo(section, { immediate: true });
    });
  listen(window, "popstate", () => engine.reset());
  listen(reduced, "change", () => engine.reset());
  return {
    travel,
    jump: (top) => engine.scrollTo(top, { immediate: true }),
    refresh: () => engine.resize(),
    subscribe: (handler) => onDispose(engine.on("scroll", handler)),
    get smooth() {
      return engine.isScrolling === "smooth";
    },
    get position() {
      return engine.isScrolling === "smooth"
        ? engine.animatedScroll
        : window.scrollY;
    },
  };
}
