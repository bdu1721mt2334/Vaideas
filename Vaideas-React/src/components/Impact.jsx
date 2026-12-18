export default function Impact() {
  return (
    <>
      <section id="impact" className="section">
        <div className="awardImage">
          <canvas
            id="trophy"
            width="720"
            height="960"
            tabIndex="0"
            aria-label="Drag to rotate the Critics’ Choice trophy"
          ></canvas>
          <button id="turn">Drag to rotate</button>
        </div>
        <div className="impactCopy">
          <span className="eyeline">Critics’ Choice Awards 2026</span>
          <h2>
            Beyond the
            <br />
            red carpet<em>.</em>
          </h2>
          <p>
            For the Film Critics Guild, we took the awards from the stage to the
            audience’s feed. Here’s how far the show travelled.
          </p>
          <div className="stats">
            <div>
              <b data-number="20">20</b>M+<span>Digital impressions</span>
            </div>
            <div>
              <b data-number="10">10</b>M+<span>Accounts reached</span>
            </div>
            <div>
              <b data-number="1">1</b>M+<span>Audience engagements</span>
            </div>
            <div>
              <b data-number="200">200</b>+<span>Media mentions</span>
            </div>
          </div>
          <button className="solid" data-case="4">
            View campaign
          </button>
        </div>
      </section>
    </>
  );
}
