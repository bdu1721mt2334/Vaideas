import contact from "../data/contact";
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
export default function Contact() {
  const form = useRef(null);
  const pending = useRef(false);
  const submission = useRef(null);
  const [notice, setNotice] = useState("");
  const [sending, setSending] = useState(false);
  const [fallback, setFallback] = useState("");
  const [sent, setSent] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.duration);
    return () => clearTimeout(timer);
  }, [toast]);

  function notify(title, text, kind = "warning") {
    setToast({ title, text, kind, duration: kind === "success" ? 5000 : 7000 });
    setNotice("");
  }

  function edit() {
    if (pending.current) return;
    setSent(false);
    setToast(null);
    setNotice("");
    setFallback("");
  }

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

  async function submit(event) {
    event.preventDefault();
    if (pending.current || sent) return;
    const fields = Object.fromEntries(new FormData(form.current));
    const body = JSON.stringify(fields);
    // Reuse a request ID if the visitor retries after losing the response.
    if (submission.current?.body !== body) {
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      const id = Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
      submission.current = { id, body };
    }
    pending.current = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 32000);
    setSending(true);
    setToast(null);
    setFallback("");
    setNotice("Sending your enquiry…");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Enquiry-Id": submission.current.id,
        },
        body,
        keepalive: true,
        signal: controller.signal,
      });
      if (response.status === 400) {
        setNotice("Check your name, email, project brief and any mobile number you entered.");
        return;
      }
      if (response.status === 409) {
        notify("Already submitted", "This request was submitted earlier. Please check your inbox before trying again.");
        return;
      }
      if (response.status === 429) {
        const reason = await response.json().catch(() => ({}));
        if (reason.error === "daily_limit") {
          notify("Daily limit reached", "You’ve reached the limit of 3 enquiries for this email today. Try again after midnight IST.");
        } else {
          notify("Request limit reached", "This connection has reached its limit. Please wait 10 minutes before trying again.");
        }
        return;
      }
      if (response.status === 503) {
        setNotice("Online enquiries are unavailable. Copy your brief and email it to " + contact.email + ".");
        return;
      }
      const result = await response.json();
      if (!response.ok || typeof result.confirmed !== "boolean") throw new Error();
      submission.current = null;
      form.current.reset();
      setSent(true);
      notify(
        result.testMode ? "Test request sent" : "Request sent",
        result.testMode
          ? result.confirmed ? "Test complete. Both emails went to the test inbox." : "Test enquiry sent. Check the confirmation settings."
          : result.confirmed
            ? "Our experts will contact you soon."
            : "Your enquiry was sent. We couldn’t confirm the reply email, but you don’t need to resubmit.",
        result.confirmed ? "success" : "warning",
      );
    } catch {
      setNotice("We couldn’t confirm delivery. Copy your brief and email it to " + contact.email + ".");
    } finally {
      clearTimeout(timer);
      pending.current = false;
      setSending(false);
    }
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
        <form id="brief" ref={form} onSubmit={submit} onInput={edit} aria-busy={sending}>
          <label>
            Your name
            <input name="name" readOnly={sending} autoComplete="name" required maxLength="100" />
          </label>
          <label>
            Email
            <input
              name="email"
              readOnly={sending}
              type="email"
              autoComplete="email"
              required
              maxLength="180"
            />
          </label>
          <label>
            Mobile number
            <input
              name="mobile"
              readOnly={sending}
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
              readOnly={sending}
              rows="3"
              maxLength="1000"
              required
            ></textarea>
          </label>
          <input type="text" name="website" hidden tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <div className="briefActions">
            <button type="submit" className="solid" disabled={sending || sent}>
              {sending ? "Sending…" : sent ? "Sent" : "Send enquiry"}
            </button>
            <button type="button" id="copy" onClick={copy} disabled={sending || sent}>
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
      {toast && createPortal(
        <div className={"briefToast " + toast.kind} style={{ "--toast-duration": toast.duration + "ms" }}>
          <svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32">
            <circle cx="16" cy="16" r="15" fill="#fff" />
            <path d={toast.kind === "success" ? "M9 16.5l5 5 9-12" : "M16 9v9m0 5v.2"}
              stroke="var(--toast-color)" fill="none" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div role={toast.kind === "success" ? "status" : "alert"} aria-atomic="true">
            <strong>{toast.title}</strong>
            <span>{toast.text}</span>
          </div>
          <button type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18">
              <path d="M4 4l10 10M4 14L14 4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
          </button>
          <div className="briefCountdown" aria-hidden="true" />
        </div>,
        document.body,
      )}
    </>
  );
}
