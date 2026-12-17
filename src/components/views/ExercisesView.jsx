// src/components/views/ExercisesView.jsx

import React, { useMemo, memo, useState, useEffect, useRef } from 'react';
import { Play, Pause, Check } from 'lucide-react';
import { formatTime } from '../../utilities/helpers';
import BackButton from '../ui/BackButton';
import Card from '../ui/Card';
import Chip from '../ui/Chip';
import VoiceLine from '../ui/VoiceLine';

const SoundPracticeCard = memo(({ sound, timer, records, onStart, onStop }) => {
  const timeDisplayRef = useRef(null);
  const requestRef = useRef();
  const startTimeRef = useRef(null);

  const stats = useMemo(() => {
    const userSoundRecords = (records?.sounds || []).filter((record) => record.sound === sound);
    const bestTime =
      userSoundRecords.length > 0 ? Math.max(...userSoundRecords.map((r) => r.time || 0)) : 0;
    return { sessions: userSoundRecords.length, bestTime: formatTime(bestTime) };
  }, [records, sound]);

  const isActive = timer?.isRunning || false;
  const baseTime = timer?.time || 0;

  useEffect(() => {
    if (isActive) {
      startTimeRef.current = performance.now() - baseTime * 100;

      const animateTimer = (currentTime) => {
        const elapsedMs = currentTime - startTimeRef.current;
        const currentTimerValue = Math.floor(elapsedMs / 100);
        if (timeDisplayRef.current) {
          timeDisplayRef.current.textContent = formatTime(currentTimerValue);
        }
        requestRef.current = requestAnimationFrame(animateTimer);
      };

      requestRef.current = requestAnimationFrame(animateTimer);
    } else {
      if (timeDisplayRef.current) timeDisplayRef.current.textContent = formatTime(baseTime);
      cancelAnimationFrame(requestRef.current);
    }

    return () => cancelAnimationFrame(requestRef.current);
  }, [isActive, baseTime]);

  return (
    <Card className={`flex flex-col items-center text-center gap-3 transition-colors ${isActive ? 'border-primary ring-2 ring-primary-soft' : ''}`}>
      <span
        lang="hi"
        className="text-[64px] lg:text-[72px] font-semibold font-display leading-[1.3] text-text"
      >
        {sound}
      </span>

      <VoiceLine
        state={isActive ? 'recording' : baseTime > 0 ? 'ready' : 'idle'}
        level={0.45}
        width={160}
        height={28}
      />

      <span
        ref={timeDisplayRef}
        aria-live="off"
        className={`text-[30px] font-medium tabular-nums leading-none ${
          isActive ? 'text-primary-text' : 'text-text'
        }`}
      >
        {formatTime(baseTime)}
      </span>

      <p className="text-[13px] font-medium text-muted tabular-nums">
        Best {stats.bestTime} · {stats.sessions} {stats.sessions === 1 ? 'session' : 'sessions'}
      </p>

      <div className="flex items-center justify-center gap-2 pt-1">
        <button
          type="button"
          aria-label={`Start ${sound}`}
          onClick={() => onStart(sound)}
          disabled={isActive}
          className="w-11 h-11 rounded-control bg-primary text-white hover:bg-primary-hover disabled:opacity-40 flex items-center justify-center transition cursor-pointer"
        >
          <Play size={18} strokeWidth={1.75} />
        </button>

        <button
          type="button"
          aria-label={`Pause ${sound}`}
          onClick={() => onStop(sound, false)}
          disabled={!isActive}
          className="w-11 h-11 rounded-control bg-surface border border-border text-text hover:bg-surface-soft disabled:opacity-40 flex items-center justify-center transition cursor-pointer"
        >
          <Pause size={18} strokeWidth={1.75} />
        </button>

        <button
          type="button"
          aria-label={`Save session for ${sound}`}
          onClick={() => onStop(sound, true)}
          disabled={baseTime === 0 && !isActive}
          className="w-11 h-11 rounded-control bg-success-soft text-success hover:opacity-90 disabled:opacity-40 flex items-center justify-center transition cursor-pointer"
        >
          <Check size={18} strokeWidth={2} />
        </button>
      </div>
    </Card>
  );
});

SoundPracticeCard.displayName = 'SoundPracticeCard';

const ExercisesView = ({
  records = {},
  soundTimers = {},
  startSoundTimer,
  stopSoundTimer,
  embedded = false,
}) => {
  const [activeTab, setActiveTab] = useState('vowels');

  const VOWELS = ['आ', 'ई', 'ऊ'];
  const CONSONANTS = ['क', 'ख', 'ग', 'घ', 'त', 'थ', 'द', 'ध'];
  const currentSounds = activeTab === 'vowels' ? VOWELS : CONSONANTS;

  return (
    <div className={embedded ? 'space-y-6' : 'max-w-[1040px] mx-auto space-y-6'}>
      {!embedded && (
        <div className="flex items-center gap-3">
          <BackButton />
          <h1 className="text-[26px] lg:text-[34px] font-bold font-display text-text">
            Swar practice
          </h1>
        </div>
      )}

      <div className="flex justify-center gap-2">
        <Chip selected={activeTab === 'vowels'} onClick={() => setActiveTab('vowels')}>
          Vowels
        </Chip>
        <Chip selected={activeTab === 'consonants'} onClick={() => setActiveTab('consonants')}>
          Consonants
        </Chip>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {currentSounds.map((sound) => (
          <SoundPracticeCard
            key={sound}
            sound={sound}
            timer={soundTimers?.[sound] || { time: 0, isRunning: false }}
            records={records}
            onStart={startSoundTimer}
            onStop={stopSoundTimer}
          />
        ))}
      </div>

      <Card className="bg-surface-soft/60">
        <p className="text-[14px] text-muted">
          Hold each vowel sound gently for 5 seconds or more with steady, relaxed breath.
        </p>
      </Card>
    </div>
  );
};

export default memo(ExercisesView);
