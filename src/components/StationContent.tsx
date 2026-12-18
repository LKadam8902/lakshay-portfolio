import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Github,
  Image as ImageIcon,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import {
  EDUCATIONS,
  EXPERIENCES,
  GALLERY_IMAGES,
  MediaImage,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  StopId,
} from '../data/portfolio';

interface StationContentProps {
  stopId: StopId;
  onExpress: () => void;
  onHighlightCrystal: (color: 'cyan' | 'amber' | 'pink' | 'emerald' | null) => void;
}

export const StationContent: React.FC<StationContentProps> = ({
  stopId,
  onExpress,
  onHighlightCrystal,
}) => {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    google: true,
    'buildit-ai': true,
  });
  const [activeSkill, setActiveSkill] = useState<{
    name: string;
    context: string;
    color: 'cyan' | 'amber' | 'pink' | 'emerald';
  } | null>(null);
  const [lightboxImg, setLightboxImg] = useState<MediaImage | null>(null);

  const renderMediaStrip = (images?: MediaImage[]) => {
    if (!images || images.length === 0) return null;
    return (
      <div className="media-strip">
        {images.map((img, i) => (
          <button
            key={i}
            type="button"
            className="media-thumb-btn"
            onClick={() => setLightboxImg(img)}
            aria-label={img.caption || `Preview image ${i + 1}`}
          >
            <img src={img.src} alt={img.caption || `Preview ${i + 1}`} loading="lazy" />
          </button>
        ))}
      </div>
    );
  };

  const renderLightbox = () => {
    if (!lightboxImg) return null;
    return createPortal(
      <div
        className="lightbox-backdrop"
        role="dialog"
        aria-modal="true"
        onClick={() => setLightboxImg(null)}
      >
        <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="lightbox-close"
            aria-label="Close image preview"
            onClick={() => setLightboxImg(null)}
          >
            <X size={18} />
          </button>
          <img src={lightboxImg.src} alt={lightboxImg.caption || 'Preview'} />
          {lightboxImg.caption && (
            <p className="muted-copy" style={{ textAlign: 'center' }}>
              {lightboxImg.caption}
            </p>
          )}
        </div>
      </div>,
      document.body
    );
  };

  // Postcard state
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [postcardSent, setPostcardSent] = useState(false);

  const toggleExpand = (id: string) =>
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));

  if (stopId === 'home') {
    return (
      <>
        <div>
          <p className="kicker">{PROFILE.availability}</p>
          <p className="lead">{PROFILE.headline}</p>
        </div>
        <p className="muted-copy">{PROFILE.homeBio}</p>
        <div>
          <div className="skill-group-label" style={{ marginTop: 0 }}>
            Outside of code
          </div>
          <div className="chip-row">
            {PROFILE.interests.map((interest) => (
              <span key={interest} className="chip">
                {interest}
              </span>
            ))}
          </div>
        </div>
        <p className="muted-copy">
          Use the orbital departure board, the planet stops along the bottom, the arrow keys, or
          click any planet in space to pilot the spaceship.
        </p>
        <button type="button" className="btn-ghost" onClick={onExpress}>
          Express: 30-second version
        </button>
        <div className="hero-links" style={{ marginBottom: 0 }}>
          <button
            type="button"
            className="hero-link"
            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
            onClick={onExpress}
          >
            Résumé ↗
          </button>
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
      </>
    );
  }

  if (stopId === 'about') {
    return (
      <>
        <div>
          <p className="kicker">01 · MISSION BRIEFING</p>
          <p className="lead">{PROFILE.introHeadline}</p>
        </div>

        <div className="chip-row" style={{ marginTop: 0 }}>
          {PROFILE.introHighlights.map((tag) => (
            <span
              key={tag}
              className="chip"
              style={{
                borderColor: 'rgba(244, 207, 87, 0.45)',
                color: 'var(--sunflower-light)',
              }}
            >
              ✦ {tag}
            </span>
          ))}
        </div>

        <p className="muted-copy">{PROFILE.introParagraphs[0]}</p>
        <p className="muted-copy">{PROFILE.introParagraphs[1]}</p>

        <div className="stat-grid">
          {PROFILE.stats.map((s) => (
            <div key={s.label} className="stat-card">
              <div className="stat-val">{s.value}</div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-sub">{s.sub}</div>
            </div>
          ))}
        </div>

        <div className="item-card">
          <div className="skill-group-label" style={{ margin: 0 }}>
            Achievements
          </div>
          <ul className="bullet-list" style={{ marginTop: 2 }}>
            {PROFILE.achievements.map((ach, i) => (
              <li key={i}>{ach}</li>
            ))}
          </ul>
        </div>

        <a href={`mailto:${PROFILE.email}`} className="hero-link">
          Let&apos;s build something together →
        </a>
      </>
    );
  }

  if (stopId === 'experience') {
    return (
      <>
        <p className="kicker">02 · EXPERIENCE</p>
        {EXPERIENCES.map((exp) => {
          const isOpen = !!expandedIds[exp.id];
          return (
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

              <button
                type="button"
                className="disclosure-btn"
                aria-expanded={isOpen}
                onClick={() => toggleExpand(exp.id)}
              >
                {isOpen ? 'Hide mission log' : 'Read mission log'}
                {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>

              {isOpen && (
                <>
                  <ul className="bullet-list">
                    {exp.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                  {renderMediaStrip(exp.images)}
                  <div className="chip-row">
                    {exp.stack.map((tech) => (
                      <span key={tech} className="chip">
                        {tech}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          );
        })}
        {renderLightbox()}
      </>
    );
  }

  if (stopId === 'education') {
    return (
      <>
        <p className="kicker">03 · EDUCATION</p>
        {EDUCATIONS.map((edu) => (
          <div key={edu.id} className="item-card">
            <div className="item-head">
              <span className="item-badge">{edu.badge}</span>
              <span className="item-dates">{edu.dates}</span>
            </div>
            <h3 className="item-title">{edu.degree}</h3>
            <div className="item-sub">{edu.major}</div>
            <p className="muted-copy">
              {edu.institution} · {edu.location}
            </p>
            <div className="stat-card" style={{ marginTop: 6 }}>
              <div className="stat-val">{edu.scoreValue}</div>
              <div className="stat-label">{edu.scoreLabel}</div>
              <div className="stat-sub">{edu.scoreSub}</div>
            </div>
            {renderMediaStrip(edu.images)}
          </div>
        ))}
        {renderLightbox()}
      </>
    );
  }

  if (stopId === 'projects') {
    return (
      <>
        <p className="kicker">05 · SELECTED PROJECTS</p>
        {PROJECTS.map((proj) => {
          const isOpen = !!expandedIds[proj.id];
          return (
            <div key={proj.id} className="item-card">
              <div className="item-head">
                <h3 className="item-title">{proj.title}</h3>
                <div style={{ display: 'flex', gap: 10 }}>
                  {proj.liveUrl && (
                    <a
                      href={proj.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hero-link"
                      aria-label={`Open ${proj.title} live app`}
                    >
                      Live <ExternalLink size={12} style={{ display: 'inline' }} />
                    </a>
                  )}
                  <a
                    href={proj.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hero-link"
                    aria-label={`View ${proj.title} on GitHub`}
                  >
                    GitHub <Github size={12} style={{ display: 'inline' }} />
                  </a>
                </div>
              </div>

              <div className="item-sub">{proj.subtitle}</div>
              <p className="muted-copy">{proj.description}</p>

              <div className="chip-row">
                {proj.stack.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>

              {renderMediaStrip(proj.images)}

              <button
                type="button"
                className="disclosure-btn"
                aria-expanded={isOpen}
                onClick={() => toggleExpand(proj.id)}
              >
                {isOpen ? 'Hide architecture notes' : 'Read architecture notes'}
                {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>

              {isOpen && (
                <ul className="bullet-list">
                  {proj.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
        {renderLightbox()}
      </>
    );
  }

  if (stopId === 'skills') {
    return (
      <>
        <div>
          <p className="kicker">04 · TECHNICAL TOOLKIT</p>
          <p className="muted-copy">
            Pick a skill below to illuminate its crystal cluster in orbit around this planet.
          </p>
        </div>

        {activeSkill && (
          <div className="skill-context-banner">
            <Sparkles size={14} style={{ display: 'inline', marginRight: 6 }} />
            <strong>{activeSkill.name}</strong> — {activeSkill.context}
          </div>
        )}

        {SKILL_GROUPS.map((group) => (
          <div key={group.category}>
            <div className="skill-group-label">{group.category}</div>
            <div className="skill-pills">
              {group.items.map((item) => {
                const pressed = activeSkill?.name === item.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    className="skill-pill"
                    aria-pressed={pressed}
                    onClick={() => {
                      if (pressed) {
                        setActiveSkill(null);
                        onHighlightCrystal(null);
                      } else {
                        setActiveSkill({
                          name: item.name,
                          context: item.context,
                          color: group.crystalColor,
                        });
                        onHighlightCrystal(group.crystalColor);
                      }
                    }}
                  >
                    <span>◆</span>
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </>
    );
  }

  if (stopId === 'gallery') {
    return (
      <>
        <div>
          <p className="kicker">06 · GALLERY</p>
          <p className="muted-copy">
            Snapshots from life outside the terminal — travel, basketball, campus, and moments
            along the way.
          </p>
        </div>

        {GALLERY_IMAGES.length > 0 ? (
          <div className="gallery-grid">
            {GALLERY_IMAGES.map((img, i) => (
              <button
                key={i}
                type="button"
                className="media-thumb-btn"
                style={{ aspectRatio: '4 / 3' }}
                onClick={() => setLightboxImg(img)}
                aria-label={img.caption || `Gallery photo ${i + 1}`}
              >
                <img src={img.src} alt={img.caption || `Gallery ${i + 1}`} loading="lazy" />
              </button>
            ))}
          </div>
        ) : (
          <div className="gallery-grid">
            {[1, 2, 3, 4].map((slot) => (
              <div key={slot} className="gallery-slot">
                <ImageIcon size={20} />
                <span>Photo slot {slot}</span>
              </div>
            ))}
          </div>
        )}
        {renderLightbox()}
      </>
    );
  }

  // Contact
  return (
    <>
      <div>
        <p className="kicker">07 · HAVE A PROJECT IN MIND?</p>
        <p className="lead">Let&apos;s make it happen.</p>
        <p className="muted-copy" style={{ marginTop: 4 }}>
          {PROFILE.email} · {PROFILE.phone}
        </p>
      </div>

      <div className="hero-links" style={{ marginBottom: 4 }}>
        {PROFILE.links.map((l) => (
          <a
            key={l.label}
            href={l.href}
            target={l.href.startsWith('http') ? '_blank' : undefined}
            rel="noreferrer"
            className="hero-link"
          >
            {l.label} <ArrowUpRight size={13} style={{ display: 'inline' }} />
          </a>
        ))}
      </div>

      <div className="postcard-scene">
        <div className={`postcard-inner ${postcardSent ? 'flipped' : ''}`}>
          <form
            className="postcard-face"
            aria-hidden={postcardSent}
            onSubmit={(e) => {
              e.preventDefault();
              if (!senderName.trim() || !message.trim()) return;
              setPostcardSent(true);
            }}
          >
            <div className="field-group">
              <label className="field-label" htmlFor="pc-name">
                Your name
              </label>
              <input
                id="pc-name"
                className="field-input"
                placeholder="Commander / Recruiter"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                required
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="pc-email">
                Your email
              </label>
              <input
                id="pc-email"
                type="email"
                className="field-input"
                placeholder="you@domain.com"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="pc-msg">
                Transmission
              </label>
              <textarea
                id="pc-msg"
                className="field-textarea"
                placeholder="Tell me about what you're building…"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
              <Send size={15} />
              Send a space postcard
            </button>
          </form>

          <div className="postcard-face postcard-back" aria-hidden={!postcardSent}>
            <div className="airmail-stamp">TRANSMISSION LOGGED</div>
            <p className="lead" style={{ fontSize: 16 }}>
              Thanks, {senderName || 'traveller'}!
            </p>
            <p className="muted-copy">
              Your note is stamped. For an immediate reply, reach me directly at{' '}
              <a href={`mailto:${PROFILE.email}`} className="hero-link">
                {PROFILE.email}
              </a>
              .
            </p>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setPostcardSent(false);
                setMessage('');
              }}
            >
              Send another note
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
