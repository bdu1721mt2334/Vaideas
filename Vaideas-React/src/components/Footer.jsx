import contact from "../data/contact";

function Detail({ href, children }) {
  return contact.demo || !href ? <span>{children}</span> : <a href={href}>{children}</a>;
}

export default function Footer() {
  return (
    <footer className="studioFooter">
      <div className="directory">
        <a href="#home" className="mark">
          <img src="logo.webp" alt="Vaideas Works" />
        </a>
        <div>
          <h3>Email</h3>
          <Detail href={"mailto:" + contact.email}>{contact.email}</Detail>
        </div>
        <div>
          <h3>Phone</h3>
          <Detail href={"tel:" + contact.phone.replace(/[^+0-9]/g, "")}>
            {contact.phone}
          </Detail>
        </div>
        <div>
          <h3>Social</h3>
          <div className="networks">
            {Object.entries(contact.social).map(([name, url]) => (
              <Detail key={name} href={url}>
                <svg
                  role="img"
                  aria-label={name}
                  viewBox="0 0 24 24"
                  width="23"
                  height="23"
                  fill="currentColor"
                >
                  <title>{name}</title>
                  {name === "Instagram" ? (
                    <g fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="2" width="20" height="20" rx="6" />
                      <circle cx="12" cy="12" r="4.6" />
                      <circle cx="18" cy="6" r=".5" />
                    </g>
                  ) : name === "LinkedIn" ? (
                    <path
                      fillRule="evenodd"
                      d="M3 1h18q2 0 2 2v18q0 2-2 2H3q-2 0-2-2V3q0-2 2-2M4 9v11h3V9zm1.5-5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 1 0 0-3.6M10 9v11h3v-6c0-3.1 4-3.3 4 0v6h3v-7c0-5.1-5-5.2-7-2.8V9z"
                    />
                  ) : (
                    <path
                      fillRule="evenodd"
                      d="M12 4c-10 0-11 .4-11 8s1 8 11 8 11-.4 11-8-1-8-11-8M10 8.5l6 3.5-6 3.5z"
                    />
                  )}
                </svg>
              </Detail>
            ))}
          </div>
        </div>
      </div>
      <div className="endCredits">
        <small>© Vaideas Works LLC</small>
        {contact.demo && <small>Sample contact details</small>}
        <a href="#home">Back to top ↑</a>
      </div>
    </footer>
  );
}
