'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { cn } from '@/lib/utils';

export interface BackgroundRippleEffectProps {
  rows?: number;
  cols?: number;
  cellSize?: number;
  borderColor?: string;
  fillColor?: string;
  rippleColor?: string;
  interactive?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const BackgroundRippleEffect: React.FC<BackgroundRippleEffectProps> = ({
  rows = 12,
  cols = 28,
  cellSize = 56,
  borderColor = 'rgba(255, 255, 255, 0.12)',
  fillColor = 'transparent',
  rippleColor = 'rgba(94, 106, 210, 0.35)',
  interactive = true,
  className,
  children,
}) => {
  const [clickedCell, setClickedCell] = useState<{
    row: number;
    col: number;
    nonce: number;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const handleCellClick = useCallback(
    (row: number, col: number) => {
      if (!interactive) return;
      setClickedCell({ row, col, nonce: Date.now() });
    },
    [interactive]
  );

  // Trigger an initial ambient gentle ripple on load
  useEffect(() => {
    const timer = setTimeout(() => {
      setClickedCell({
        row: Math.floor(rows / 2),
        col: Math.floor(cols / 2),
        nonce: Date.now(),
      });
    }, 400);
    return () => clearTimeout(timer);
  }, [rows, cols]);

  const cells = useMemo(() => {
    const grid: { r: number; c: number }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        grid.push({ r, c });
      }
    }
    return grid;
  }, [rows, cols]);

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full overflow-hidden flex items-center justify-center',
        className
      )}
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100%',
        backgroundColor: '#0e0e10',
      }}
    >
      <style>{`
        @keyframes cell-ripple {
          0% {
            background-color: transparent;
            border-color: ${borderColor};
            transform: scale(1);
          }
          25% {
            background-color: ${rippleColor};
            border-color: rgba(255, 255, 255, 0.38);
            transform: scale(0.97);
          }
          65% {
            background-color: rgba(94, 106, 210, 0.15);
            transform: scale(1);
          }
          100% {
            background-color: ${fillColor};
            border-color: ${borderColor};
            transform: scale(1);
          }
        }
        .animate-cell-ripple {
          animation: cell-ripple 680ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }
      `}</style>

      {/* Grid Canvas Layer */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
          gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
          pointerEvents: interactive ? 'auto' : 'none',
          userSelect: 'none',
          zIndex: 0,
        }}
      >
        {cells.map(({ r, c }) => {
          let delayMs = 0;
          let isAnimating = false;

          if (clickedCell) {
            const distance = Math.hypot(r - clickedCell.row, c - clickedCell.col);
            delayMs = Math.round(distance * 42);
            isAnimating = true;
          }

          return (
            <div
              key={`${r}-${c}-${clickedCell?.nonce || 0}`}
              onClick={() => handleCellClick(r, c)}
              className={isAnimating ? 'animate-cell-ripple' : ''}
              style={{
                width: `${cellSize}px`,
                height: `${cellSize}px`,
                borderRight: `1px solid ${borderColor}`,
                borderBottom: `1px solid ${borderColor}`,
                backgroundColor: fillColor,
                animationDelay: `${delayMs}ms`,
                cursor: interactive ? 'pointer' : 'default',
                transition: 'background-color 150ms ease, border-color 150ms ease',
                boxSizing: 'border-box',
              }}
              onMouseEnter={(e) => {
                if (!interactive) return;
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.28)';
              }}
              onMouseLeave={(e) => {
                if (!interactive) return;
                e.currentTarget.style.backgroundColor = fillColor;
                e.currentTarget.style.borderColor = borderColor;
              }}
            />
          );
        })}
      </div>

      {/* Radial Vignette Mask so the grid gracefully merges with dark obsidian canvas */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at center, transparent 35%, #0e0e10 85%)',
          zIndex: 1,
        }}
      />

      {/* Children Content Layer */}
      {children && (
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            width: '100%',
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
};

export default BackgroundRippleEffect;
