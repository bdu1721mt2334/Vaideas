import { work } from "../data/projects";

function tilt(event) {
  if (
    !matchMedia("(prefers-reduced-motion: no-preference)")
      .matches
  )
    return;
  const card = event.currentTarget,
    rect = card.getBoundingClientRect(),
    art = card.firstElementChild;
  art.style.setProperty(
    "--x",
    ((event.clientY - rect.top) / rect.height - 0.5) * -6 + "deg",
  );
  art.style.setProperty(
    "--y",
    ((event.clientX - rect.left) / rect.width - 0.5) * 7 + "deg",
  );
}
function reset(event) {
  const style = event.currentTarget.firstElementChild.style;
  style.removeProperty("--x");
  style.removeProperty("--y");
}
export default function ProjectGrid({ filter, onSelect }) {
  const projects = filter
    ? work.filter((item) => filter === "All" || item[1] === filter)
    : [];
  return (
    <div className="grid" hidden={!filter}>
      {projects.map((item, index) => {
        const [title, category, image] = item;
        const poster = category === "Key art" || image === 135;
        return (
          <button
            key={image}
            className="card"
            style={{ animationDelay: (index % 2) * 0.09 + "s" }}
            onPointerDown={tilt}
            onPointerCancel={reset}
            onPointerMove={tilt}
            onPointerLeave={reset}
            onClick={() => onSelect(item)}
          >
            <span
              className={poster ? "art poster" : "art"}
              style={
                poster ? { "--print": "url(" + image + ".webp)" } : undefined
              }
            >
              <img loading="lazy" src={image + ".webp"} alt="" />
            </span>
            <span className="caption">
              <strong>{title}</strong>
              <small>{category}</small>
            </span>
          </button>
        );
      })}
    </div>
  );
}
