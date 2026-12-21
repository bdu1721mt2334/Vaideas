import BrandOrbit from "./BrandOrbit";
const covers = [
  ["production", "Vaideas Works", "The Playbook"],
  [312, "", "Unlocked"],
  [556, "Sony BBC Earth", "Earth Champion"],
  [135, "", "Airtel × SIIMA"],
];
const cameraImage = matchMedia("(max-width:760px)").matches ? "production-mobile.webp" : "production.webp";

export default function Opening() {
  return (
    <>
      <div id="home"></div>
      <div id="opening">
        <div className="stage">
          <section className="collection" aria-label="Studio highlights">
            <div className="case-area" aria-hidden="true">
              <div className="set">
                <div className="disc">
                  <div className="hub"></div>
                  <div className="stamp">VAIDEAS WORKS</div>
                  <span>THE PLAYBOOK</span>
                </div>
                <div className="stack">
                  {covers.map(([src, label, title], i) => (
                    <div key={src} className="sleeve">
                      <div className={i === 0 ? "face jacket" : "face"}>
                        <img
                          src={i === 0 ? cameraImage : src + ".webp"}
                          alt=""
                        />
                        <small>{label}</small>
                        <strong>
                          {title}
                          <em>.</em>
                        </strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="chapters">
              <article>
                <span>Vaideas Works</span>
                <h2>
                  From screen <br />
                  to stage<em>.</em>
                </h2>
                <p>
                  We’re an independent creative collective. Our stories start in
                  unexpected places, from an untouched film archive to a red
                  carpet at an awards show.
                </p>
                <button id="firstStory">Start with Jailer</button>
              </article>
              <article>
                <span>Jailer Unlocked &nbsp; / &nbsp; Sun NXT</span>
                <h2>
                  9,000 hours <br />
                  of footage<em>.</em>
                </h2>
                <p>
                  What did the audience miss when the cameras stopped rolling?
                  For Jailer’s first anniversary, we turned an archive of unseen
                  footage into a three-part documentary.
                </p>
                <button data-case="0">View project</button>
              </article>
              <article>
                <span>Earth Champion &nbsp; / &nbsp; Sony BBC Earth</span>
                <h2>
                  Four minutes <br />
                  of rap<em>.</em>
                </h2>
                <p>
                  Some stories took us beyond the reach of a film crew. We
                  paired illustration with rap to tell the story of a man who
                  grew a forest.
                </p>
                <button data-case="2">View project</button>
              </article>
              <article>
                <span>Airtel WiFi &nbsp; / &nbsp; SIIMA</span>
                <h2>
                  One moment <br />
                  in slow motion<em>.</em>
                </h2>
                <p>
                  On the red carpet, a robotic camera caught each guest in a
                  split second. Slowing it down gave them a film of their own to
                  share.
                </p>
                <button data-case="1">View project</button>
              </article>
            </div>
            <div className="chapterControls">
              <div className="ticks" role="group" aria-label="Featured stories">
                {covers.map(([src, label, title]) => (
                  <button key={src} aria-label={title} />
                ))}
              </div>
              <a href="#work">Enter gallery</a>
            </div>
          </section>
          <div className="filmGate" aria-hidden="true">
            <canvas id="ribbon" />
            <div className="filmBackup" hidden>
              {[490, 263, 563, 516, 530, 150].map((id) => (
                <img src={id + ".webp"} alt="" key={id} loading="lazy" />
              ))}
            </div>
          </div>
          <section className="hero" aria-label="Vaideas Works showreel">
            <div className="depth">
              <div className="lens">
                <div className="shots">
                  <img
                    className="familyPoster current"
                    src="104.webp"
                    fetchPriority="high"
                    alt="Family Oda Fun Ah Paaru Kanna"
                  />
                  <img src="live.webp" fetchPriority="low" alt="" />
                  <div className="brandScene" />
                </div>
              </div>
            </div>
            <canvas id="dust" aria-hidden="true"></canvas>
            <div className="vignette"></div>
            <div className="light"></div>
            <BrandOrbit />
<div className="copy">
              <div className="serviceLine">
                <i />
                <span>Film production</span>
              </div>
              <h1 aria-live="polite">
                <span>
                  <b>Stories in</b>
                </span>
                <span>
                  <b>
                    <strong>Motion</strong>
                    <em>.</em>
                  </b>
                </span>
              </h1>
              <button id="show">
                <span className="play"></span>
                <span>Play showreel</span>
                <small>00:24</small>
              </button>
            </div>
            <div className="heroBar">
              <button id="sound" aria-pressed="false">
                <span className="bars" aria-hidden="true">
                  <i></i>
                  <i></i>
                  <i></i>
                  <i></i>
                  <i></i>
                  <i></i>
                  <i></i>
                </span>
                <span>Sound off</span>
              </button>
              <a className="explore" href="#stories">
                <i></i>Scroll to explore
              </a>
              <div className="sceneNav">
                <span className="count" aria-live="polite">
                  01
                </span>
                <div className="rail">
                  <div></div>
                </div>
                <span className="total">03</span>
                <button
                  className="prev circle"
                  aria-label="Previous scene"
                ></button>
                <button
                  className="next circle"
                  aria-label="Next scene"
                ></button>
              </div>
            </div>
          </section>
        </div>
        <div id="stories"></div>
        <div id="work"></div>
      </div>
    </>
  );
}
