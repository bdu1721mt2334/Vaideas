import { useLayoutEffect, useState, useRef } from "react";
import { extraFilms, alternates } from "../data/projects";

function filmUrl(id) {
  return id.startsWith("https:") ? id : "https://www.youtube.com/watch?v=" + id;
}

function ProjectContent({ item, expanded, onToggle }) {
  const [title, category, cover, client, description, id] = item;
  const [photo, setPhoto] = useState(cover);
  const images = [cover, ...(alternates[cover] ?? [])];
  return (
    <div className="content">
      <div className="caseMedia">
        <button
          className="bigPhoto"
          aria-label="Toggle full image"
          aria-pressed={expanded}
          style={{ "--art": "url(" + photo + ".webp)" }}
          onClick={onToggle}
        >
          <img src={photo + ".webp"} alt={title + " artwork"} />
        </button>
        {images.length > 1 && (
          <div className="alternates">
            {images.map((image, index) => (
              <button
                key={image}
                aria-label={"View image " + (index + 1)}
                aria-pressed={image === photo}
                onClick={() => setPhoto(image)}
              >
                <img src={image + ".webp"} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="text">
        <small>
          {client}
          {id ? " / " + category : ""}
        </small>
        <h2 id="caseTitle">
          {title}
          <em>.</em>
        </h2>
        <p>{description}</p>
        {id && (
          <a
            className="film"
            href={filmUrl(id)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Watch on {id.startsWith("https:") ? "Google Drive" : "YouTube"}
          </a>
        )}
        {extraFilms[cover] && (
          <div className="clips">
            {extraFilms[cover].map((link, i) => (
              <a
                target="_blank"
                rel="noopener noreferrer"
                key={link}
                href={filmUrl(link)}
              >
                Film {i + 2}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
export default function ProjectDialog({ item, onClose }) {
  const dialog = useRef(null);
  const [expanded, setExpanded] = useState(false);
  useLayoutEffect(() => {
    if (!item) return;
    dialog.current.showModal();
    dialog.current.scrollTop = 0;
  }, [item]);
  return (
    <dialog
      ref={dialog}
      id="project"
      aria-labelledby="caseTitle"
      className={
        (item && !item[5] ? "posterView" : "") + (expanded ? " fullShot" : "")
      }
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current.close();
      }}
      onCancel={(e) => {
        if (expanded) {
          e.preventDefault();
          setExpanded(false);
        }
      }}
      onClose={() => {
        setExpanded(false);
        onClose();
      }}
    >
      <button
        className="close circle"
        aria-label="Close project"
        onClick={() => dialog.current.close()}
      />
      {item && (
        <ProjectContent
          key={item[2]}
          item={item}
          expanded={expanded}
          onToggle={() => setExpanded((value) => !value)}
        />
      )}
    </dialog>
  );
}
