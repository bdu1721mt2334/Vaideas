export default function Music() {
  return (
    <>
      <section id="music" className="section">
        <div className="player">
          <span className="eyeline">Music & lyric videos</span>
          <h2>
            Sound on<em>.</em>
          </h2>
          <div
            className="playlist"
            role="group"
            aria-label="Select music video"
          >
            <button data-song="490" aria-pressed="true">
              Jujubee<small>Jailer</small>
            </button>
            <button data-song="497" aria-pressed="false">
              Thalavali<small>DeAr</small>
            </button>
            <button data-song="504" aria-pressed="false">
              K for Krishna<small>Guruvayoor Ambalanadayil</small>
            </button>
            <button data-song="596" aria-pressed="false">
              Paramporul Theme<small>Paramporul</small>
            </button>
          </div>
        </div>
        <div className="turntable">
          <div className="vinyl" aria-hidden="true"></div>
          <a className="musicSleeve" target="_blank" rel="noopener noreferrer">
            <img src="490.webp" alt="" loading="lazy" />
            <span className="play"></span>
            <strong>Watch on YouTube</strong>
          </a>
        </div>
      </section>
    </>
  );
}
