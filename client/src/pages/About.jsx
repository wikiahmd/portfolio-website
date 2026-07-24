import useProfilePhoto from "../useProfilePhoto.js";
import { usePageMeta } from "../hooks.js";

const skills = [
  "HTML, CSS & JavaScript", "React", "Node.js & Express", "MySQL",
  "Creative Programming (p5.js)", "UI/UX Fundamentals",
  "2D/3D Design (Blender)", "Graphic Design", "AI Tools & Workflows",
];

export default function About() {
  usePageMeta("About", "About Wiqar Ahmed — Computer Science student at the University of London, graphic designer and web developer.");
  const photo = useProfilePhoto();
  return (
    <section className="section page-top about">
      <h2 className="section-title"><span className="mono accent">03.</span> About Me</h2>

      <div className="about-grid">
        <div>
          <p>
            I'm <strong>Wiqar Ahmed</strong>, a Computer Science student at the
            University of London (Beaconhouse International College, Islamabad)
            with hands-on experience in graphic design, creative programming and
            front-end web development.
          </p>
          <p>
            I currently design for my college's media team — creating digital and
            print assets for campus events and leading designer recruitment — while
            working towards professional certifications from Google, Microsoft and
            IBM in cybersecurity, cloud computing and IT support.
          </p>
          <p>
            I love blending design sense with technical skill, whether that's an
            audio visualizer in p5.js or a fully rendered 3D scene in Blender.
          </p>

          <h3>Skills</h3>
          <ul className="skills mono">
            {skills.map((s) => <li key={s}>▹ {s}</li>)}
          </ul>

          <h3>Education</h3>
          <div className="timeline">
            <div className="timeline-item">
              <span className="mono accent">2023 – Present</span>
              <strong>BSc (Hons) Computer Science</strong>
              <span className="muted">University of London — Beaconhouse International College, Islamabad</span>
            </div>
            <div className="timeline-item">
              <span className="mono accent">2021 – 2023</span>
              <strong>A Levels</strong>
              <span className="muted">The City School, Peshawar Campus</span>
            </div>
          </div>

          <h3>Experience</h3>
          <div className="timeline">
            <div className="timeline-item">
              <span className="mono accent">2023 – Present</span>
              <strong>Graphic Designer — Media Team</strong>
              <span className="muted">The Cafeteria Club, Beaconhouse International College</span>
            </div>
          </div>
        </div>

        <aside className="about-photo">
          <img src={photo.src} alt="Wiqar Ahmed" onError={photo.onError} />
          <div className="photo-fallback about-fallback" style={{ display: "none" }}>WA</div>
          <div className="contact-box">
            <h3>Get in touch</h3>
            <a href="mailto:wiqar0001@gmail.com">wiqar0001@gmail.com</a>
            <a href="https://github.com/wikiahmd" target="_blank" rel="noreferrer">github.com/wikiahmd</a>
            <a href="https://www.linkedin.com/in/wiqar-ahmed-62ba0526b/" target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
        </aside>
      </div>
    </section>
  );
}
