import React from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

export default function LandingPage() {
  return (
    <div className="landing-page">
      <nav className="landing-nav">
        <div className="landing-logo">
          <div className="landing-logo-icon">💻</div>
          <span className="landing-logo-text">Sekolah Informatika</span>
        </div>
        <div className="landing-nav-actions">
          <Link to="/login" className="btn btn-primary landing-btn">Login ke Dashboard</Link>
        </div>
      </nav>

      <main className="landing-hero">
        <div className="landing-hero-content">
          <div className="badge badge-accent landing-badge">Penerimaan Mahasiswa Baru 2026/2027</div>
          <h1 className="landing-title">
            Mencetak Generasi <span>Digital</span> Masa Depan
          </h1>
          <p className="landing-subtitle">
            Selamat datang di Sekolah Informatika. Kami berdedikasi untuk memberikan pendidikan berkualitas tinggi di bidang teknologi informasi dan mencetak profesional yang siap menghadapi tantangan global.
          </p>
          <div className="landing-actions">
            <Link to="/login" className="btn btn-primary btn-lg landing-cta">Masuk Sekarang</Link>
            <a href="#about" className="btn btn-secondary btn-lg">Pelajari Lebih Lanjut</a>
          </div>
        </div>
        
        <div className="landing-hero-visual">
          <div className="landing-glass-card">
            <div className="glass-header">
              <div className="glass-dot red"></div>
              <div className="glass-dot yellow"></div>
              <div className="glass-dot green"></div>
            </div>
            <pre className="glass-code">
              <code>
<span className="code-keyword">const</span> <span className="code-variable">student</span> = {'{'}{'\n'}
  <span className="code-property">name</span>: <span className="code-string">"Future Developer"</span>,{'\n'}
  <span className="code-property">skills</span>: [<span className="code-string">"React"</span>, <span className="code-string">"TypeScript"</span>, <span className="code-string">"Java"</span>],{'\n'}
  <span className="code-property">status</span>: <span className="code-string">"Ready for Industry"</span>{'\n'}
{'}'};{'\n'}
{'\n'}
<span className="code-function">initializeJourney</span>(student);
              </code>
            </pre>
          </div>
        </div>
      </main>
      
      <div className="landing-features" id="about">
        <div className="feature-card">
          <div className="feature-icon">🚀</div>
          <h3>Kurikulum Modern</h3>
          <p>Materi pembelajaran disesuaikan dengan kebutuhan industri teknologi terkini.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">👨‍🏫</div>
          <h3>Dosen Praktisi</h3>
          <p>Belajar langsung dari para ahli dan praktisi yang berpengalaman di bidangnya.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🎓</div>
          <h3>Fasilitas Lengkap</h3>
          <p>Laboratorium komputer berstandar industri dengan koneksi internet berkecepatan tinggi.</p>
        </div>
      </div>
    </div>
  );
}
