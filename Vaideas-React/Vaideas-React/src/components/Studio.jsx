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
              Vaidhya leads the storytelling, Pradeesh Raj brings it to the
              stage and Sathish helps it reach an audience online.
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
      </section>
    </>
  );
}
