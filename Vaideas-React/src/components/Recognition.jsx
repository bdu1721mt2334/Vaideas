export default function Recognition() {
  return (
    <>
      <section id="recognition" className="section">
        <h2>
          Recognition<em>.</em>
        </h2>
        <div className="wins">
          <button data-src="516">
            <span className="winArt">
              <img
                loading="lazy"
                src="516.webp"
                alt="Sounds from the World of Beast"
              />
            </span>
            <span className="eyeline">Beast &nbsp; / &nbsp; Trailer cut</span>
            <strong>AFAQ Digis</strong>
          </button>
          <button data-src="549">
            <span className="winArt">
              <img
                loading="lazy"
                src="549.webp"
                alt="Bru Coffee original show"
              />
            </span>
            <span className="eyeline">
              Bru Coffee &nbsp; / &nbsp; Original format
            </span>
            <strong>ET Brand Disruption</strong>
          </button>
        </div>
      </section>
    </>
  );
}
