import { useRef, useState, useEffect } from "react";
export default function Header() {
  const [open, setOpen] = useState(false);
  const header = useRef(null);
  useEffect(() => {
    header.current.classList.toggle("open", open);
    if (!open) return;
    function close(event) {
      if (
        event.type === "keydown"
          ? event.key === "Escape"
          : !event.target.closest(".menu")
      )
        setOpen(false);
    }
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <>
      <button id="ignite" aria-label="Skip Vaideas Works intro">
        <span>
          <img src="logo.webp" alt="Vaideas Works" />
          <canvas width="480" height="560"></canvas>
        </span>
      </button>
      <header ref={header}>
        <a href="#home" className="mark">
          <img src="logo.webp" alt="Vaideas Works" width="420" height="198" />
        </a>
        <nav id="links">
          <a href="#work">Our Work</a>
          <a href="#studio">About Us</a>
          <a href="#capabilities">Services</a>
        </nav>
        <a className="talk" href="#contact">
          Let’s talk
        </a>
        <button
          className="menu"
          aria-controls="links"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Toggle navigation"
        >
          <i></i>
          <i></i>
        </button>
      </header>
      <div id="progress"></div>
    </>
  );
}
