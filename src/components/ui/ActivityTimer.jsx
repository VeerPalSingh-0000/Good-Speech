// src/components/ui/ActivityTimer.jsx
// Calm countdown timer for program activities (never red, never rushing)

import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import { Play, Pause, RotateCcw, Check } from 'lucide-react';
import Button from './Button';

const ActivityTimer = memo(({
  id,
  durationMinutes,
  onComplete,
  onUndo,
  isCompleted = false,
  size = 'md', // 'sm' | 'md' | 'lg'
}) => {
  const totalSeconds = durationMinutes * 60;

  const [timeLeft, setTimeLeft] = useState(() => {
    if (!id) return totalSeconds;
    const saved = sessionStorage.getItem(`timer-${id}-timeLeft`);
    const savedTime = sessionStorage.getItem(`timer-${id}-lastTick`);
    const wasRunning = sessionStorage.getItem(`timer-${id}-isRunning`) === 'true';

    if (saved !== null && savedTime !== null) {
      const elapsedSinceSaved = wasRunning ? Math.floor((Date.now() - parseInt(savedTime, 10)) / 1000) : 0;
      return Math.max(0, parseInt(saved, 10) - elapsedSinceSaved);
    }
    return totalSeconds;
  });

  const [isRunning, setIsRunning] = useState(() => {
    if (!id) return false;
    return sessionStorage.getItem(`timer-${id}-isRunning`) === 'true';
  });

  const [hasFinished, setHasFinished] = useState(isCompleted);
  const intervalRef = useRef(null);

  const progress = totalSeconds > 0 ? ((totalSeconds - timeLeft) / totalSeconds) * 100 : 100;
  const circumference = 2 * Math.PI * 54;

  useEffect(() => {
    if (isCompleted) {
      setHasFinished(true);
      setTimeLeft(0);
    } else {
      setHasFinished(false);
    }
  }, [isCompleted]);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            setHasFinished(true);
            onComplete?.();
            if (id) {
              sessionStorage.removeItem(`timer-${id}-timeLeft`);
              sessionStorage.removeItem(`timer-${id}-lastTick`);
              sessionStorage.removeItem(`timer-${id}-isRunning`);
            }
            return 0;
          }
          if (id) {
            sessionStorage.setItem(`timer-${id}-timeLeft`, prev - 1);
            sessionStorage.setItem(`timer-${id}-lastTick`, Date.now());
          }
          return prev - 1;
        });
      }, 1000);
    } else if (id && !isRunning) {
      sessionStorage.setItem(`timer-${id}-isRunning`, 'false');
      sessionStorage.setItem(`timer-${id}-timeLeft`, timeLeft);
      sessionStorage.setItem(`timer-${id}-lastTick`, Date.now());
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, timeLeft, onComplete, id]);

  const handleStart = useCallback(() => {
    if (hasFinished) return;
    setIsRunning(true);
    if (id) sessionStorage.setItem(`timer-${id}-isRunning`, 'true');
  }, [hasFinished, id]);

  const handlePause = useCallback(() => {
    setIsRunning(false);
    clearInterval(intervalRef.current);
    if (id) sessionStorage.setItem(`timer-${id}-isRunning`, 'false');
  }, [id]);

  const handleReset = useCallback(() => {
    setIsRunning(false);
    setHasFinished(false);
    setTimeLeft(totalSeconds);
    clearInterval(intervalRef.current);
    if (id) {
      sessionStorage.removeItem(`timer-${id}-timeLeft`);
      sessionStorage.removeItem(`timer-${id}-lastTick`);
      sessionStorage.removeItem(`timer-${id}-isRunning`);
    }
  }, [totalSeconds, id]);

  const handleMarkDone = useCallback(() => {
    setIsRunning(false);
    setHasFinished(true);
    setTimeLeft(0);
    clearInterval(intervalRef.current);
    if (id) {
      sessionStorage.removeItem(`timer-${id}-timeLeft`);
      sessionStorage.removeItem(`timer-${id}-lastTick`);
      sessionStorage.removeItem(`timer-${id}-isRunning`);
    }
    onComplete?.();
  }, [onComplete, id]);

  const formatTimerDisplay = (seconds) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const ringClass =
    size === 'sm' ? 'w-24 h-24' : size === 'lg' ? 'w-44 h-44' : 'w-[180px] h-[180px]';
  const textClass =
    size === 'sm' ? 'text-[22px]' : size === 'lg' ? 'text-[40px]' : 'text-[34px]';

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Timer Ring */}
      <div className={`relative ${ringClass}`}>
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            strokeWidth="6"
            className="text-surface-soft"
            stroke="currentColor"
          />
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            className={hasFinished ? 'text-success' : 'text-primary'}
            stroke="currentColor"
            strokeDasharray={`${(progress / 100) * circumference} ${circumference}`}
            style={{ transition: 'stroke-dasharray 0.5s ease' }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {hasFinished ? (
            <div className="w-12 h-12 rounded-full bg-success-soft text-success flex items-center justify-center">
              <Check size={24} strokeWidth={2} />
            </div>
          ) : (
            <span
              aria-live="off"
              className={`${textClass} font-medium tabular-nums leading-none ${
                isRunning ? 'text-text' : 'text-muted'
              }`}
            >
              {formatTimerDisplay(timeLeft)}
            </span>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        {!hasFinished ? (
          <>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset timer"
              className="w-11 h-11 rounded-full bg-surface-soft text-muted hover:text-text flex items-center justify-center transition cursor-pointer"
            >
              <RotateCcw size={18} strokeWidth={1.75} />
            </button>

            {!isRunning ? (
              <Button variant="primary" onClick={handleStart} className="!rounded-full !px-6">
                <Play size={18} strokeWidth={1.75} />
                <span>Start</span>
              </Button>
            ) : (
              <Button variant="secondary" onClick={handlePause} className="!rounded-full !px-6">
                <Pause size={18} strokeWidth={1.75} />
                <span>Pause</span>
              </Button>
            )}

            <button
              type="button"
              onClick={handleMarkDone}
              aria-label="Mark activity as done"
              className="w-11 h-11 rounded-full bg-success-soft text-success hover:opacity-90 flex items-center justify-center transition cursor-pointer"
            >
              <Check size={18} strokeWidth={2} />
            </button>
          </>
        ) : (
          <Button
            variant="secondary"
            onClick={() => {
              handleReset();
              onUndo?.();
            }}
            className="!min-h-11 !px-4 text-[14px]"
          >
            <RotateCcw size={16} strokeWidth={1.75} />
            <span>{isCompleted ? 'Redo task' : 'Restart'}</span>
          </Button>
        )}
      </div>
    </div>
  );
});

ActivityTimer.displayName = 'ActivityTimer';

export default ActivityTimer;
