export default function Contact() {
  return (
    <section className="section page-top">
      <h1 className="section-title"><span className="mono accent" aria-hidden="true">05.</span> Get In Touch</h1>

      <div className="contact-grid">
        <div>
          <p className="contact-lead">
            I'm currently looking for internship and entry-level opportunities.
            Whether you have a question, a project idea, or just want to say hi —
            my inbox is always open.
          </p>
          <a className="btn primary contact-cta" href="mailto:wiqar0001@gmail.com">
            Say hello
          </a>
        </div>

        <dl className="contact-details">
          <div>
            <dt>Email</dt>
            <dd><a href="mailto:wiqar0001@gmail.com">wiqar0001@gmail.com</a></dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd><a href="tel:+923105557447">+92 310 5557447</a></dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>G-10 Markaz, Islamabad, Pakistan</dd>
          </div>
          <div>
            <dt>GitHub</dt>
            <dd>
              <a href="https://github.com/wikiahmd" target="_blank" rel="noreferrer">
                github.com/wikiahmd
              </a>
            </dd>
          </div>
          <div>
            <dt>LinkedIn</dt>
            <dd>
              <a href="https://www.linkedin.com/in/wiqar-ahmed-62ba0526b/" target="_blank" rel="noreferrer">
                Wiqar Ahmed
              </a>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
