import ProjectGrid from "./ProjectGrid";
export default function Gallery({ filter, onSelect }) {
  return (
    <>
      <section id="exhibition" aria-label="Project gallery">
        <div className="galleryStage">
          <div className="museum">
            <canvas
              id="room"
              aria-label="3D project gallery. Scroll to travel or select a print to see it up close."
            ></canvas>
            <div className="curtain"></div>
            <button className="printPrompt" tabIndex={-1}>
              <span>Open print</span>
            </button>
            <div className="lastFrame" hidden>
              <img src="logo.webp" alt="Vaideas Works" />
              <h2>
                Nandri<em>.</em>
                <br />
                Vanakkam<em>.</em>
              </h2>
              <div>
                <button id="replay">Replay gallery</button>
                <a className="solid" href="#recognition">
                  See recognition
                </a>
              </div>
            </div>
          </div>
          <div className="tourTop">
            <h2>
              Project gallery<em>.</em>
            </h2>
            <div className="filters" role="group" aria-label="Filter projects">
              <button aria-pressed="true">All</button>
              <button aria-pressed="false">Film & OTT</button>
              <button aria-pressed="false">Brands</button>
              <button aria-pressed="false">Live</button>
              <button aria-pressed="false">Key art</button>
              <button aria-pressed="false">Music</button>
            </div>
            <div className="views" role="group" aria-label="Project layout">
              <button aria-pressed="true">Gallery</button>
              <button aria-pressed="false">Grid</button>
            </div>
          </div>
          <div className="inspection" hidden>
            <button id="leave">Back to gallery</button>
            <strong></strong>
            <button className="solid" id="moreInfo">
              View project
            </button>
          </div>
          <div className="tourBar">
            <div className="tourTools">
              <button id="run" aria-pressed="false">
                Play tour
              </button>
              <a href="#recognition">Skip gallery</a>
            </div>
            <div className="tourCtrl">
              <button
                className="prev circle"
                aria-label="Previous project"
              ></button>
              <button id="currentWork">
                <span></span>
                <strong></strong>
                <small>View project</small>
              </button>
              <button
                className="next circle"
                aria-label="Next project"
              ></button>
            </div>
            <div className="travel">Scroll to move</div>
          </div>
        </div>
        <ProjectGrid filter={filter} onSelect={onSelect} />
      </section>
    </>
  );
}
