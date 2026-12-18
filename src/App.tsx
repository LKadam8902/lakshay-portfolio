import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Compass,
  FileText,
  FolderGit2,
  Github,
  GraduationCap,
  Home,
  Image,
  Mail,
  Orbit,
  Rocket,
  RotateCcw,
  Sparkles,
  User,
} from 'lucide-react';
import { PROFILE, STOPS, StopId } from './data/portfolio';
import { ProjectedLabel, SpaceWorld } from './scene/SpaceWorld';
import { SolariBoard } from './components/SolariBoard';
import { StationContent } from './components/StationContent';
import { ExpressView } from './components/ExpressView';

const STOP_ICONS: Record<StopId, React.ReactNode> = {
  home: <Home size={16} />,
  about: <User size={16} />,
  experience: <Briefcase size={16} />,
  education: <GraduationCap size={16} />,
  projects: <FolderGit2 size={16} />,
  skills: <Sparkles size={16} />,
  gallery: <Image size={16} />,
  contact: <Mail size={16} />,
};

export function App() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<SpaceWorld | null>(null);

  const [loadPct, setLoadPct] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const [view, setView] = useState<'hero' | 'journey' | 'express'>(() =>
    window.location.hash === '#/text' ? 'express' : 'hero'
  );
  const [activeStop, setActiveStop] = useState<StopId>('home');
  const [cardOpen, setCardOpen] = useState(true);
  const [sheetExpanded, setSheetExpanded] = useState(false);
  const [dragHeightVh, setDragHeightVh] = useState<number | null>(null);
  const dragStartRef = useRef<{ y: number; startVh: number; moved: boolean } | null>(null);
  const [cockpitMode, setCockpitMode] = useState(false);
  const [cruising, setCruising] = useState(false);
  const [visited, setVisited] = useState<Set<StopId>>(() => new Set(['home']));
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);
  const [imgError, setImgError] = useState(false);

  // Brief orbital loader animation
  useEffect(() => {
    const start = performance.now();
    const duration = 650;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setLoadPct(Math.round(p * 100));
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setLoaded(true), 120);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Toggle html & body class for Express scroll mode
  useEffect(() => {
    if (view === 'express') {
      document.documentElement.classList.add('express-mode');
      document.body.classList.add('express-mode');
      window.scrollTo(0, 0);
    } else {
      document.documentElement.classList.remove('express-mode');
      document.body.classList.remove('express-mode');
    }
  }, [view]);

  const navigateToStop = useCallback((stopId: StopId) => {
    setView('journey');
    setCockpitMode(false);
    setCruising(false);
    setActiveStop(stopId);
    setCardOpen(true);
    setVisited((prev) => new Set(prev).add(stopId));
    window.history.replaceState(null, '', `#/${stopId}`);

    if (worldRef.current) {
      worldRef.current.setMode('station');
      worldRef.current.flyToStop(stopId);
      if (stopId !== 'skills') {
        worldRef.current.setHighlightedCrystal(null);
      }
    }
  }, []);

  // Mount Three.js SpaceWorld
  useEffect(() => {
    if (view === 'express' || !stageRef.current) return;

    const world = new SpaceWorld(stageRef.current, {
      onSelectStop: (id) => navigateToStop(id),
      onLabelsUpdate: (next) => setLabels(next),
    });
    worldRef.current = world;

    if (view === 'hero') {
      world.setMode('hero');
    } else {
      world.setMode(cockpitMode ? 'cockpit' : 'station');
      world.flyToStop(activeStop);
    }

    return () => {
      world.dispose();
      worldRef.current = null;
    };
    // Only re-create 3D world when switching in/out of express view
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view === 'express']);

  // Keyboard arrow navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (view !== 'journey') return;
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      const idx = STOPS.findIndex((s) => s.id === activeStop);
      if (e.key === 'ArrowRight') {
        navigateToStop(STOPS[(idx + 1) % STOPS.length].id);
      } else if (e.key === 'ArrowLeft') {
        navigateToStop(STOPS[(idx - 1 + STOPS.length) % STOPS.length].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view, activeStop, navigateToStop]);

  const activeIdx = STOPS.findIndex((s) => s.id === activeStop);
  const currentStop = STOPS[activeIdx];
  const nextStop = STOPS[(activeIdx + 1) % STOPS.length];
  const prevStop = STOPS[(activeIdx - 1 + STOPS.length) % STOPS.length];

  const handleToggleCockpit = () => {
    const next = !cockpitMode;
    setCockpitMode(next);
    setCardOpen(!next);
    if (worldRef.current) {
      worldRef.current.setMode(next ? 'cockpit' : 'station');
      if (!next) {
        worldRef.current.setCruising(false);
        setCruising(false);
      }
    }
  };

  const handleToggleCruise = () => {
    const next = !cruising;
    setCruising(next);
    worldRef.current?.setCruising(next);
  };

  const handleReset = () => {
    setCockpitMode(false);
    setCruising(false);
    setView('hero');
    window.history.replaceState(null, '', '#/');
    worldRef.current?.setMode('hero');
    worldRef.current?.flyToStop('home');
  };

  const openExpress = () => {
    setView('express');
    window.history.replaceState(null, '', '#/text');
  };

  const backToGalaxy = () => {
    setView('hero');
    window.history.replaceState(null, '', '#/');
  };

  return (
    <>
      {/* Orbital Loading Overlay */}
      <div className={`loader-overlay ${loaded ? 'done' : ''}`} aria-hidden={loaded}>
        <div className="loader-ring">
          <svg viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke="rgba(244, 227, 194, 0.14)"
              strokeWidth="4"
              strokeDasharray="6 6"
            />
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke="#E3B04B"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={326.7}
              strokeDashoffset={326.7 * (1 - loadPct / 100)}
            />
          </svg>
          <div className="loader-pct">{loadPct}%</div>
        </div>
        <div className="loader-label">Plotting orbital trajectory…</div>
      </div>

      {/* Persistent Top Corner Chrome */}
      <div className="top-chrome">
        <div style={{ display: 'flex', gap: 8, pointerEvents: 'auto' }}>
          <button
            type="button"
            className="chrome-pill glass-pill"
            onClick={openExpress}
          >
            <FileText size={16} />
            Résumé
          </button>
          <a
            href="https://github.com/LKadam8902/"
            target="_blank"
            rel="noreferrer"
            className="chrome-pill glass-pill"
          >
            <Github size={16} />
            GitHub
          </a>
        </div>
        <button
          type="button"
          className="chrome-pill glass-pill"
          onClick={() => navigateToStop('contact')}
        >
          <Mail size={16} />
          Contact
        </button>
      </div>

      {view === 'express' ? (
        <ExpressView onBackToSpace={backToGalaxy} />
      ) : (
        <>
          {/* Fullscreen 3D Space Canvas */}
          <div ref={stageRef} className="canvas-stage" />

          {/* Projected 3D Planet Labels */}
          {!cockpitMode && (
            <div className="planet-labels-layer">
              {labels.map(
                (lbl) =>
                  lbl.visible && (
                    <div
                      key={lbl.id}
                      className={`planet-label-pill ${
                        view === 'journey' && activeStop === lbl.id ? 'active' : ''
                      }`}
                      style={{ left: lbl.x, top: lbl.y }}
                    >
                      {lbl.label}
                    </div>
                  )
              )}
            </div>
          )}

          {/* Hero Overlay */}
          {view === 'hero' && (
            <div className="hero-backdrop">
              <div className="hero-card glass">
                <div className="hero-portrait-wrap">
                  {!imgError ? (
                    <img
                      src={PROFILE.portraitUrl}
                      alt={PROFILE.name}
                      className="hero-portrait"
                      onError={() => setImgError(true)}
                    />
                  ) : (
                    <div className="hero-portrait-fallback">{PROFILE.monogram}</div>
                  )}
                </div>

                <div>
                  <div className="hero-availability">
                    <span className="hero-dot" />
                    {PROFILE.availability}
                  </div>
                  <h1 className="hero-name">{PROFILE.name}</h1>
                  <p className="hero-tagline">
                    {PROFILE.role} · {PROFILE.location}. {PROFILE.tagline}
                  </p>
                  <div className="hero-links">
                    <button
                      type="button"
                      className="hero-link"
                      style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                      onClick={openExpress}
                    >
                      Résumé
                    </button>
                    {PROFILE.links.map((l) => (
                      <a
                        key={l.label}
                        href={l.href}
                        target={l.href.startsWith('http') ? '_blank' : undefined}
                        rel="noreferrer"
                        className="hero-link"
                      >
                        {l.label}
                      </a>
                    ))}
                  </div>
                  <div className="hero-actions">
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => navigateToStop('home')}
                    >
                      <Rocket size={17} />
                      Launch spaceship
                      <ArrowRight size={17} />
                    </button>
                    <button type="button" className="btn-ghost" onClick={openExpress}>
                      Express: 30-second version
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Journey HUD */}
          {view === 'journey' && (
            <>
              <SolariBoard
                nowText={currentStop.boardTitle}
                nextText={nextStop.boardTitle}
                shifted={cardOpen && !cockpitMode}
                onPrev={() => navigateToStop(prevStop.id)}
                onNext={() => navigateToStop(nextStop.id)}
                onOpenCard={() => {
                  setCockpitMode(false);
                  worldRef.current?.setMode('station');
                  setCardOpen(true);
                }}
              />

              {/* Station Detail Card */}
              {cardOpen && !cockpitMode && (
                <aside
                  className={`station-dock glass ${sheetExpanded ? 'expanded' : ''} ${
                    dragHeightVh !== null ? 'dragging' : ''
                  }`}
                  style={
                    dragHeightVh !== null ? { height: `${dragHeightVh}dvh` } : undefined
                  }
                  aria-label={`${currentStop.planetName} details`}
                >
                  <button
                    type="button"
                    className="sheet-grabber"
                    aria-label="Drag or tap to resize section"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      dragStartRef.current = {
                        y: e.clientY,
                        startVh: sheetExpanded ? 72 : 45,
                        moved: false,
                      };
                    }}
                    onPointerMove={(e) => {
                      const d = dragStartRef.current;
                      if (!d) return;
                      const dy = d.y - e.clientY;
                      if (Math.abs(dy) > 4) d.moved = true;
                      const deltaVh = (dy / window.innerHeight) * 100;
                      const nextVh = Math.min(82, Math.max(32, d.startVh + deltaVh));
                      setDragHeightVh(nextVh);
                    }}
                    onPointerUp={(e) => {
                      const d = dragStartRef.current;
                      if (!d) return;
                      const dy = d.y - e.clientY;
                      if (d.moved) {
                        if (dy > 30) setSheetExpanded(true);
                        else if (dy < -30) setSheetExpanded(false);
                        else setSheetExpanded((dragHeightVh ?? 45) > 58);
                      } else {
                        setSheetExpanded((s) => !s);
                      }
                      dragStartRef.current = null;
                      setDragHeightVh(null);
                    }}
                    onPointerCancel={() => {
                      dragStartRef.current = null;
                      setDragHeightVh(null);
                    }}
                  />
                  <div
                    className="station-header"
                    onPointerDown={(e) => {
                      if ((e.target as HTMLElement).closest('button')) return;
                      if (window.innerWidth > 860) return;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      dragStartRef.current = {
                        y: e.clientY,
                        startVh: sheetExpanded ? 72 : 45,
                        moved: false,
                      };
                    }}
                    onPointerMove={(e) => {
                      const d = dragStartRef.current;
                      if (!d || window.innerWidth > 860) return;
                      const dy = d.y - e.clientY;
                      if (Math.abs(dy) > 4) d.moved = true;
                      const deltaVh = (dy / window.innerHeight) * 100;
                      const nextVh = Math.min(82, Math.max(32, d.startVh + deltaVh));
                      setDragHeightVh(nextVh);
                    }}
                    onPointerUp={(e) => {
                      const d = dragStartRef.current;
                      if (!d || window.innerWidth > 860) return;
                      const dy = d.y - e.clientY;
                      if (d.moved) {
                        if (dy > 30) setSheetExpanded(true);
                        else if (dy < -30) setSheetExpanded(false);
                        else setSheetExpanded((dragHeightVh ?? 45) > 58);
                      }
                      dragStartRef.current = null;
                      setDragHeightVh(null);
                    }}
                    onPointerCancel={() => {
                      dragStartRef.current = null;
                      setDragHeightVh(null);
                    }}
                  >
                    <div>
                      <h2 className="station-title">{currentStop.planetName}</h2>
                      <span className="station-sector">{currentStop.sector}</span>
                    </div>
                    <button
                      type="button"
                      className="mobile-expand-btn"
                      aria-expanded={sheetExpanded}
                      aria-label={sheetExpanded ? 'Collapse section' : 'Expand section'}
                      onClick={() => setSheetExpanded((s) => !s)}
                    >
                      <span>{sheetExpanded ? 'Less' : 'Expand'}</span>
                      {sheetExpanded ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
                    </button>
                  </div>

                  <div className="station-body">
                    <StationContent
                      stopId={activeStop}
                      onExpress={openExpress}
                      onHighlightCrystal={(c) => worldRef.current?.setHighlightedCrystal(c)}
                    />
                  </div>

                  <div className="station-footer">
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => navigateToStop(nextStop.id)}
                    >
                      Fly to {nextStop.planetName} →
                    </button>
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => setCardOpen(false)}
                    >
                      Close
                    </button>
                  </div>
                </aside>
              )}

              {/* Bottom Navigation Dock OR Cockpit HUD */}
              {cockpitMode ? (
                <div className="cockpit-bar glass-pill">
                  <button type="button" className="btn-ghost" onClick={handleToggleCockpit}>
                    <Compass size={15} />
                    Leave the cockpit
                  </button>
                  <button type="button" className="btn-primary" onClick={handleToggleCruise}>
                    <Orbit size={15} />
                    {cruising ? 'Pause orbit' : 'Cruise the orbit'}
                  </button>
                </div>
              ) : (
                <nav
                  className={`stops-dock glass-pill ${cardOpen ? 'shifted' : ''}`}
                  aria-label="Planet stops"
                >
                  <button
                    type="button"
                    className="stop-btn"
                    title="Pilot's seat (Cockpit view)"
                    aria-label="Pilot's seat"
                    onClick={handleToggleCockpit}
                  >
                    <Rocket size={16} />
                  </button>

                  <div className="dock-divider" />

                  {STOPS.map((s) => {
                    const isActive = s.id === activeStop;
                    const isVisited = visited.has(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        className={`stop-btn ${isActive ? 'active' : ''} ${
                          isVisited && !isActive ? 'visited' : ''
                        }`}
                        title={`${s.sector}: ${s.planetName}`}
                        aria-label={s.planetName}
                        onClick={() => navigateToStop(s.id)}
                      >
                        {STOP_ICONS[s.id]}
                      </button>
                    );
                  })}

                  <div className="dock-divider" />

                  <button
                    type="button"
                    className="stop-btn"
                    title="Reset journey"
                    aria-label="Reset journey"
                    onClick={handleReset}
                  >
                    <RotateCcw size={15} />
                  </button>
                </nav>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}

export default App;
