import React, { useEffect, useRef } from 'react';

/**
 * Signature VoiceLine component
 * @param {'idle'|'ready'|'recording'|'saved'} state
 * @param {AnalyserNode|null} analyser - Optional Web Audio AnalyserNode for live mic amplitude
 * @param {number} level - Optional fallback simulated amplitude (0..1) when recording/demoing without AnalyserNode
 */
const VoiceLine = ({
  state = 'idle',
  analyser = null,
  level = 0,
  width = 240,
  height = 36,
  className = '',
}) => {
  const pathRef = useRef(null);
  const rafRef = useRef(null);
  const levelRef = useRef(level);

  useEffect(() => {
    levelRef.current = level;
  }, [level]);

  useEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl) return;

    const midY = height / 2;
    const points = 40;

    const buildFlat = () => `M 0 ${midY} L ${width} ${midY}`;

    if (state === 'idle' || state === 'saved') {
      pathEl.setAttribute('d', buildFlat());
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      pathEl.setAttribute('d', buildFlat());
      return;
    }

    const dataArray = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;
    let phase = 0;

    const tick = () => {
      phase += state === 'recording' ? 0.16 : 0.045;

      let amp = state === 'ready' ? 3.5 : 4;

      if (state === 'recording') {
        if (analyser && dataArray) {
          analyser.getByteTimeDomainData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i += 2) {
            const v = (dataArray[i] - 128) / 128;
            sum += v * v;
          }
          const rms = Math.sqrt(sum / (dataArray.length / 2));
          amp = Math.min(height * 0.42, 4 + rms * height * 1.8);
        } else {
          amp = Math.min(height * 0.42, 5 + levelRef.current * (height * 0.35));
        }
      }

      const step = width / points;
      let d = `M 0 ${midY}`;

      for (let i = 1; i <= points; i++) {
        const x = i * step;
        const progress = i / points;
        // Soft taper at both ends so the wave anchors cleanly
        const envelope = Math.sin(progress * Math.PI);
        const y =
          midY +
          Math.sin(progress * Math.PI * (state === 'recording' ? 4 : 2.5) + phase) *
            amp *
            envelope;
        d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
      }

      pathEl.setAttribute('d', d);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [state, analyser, width, height]);

  const strokeClass =
    state === 'saved'
      ? 'text-success'
      : state === 'recording'
        ? 'text-primary'
        : state === 'ready'
          ? 'text-primary-text/50'
          : 'text-border';

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className={`max-w-full overflow-visible ${strokeClass} transition-colors duration-300 ${className}`}
    >
      <path
        ref={pathRef}
        d={`M 0 ${height / 2} L ${width} ${height / 2}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default VoiceLine;

