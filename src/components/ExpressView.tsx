import React from 'react';
import { ArrowLeft, ExternalLink, Github, Printer } from 'lucide-react';
import {
  EDUCATIONS,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from '../data/portfolio';

interface ExpressViewProps {
  onBackToSpace: () => void;
}

export const ExpressView: React.FC<ExpressViewProps> = ({ onBackToSpace }) => {
  return (
    <main className="express-page">
      <header className="express-header">
        <p className="kicker">
          {PROFILE.role} · {PROFILE.location}
        </p>
        <h1>{PROFILE.name}</h1>
        <p className="lead" style={{ marginBottom: 14 }}>
          {PROFILE.headline} {PROFILE.tagline}
        </p>
        <div className="hero-links" style={{ marginBottom: 20 }}>
          {PROFILE.links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target={l.href.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
              className="hero-link"
            >
              {l.label} ↗
            </a>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }} className="no-print">
          <button type="button" className="btn-primary" onClick={onBackToSpace}>
            <ArrowLeft size={16} />
            Back to the galaxy
          </button>
          <button type="button" className="btn-ghost" onClick={() => window.print()}>
            <Printer size={16} />
            Print
          </button>
        </div>
      </header>

      <nav className="express-toc no-print" aria-label="Section contents">
        <a href="#exp-about">01 Introduction</a>
        <a href="#exp-experience">02 Experience</a>
        <a href="#exp-education">03 Education</a>
        <a href="#exp-skills">04 Technical toolkit</a>
        <a href="#exp-projects">05 Selected projects</a>
        <a href="#exp-contact">06 Contact</a>
      </nav>

      <section id="exp-about" className="express-section">
        <h2>01 · Introduction</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p className="lead">{PROFILE.introHeadline}</p>
          {PROFILE.introParagraphs.map((p, i) => (
            <p key={i} className="muted-copy">
              {p}
            </p>
          ))}
        </div>
        <div className="stat-grid" style={{ marginTop: 18 }}>
          {PROFILE.stats.map((s) => (
            <div key={s.label} className="stat-card">
              <div className="stat-val">{s.value}</div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-sub">{s.sub}</div>
            </div>
          ))}
        </div>
        <div className="item-card" style={{ marginTop: 14 }}>
          <div className="skill-group-label" style={{ margin: 0 }}>
            Achievements
          </div>
          <ul className="bullet-list" style={{ marginTop: 2 }}>
            {PROFILE.achievements.map((ach, i) => (
              <li key={i}>{ach}</li>
            ))}
          </ul>
        </div>
      </section>

      <section id="exp-experience" className="express-section">
        <h2>02 · Experience</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {EXPERIENCES.map((exp) => (
            <div key={exp.id} className="item-card">
              <div className="item-head">
                <span className="item-badge">{exp.badge}</span>
                <span className="item-dates">{exp.dates}</span>
              </div>
              <h3 className="item-title">{exp.role}</h3>
              <div className="item-sub">
                {exp.company} · {exp.location}
              </div>
              <p className="muted-copy">{exp.summary}</p>
              <ul className="bullet-list">
                {exp.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
              <div className="chip-row">
                {exp.stack.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="exp-education" className="express-section">
        <h2>03 · Education</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {EDUCATIONS.map((edu) => (
            <div key={edu.id} className="item-card">
              <div className="item-head">
                <span className="item-badge">{edu.badge}</span>
                <span className="item-dates">{edu.dates}</span>
              </div>
              <h3 className="item-title">
                {edu.degree} — {edu.major}
              </h3>
              <div className="item-sub">
                {edu.institution} · {edu.location}
              </div>
              <p className="muted-copy">
                {edu.scoreLabel}: {edu.scoreValue}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="exp-skills" className="express-section">
        <h2>04 · Technical toolkit</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {SKILL_GROUPS.map((g) => (
            <div key={g.category}>
              <div className="skill-group-label">{g.category}</div>
              <div className="chip-row">
                {g.items.map((item) => (
                  <span key={item.name} className="chip">
                    {item.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="exp-projects" className="express-section">
        <h2>05 · Selected projects</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {PROJECTS.map((proj) => (
            <div key={proj.id} className="item-card">
              <div className="item-head">
                <h3 className="item-title">{proj.title}</h3>
                <div style={{ display: 'flex', gap: 12 }}>
                  {proj.liveUrl && (
                    <a href={proj.liveUrl} target="_blank" rel="noreferrer" className="hero-link">
                      Live <ExternalLink size={12} style={{ display: 'inline' }} />
                    </a>
                  )}
                  <a href={proj.githubUrl} target="_blank" rel="noreferrer" className="hero-link">
                    GitHub <Github size={12} style={{ display: 'inline' }} />
                  </a>
                </div>
              </div>
              <div className="item-sub">{proj.subtitle}</div>
              <p className="muted-copy">{proj.description}</p>
              {proj.images && proj.images.length > 0 && (
                <div className="media-strip">
                  {proj.images.map((img, i) => (
                    <a
                      key={i}
                      href={proj.liveUrl || proj.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="media-thumb-btn"
                      aria-label={img.caption || proj.title}
                    >
                      <img src={img.src} alt={img.caption || proj.title} loading="lazy" />
                    </a>
                  ))}
                </div>
              )}
              <ul className="bullet-list">
                {proj.highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
              <div className="chip-row">
                {proj.stack.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="exp-contact" className="express-section" style={{ borderBottom: 'none' }}>
        <h2>06 · Contact</h2>
        <p className="lead" style={{ marginBottom: 6 }}>
          Have a project in mind? Let&apos;s make it happen.
        </p>
        <p className="muted-copy" style={{ marginBottom: 14 }}>
          {PROFILE.email} · {PROFILE.phone}
        </p>
        <div className="hero-links">
          {PROFILE.links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target={l.href.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
              className="hero-link"
            >
              {l.label} ↗
            </a>
          ))}
        </div>
        <p className="muted-copy" style={{ marginTop: 24, fontSize: 12 }}>
          © 2026 LAKSHAY KADAM · DESIGNED &amp; BUILT WITH CARE
        </p>
      </section>
    </main>
  );
};
