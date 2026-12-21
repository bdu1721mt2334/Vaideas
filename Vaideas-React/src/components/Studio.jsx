export default function Studio() {
  return (
    <>
      <section className="section studio" id="studio">
        <div className="intro">
          <h2>
            Behind the
            <br /> stories<em>.</em>
          </h2>
          <div>
            <p>Meet the people behind the films, campaigns and live shows.</p>
            <p>
              Vaidhya leads the storytelling, Peer shapes the visual direction,
              Pradeesh Raj brings the stories to the stage and Sathish helps them reach an audience online.
            </p>
          </div>
        </div>
        <div className="team">
          <figure>
            <img loading="lazy" src="54.webp" alt="Vaidhya" />
            <figcaption>
              <h3>Vaidhya</h3>Founder & Filmmaker
            </figcaption>
          </figure>
          <figure>
            <img loading="lazy" src="62.webp" alt="Pradeesh Raj" />
            <figcaption>
              <h3>Pradeesh Raj</h3>Show Direction & Event Production
            </figcaption>
          </figure>
          <figure>
            <img loading="lazy" src="69.webp" alt="Sathish" />
            <figcaption>
              <h3>Sathish</h3>Social Media & Digital Growth
            </figcaption>
          </figure>
        </div>
        <article className="artProfile" aria-labelledby="peer-name">
          <figure>
            <img
              loading="lazy"
              decoding="async"
              width="1083"
              height="1452"
              src="peer.webp"
              alt="Peer"
            />
            <figcaption>
              <h3 id="peer-name">Peer</h3>
              Creative Director – Art
            </figcaption>
          </figure>
          <blockquote>
            <p>I ink, therefore I am<em>.</em></p>
            <p>
              I am a BFA graduate who began my career in publicity design.
              I accidentally stepped into the world of design and never really
              left it. What started as a role quickly turned into a way of thinking.
            </p>
            <p>
              Over time, design moved from being what I do to how I see, observe,
              and respond to everything around me.
            </p>
          </blockquote>
        </article>
      </section>
    </>
  );
}
