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

      <section className="hero">
        <ParticleHuman />

        <div className="hero-copy">
          <h1 className="hero-title">
            What makes us human?
          </h1>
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