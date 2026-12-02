import ParticleHuman from "./ParticleHuman";
import "./App.css";

function App() {
  return (
    <main className="site-shell">
      <header className="site-header">
        <a className="wordmark" href="#" aria-label="mi escqpe home">
          mi escqpe<span>.</span>
        </a>
        <nav className="site-nav" aria-label="Main navigation">
          <a href="#profile">PROFILE</a>
          <a href="#works">WORKS</a>
          <a href="#contact">CONTACT</a>
        </nav>
      </header>

      <section className="hero" aria-label="Introduction">
        <div className="hero-atmosphere" />
        <ParticleHuman />
        <div className="hero-copy">
          <p className="hero-kicker">EXISTENCE AND NOTHINGNESS</p>
          <h1>
            What makes us human
            <br />
            in the age of intelligence?
          </h1>
        </div>
        <a className="scroll-cue" href="#profile">
          <span>SCROLL TO EXPLORE</span>
          <span className="scroll-line" />
        </a>
      </section>

      <section id="profile" className="content-section">
        <p className="section-index">01 / PROFILE</p>
        <div className="section-body">
          <p className="section-overline">A CONTINUOUS EXPLORATION</p>
          <h2>Exploring<br />the unknown.</h2>
        </div>
      </section>

      <section id="works" className="content-section">
        <p className="section-index">02 / WORKS</p>
        <div className="section-body">
          <p className="section-overline">THOUGHT INTO FORM</p>
          <h2>Ideas into<br />reality.</h2>
        </div>
      </section>

      <section id="contact" className="content-section">
        <p className="section-index">03 / CONTACT</p>
        <div className="section-body">
          <p className="section-overline">OPEN TO THE UNKNOWN</p>
          <h2>Let's create<br />something new.</h2>
        </div>
      </section>

      <footer className="site-footer">
        <span>mi escqpe</span>
        <span>EXISTENCE / NOTHINGNESS</span>
      </footer>
    </main>
  );
}

export default App;
