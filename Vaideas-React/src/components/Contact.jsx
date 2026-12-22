import contact from "../data/contact";
import { useState, useRef } from "react";
export default function Contact() {
  const form = useRef(null);
  const [notice, setNotice] = useState(
    contact.demo
      ? "Add the studio’s address in your email app before sending."
      : "Review your draft in your email app before sending.",
  );
  const [fallback, setFallback] = useState("");
  function message() {
    const data = new FormData(form.current);
    const mobile = data.get("mobile").trim();
    return (
      "Hello Vaideas Works,\n\n" +
      data.get("project").trim() +
      "\n\n" +
      data.get("name").trim() +
      "\n" +
      data.get("email").trim() +
      (mobile ? "\nMobile: " + mobile : "")
    );
  }

  function draft(event) {
    event.preventDefault();
    setFallback("");
    window.location.href =
      "mailto:" +
      (contact.demo ? "" : contact.email) +
      "?subject=Vaideas%20Works%20project%20brief&body=" +
      encodeURIComponent(message());
    setNotice(
      contact.demo
        ? "Add the studio’s address to the draft. If your email app didn’t open, use Copy brief."
        : "If your email app didn’t open, use Copy brief.",
    );
  }
  async function copy() {
    if (!form.current.reportValidity()) return;
    const brief = message();
    try {
      await navigator.clipboard.writeText(brief);
      setFallback("");
      setNotice("Brief copied. Paste it into your email or message.");
    } catch {
      setFallback(brief);
      setNotice("Select and copy your brief below.");
    }
  }

  return (
    <>
      <section id="contact" className="section">
        <div>
          <h2>
            Let’s talk<em>.</em>
          </h2>
          <p>What story do you want to tell?</p>
        </div>
        <form id="brief" ref={form} onSubmit={draft}>
          <label>
            Your name
            <input name="name" autoComplete="name" required maxLength="100" />
          </label>
          <label>
            Email
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength="180"
            />
          </label>
          <label>
            Mobile number (optional)
            <input
              name="mobile"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength="30"
              pattern="[ ]*\+?(?:[ \(\)\-]*[0-9]){7,15}[ \)]*"
              title="Enter 7 to 15 digits, with an optional country code."
            />
          </label>
          <label>
            Tell us about your project
            <textarea
              name="project"
              rows="3"
              maxLength="1000"
              required
            ></textarea>
          </label>
          <div>
            <button type="submit" className="solid">
              Draft email
            </button>
            <button type="button" id="copy" onClick={copy}>
              Copy brief
            </button>
          </div>
          <div role="status" id="notice">
            {notice}
            {fallback && (
              <textarea
                readOnly
                aria-label="Brief to copy"
                value={fallback}
                ref={(el) => {
                  el?.select();
                }}
              />
            )}
          </div>
        </form>
      </section>
    </>
  );
}
