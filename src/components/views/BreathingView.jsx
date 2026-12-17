// src/components/views/BreathingView.jsx

import React, { useEffect, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import BackButton from '../ui/BackButton';
import Tabs from '../ui/Tabs';
import Button from '../ui/Button';

const TECHNIQUES = {
  '4-7-8': {
    name: '4-7-8',
    phases: [
      { name: 'Inhale', duration: 4000, instruction: 'Breathe in through your nose', scale: 1.2 },
      { name: 'Hold', duration: 7000, instruction: 'Hold softly', scale: 1.2 },
      { name: 'Exhale', duration: 8000, instruction: 'Breathe out slowly', scale: 1 },
    ],
  },
  box: {
    name: 'Box',
    phases: [
      { name: 'Inhale', duration: 4000, instruction: 'Breathe in', scale: 1.2 },
      { name: 'Hold', duration: 4000, instruction: 'Hold gently', scale: 1.2 },
      { name: 'Exhale', duration: 4000, instruction: 'Breathe out', scale: 1 },
      { name: 'Rest', duration: 4000, instruction: 'Pause before next breath', scale: 1 },
    ],
  },
  diaphragmatic: {
    name: 'Belly',
    phases: [
      { name: 'Inhale', duration: 4000, instruction: 'Let your belly expand', scale: 1.2 },
      { name: 'Exhale', duration: 6000, instruction: 'Let your belly relax', scale: 1 },
    ],
  },
};

export default function BreathingView({ embedded = false }) {
  const [selectedTech, setSelectedTech] = useState('4-7-8');
  const [isActive, setIsActive] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);

  const timerRef = useRef(null);
  const phaseTimeoutRef = useRef(null);

  const technique = TECHNIQUES[selectedTech];
  const currentPhase = technique.phases[phaseIndex];

  const start = () => {
    setIsActive(true);
    setPhaseIndex(0);
  };

  const stop = () => {
    setIsActive(false);
    clearInterval(timerRef.current);
    clearTimeout(phaseTimeoutRef.current);
    setTimeLeft(0);
    setPhaseIndex(0);
  };

  useEffect(() => {
    if (isActive) {
      document.body.classList.add('breathing-focus');
    } else {
      document.body.classList.remove('breathing-focus');
    }
    return () => {
      document.body.classList.remove('breathing-focus');
    };
  }, [isActive]);

  useEffect(() => {
    if (!isActive) return;

    const phase = technique.phases[phaseIndex];
    const durationSec = phase.duration / 1000;
    setTimeLeft(durationSec);

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    phaseTimeoutRef.current = setTimeout(() => {
      clearInterval(timerRef.current);
      setPhaseIndex((prev) => (prev + 1) % technique.phases.length);
    }, phase.duration);

    return () => {
      clearInterval(timerRef.current);
      clearTimeout(phaseTimeoutRef.current);
    };
  }, [isActive, phaseIndex, technique]);

  const scale = currentPhase?.scale || 1;

  return (
    <div className="max-w-[720px] mx-auto min-h-[calc(100dvh-160px)] flex flex-col justify-between gap-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {!embedded ? <BackButton className="self-start sm:self-auto" /> : <div />}

        <Tabs
          value={selectedTech}
          onChange={(val) => {
            if (isActive) stop();
            setSelectedTech(val);
          }}
          ariaLabel="Breathing technique"
          items={Object.entries(TECHNIQUES).map(([key, t]) => ({
            value: key,
            label: t.name,
          }))}
        />

        <div className="hidden sm:block w-20" />
      </div>

      {/* Dead-Center Breathing Circle */}
      <div className="flex-1 flex flex-col items-center justify-center gap-8 py-4">
        <div className="relative flex items-center justify-center w-[260px] h-[260px] sm:w-[340px] sm:h-[340px]">
          {/* Faint outer rings */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-[#0E7180]/15 dark:border-[#5FD3E2]/15"
          />
          <div
            aria-hidden="true"
            className="absolute inset-5 rounded-full border border-[#0E7180]/20 dark:border-[#5FD3E2]/20"
          />

          {/* Main animated radial circle */}
          <div
            aria-hidden="true"
            className="absolute inset-8 rounded-full"
            style={{
              background: 'radial-gradient(circle, #D9F0F2 0%, #0E7180 100%)',
              opacity: isActive ? 0.92 : 0.45,
              transform: `scale(${isActive ? scale : 1})`,
              transition: isActive
                ? `transform ${currentPhase?.duration}ms linear, opacity 400ms ease`
                : 'transform 800ms ease, opacity 400ms ease',
            }}
          />

          {/* Text Inside Circle */}
          <div className="relative z-10 text-center px-6">
            {isActive ? (
              <>
                <p className="text-[15px] font-semibold text-[#14101F] dark:text-white/95">
                  {currentPhase.name}
                </p>
                <p className="text-[52px] sm:text-[64px] font-medium tabular-nums leading-none text-[#14101F] dark:text-white my-1">
                  {Math.ceil(timeLeft)}
                </p>
              </>
            ) : (
              <p className="text-[18px] font-semibold font-display text-text">
                Ready
              </p>
            )}
          </div>
        </div>

        <p className="text-[16px] text-muted text-center min-h-[26px]">
          {isActive ? currentPhase.instruction : 'Settle your shoulders and press start when ready.'}
        </p>
      </div>

      {/* Thumb-Zone Control */}
      <div className="flex justify-center pb-4">
        <Button
          variant={isActive ? 'secondary' : 'primary'}
          onClick={isActive ? stop : start}
          className="w-full sm:w-56"
        >
          {isActive ? (
            <>
              <Square size={16} strokeWidth={1.75} />
              <span>Stop</span>
            </>
          ) : (
            <>
              <Play size={18} strokeWidth={1.75} />
              <span>Start</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
