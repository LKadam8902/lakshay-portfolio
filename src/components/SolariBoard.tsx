import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface SolariBoardProps {
  nowText: string;
  nextText: string;
  shifted: boolean;
  onPrev: () => void;
  onNext: () => void;
  onOpenCard: () => void;
}

const BOARD_WIDTH = 13;

function padCells(text: string): string[] {
  const upper = text.toUpperCase().slice(0, BOARD_WIDTH);
  return Array.from({ length: BOARD_WIDTH }, (_, i) => upper[i] ?? ' ');
}

export const SolariBoard: React.FC<SolariBoardProps> = ({
  nowText,
  nextText,
  shifted,
  onPrev,
  onNext,
  onOpenCard,
}) => {
  const [flipping, setFlipping] = useState(false);

  useEffect(() => {
    setFlipping(true);
    const timer = setTimeout(() => setFlipping(false), 520);
    return () => clearTimeout(timer);
  }, [nowText, nextText]);

  const nowCells = padCells(nowText);
  const nextCells = padCells(nextText);

  return (
    <div
      className={`solari-board glass-pill ${shifted ? 'shifted' : ''}`}
      onClick={onOpenCard}
      role="region"
      aria-label="Orbital departure board"
    >
      <button
        type="button"
        className="solari-arrow"
        aria-label="Previous planet"
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
      >
        <ChevronLeft size={16} />
      </button>

      <div className="solari-rows">
        <div className="solari-row">
          <span className="solari-tag">NOW</span>
          <div className="solari-cells">
            {nowCells.map((ch, idx) => (
              <span
                key={`now-${idx}`}
                className={`solari-cell ${flipping ? 'flipping' : ''}`}
                style={{ '--d': `${idx * 22}ms` } as React.CSSProperties}
              >
                {ch}
              </span>
            ))}
          </div>
        </div>
        <div className="solari-row">
          <span className="solari-tag">NEXT</span>
          <div className="solari-cells">
            {nextCells.map((ch, idx) => (
              <span
                key={`next-${idx}`}
                className={`solari-cell ${flipping ? 'flipping' : ''}`}
                style={{ '--d': `${idx * 22}ms` } as React.CSSProperties}
              >
                {ch}
              </span>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        className="solari-arrow"
        aria-label="Next planet"
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
};
