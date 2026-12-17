// src/components/views/VarnmalaView.jsx

import React, { memo, useMemo, useCallback, useEffect, useState } from 'react';
import { Mic, Pause, Check, Volume2 } from 'lucide-react';
import { formatTime } from '../../utilities/helpers';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { speakClearFemale, stopSpeaking } from '../../utilities/speechTTS';
import ExercisesView from './ExercisesView';
import BackButton from '../ui/BackButton';
import Card from '../ui/Card';
import Tabs from '../ui/Tabs';
import Button from '../ui/Button';
import VoiceLine from '../ui/VoiceLine';

const VARNMALA_DATA = {
  swar: ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ए', 'ऐ', 'ओ', 'औ', 'अं', 'अः'],
  vyanjan: [
    'क', 'ख', 'ग', 'घ', 'ङ',
    'च', 'छ', 'ज', 'झ', 'ञ',
    'ट', 'ठ', 'ड', 'ढ', 'ण',
    'त', 'थ', 'द', 'ध', 'न',
    'प', 'फ', 'ब', 'भ', 'म',
    'य', 'र', 'ल', 'व',
    'श', 'ष', 'स', 'ह',
  ],
  sanyukt: ['क्ष', 'त्र', 'ज्ञ'],
};

const TOTAL_LETTERS =
  VARNMALA_DATA.swar.length + VARNMALA_DATA.vyanjan.length + VARNMALA_DATA.sanyukt.length;

const LetterTile = memo(({ char, isSpoken, isSpeaking, onSpeak }) => (
  <button
    type="button"
    lang="hi"
    onClick={() => onSpeak(char)}
    aria-label={`Hindi letter ${char}${isSpoken ? ', spoken' : ''}. Tap to hear`}
    className={`relative w-14 h-14 rounded-tile border flex items-center justify-center text-[24px] font-semibold font-display leading-[1.3] transition cursor-pointer ${
      isSpeaking
        ? 'bg-primary text-white border-primary ring-4 ring-primary-soft scale-105'
        : isSpoken
          ? 'bg-success-soft text-success border-success/40'
          : 'bg-surface text-text border-border hover:border-primary/40 hover:bg-surface-soft'
    }`}
  >
    <span>{char}</span>
    {isSpoken && !isSpeaking && (
      <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-success text-white flex items-center justify-center">
        <Check size={12} strokeWidth={2.5} />
      </span>
    )}
  </button>
));

LetterTile.displayName = 'LetterTile';

const VarnmalaView = ({
  varnmalaTimer,
  startVarnmalaTimer,
  pauseVarnmalaTimer,
  stopVarnmalaTimer,
  embedded = false,
  ...commonProps
}) => {
  const [activeTab, setActiveTab] = useState('swar');
  const [speakingChar, setSpeakingChar] = useState(null);

  const {
    startListening,
    stopListening,
    fullTranscript,
    resetTranscript,
  } = useSpeechRecognition('hi-IN');

  useEffect(() => {
    return () => {
      stopListening();
      stopSpeaking();
    };
  }, []);

  const handleSpeakLetter = useCallback((char) => {
    setSpeakingChar(char);
    speakClearFemale(char, {
      lang: 'hi-IN',
      isSingleHindiChar: true,
      onStart: () => setSpeakingChar(char),
      onEnd: () => setSpeakingChar((prev) => (prev === char ? null : prev)),
      onError: () => setSpeakingChar((prev) => (prev === char ? null : prev)),
    });
  }, []);

  const isCharSpoken = useCallback(
    (char) => {
      if (!fullTranscript) return false;
      return fullTranscript.includes(char);
    },
    [fullTranscript]
  );

  const recognizedCount = useMemo(() => {
    if (!fullTranscript) return 0;
    const all = [...VARNMALA_DATA.swar, ...VARNMALA_DATA.vyanjan, ...VARNMALA_DATA.sanyukt];
    return all.filter((ch) => fullTranscript.includes(ch)).length;
  }, [fullTranscript]);

  const handleStart = () => {
    try {
      if (varnmalaTimer.time === 0) resetTranscript();
      startListening();
      startVarnmalaTimer();
    } catch {
      startVarnmalaTimer();
    }
  };

  const handlePause = () => {
    stopListening();
    pauseVarnmalaTimer();
  };

  const handleSave = useCallback(() => {
    stopListening();
    stopVarnmalaTimer(true);
  }, [stopVarnmalaTimer, stopListening]);

  return (
    <div className="max-w-[1040px] mx-auto space-y-6 pb-20 lg:pb-0">
      {!embedded && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BackButton />
            <div>
              <h1 className="text-[26px] lg:text-[34px] font-bold font-display text-text leading-[1.25]">
                Varnmala &amp; Swar
              </h1>
              <p className="text-[14px] text-muted">
                Practice sustained sounds or recite the Hindi alphabet calmly.
              </p>
            </div>
          </div>

          <Tabs
            value={activeTab}
            onChange={setActiveTab}
            ariaLabel="Practice type"
            items={[
              { value: 'swar', label: 'Swar' },
              { value: 'alphabet', label: 'Varnmala' },
            ]}
          />
        </div>
      )}

      {activeTab === 'swar' ? (
        <ExercisesView embedded={true} {...commonProps} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6 items-start">
          {/* Desktop Sticky Timer Panel */}
          <aside className="hidden lg:block sticky top-24">
            <Card className="flex flex-col items-center text-center gap-5">
              <span className="text-[44px] font-medium tabular-nums leading-none text-text">
                {formatTime(varnmalaTimer.time)}
              </span>

              <VoiceLine
                state={varnmalaTimer.isRunning ? 'recording' : varnmalaTimer.time > 0 ? 'ready' : 'idle'}
                level={0.5}
                width={220}
                height={36}
              />

              <Button
                variant="record"
                onClick={varnmalaTimer.isRunning ? handlePause : handleStart}
                aria-label={varnmalaTimer.isRunning ? 'Pause practice' : 'Start voice capture'}
              >
                {varnmalaTimer.isRunning ? (
                  <Pause size={26} strokeWidth={1.75} />
                ) : (
                  <Mic size={26} strokeWidth={1.75} />
                )}
              </Button>

              <div className="flex items-center gap-2.5 w-full">
                <Button
                  variant="secondary"
                  onClick={handlePause}
                  disabled={!varnmalaTimer.isRunning}
                  className="flex-1"
                >
                  Pause
                </Button>
                <Button
                  variant="primary"
                  onClick={handleSave}
                  disabled={varnmalaTimer.time === 0}
                  className="flex-1"
                >
                  Save session
                </Button>
              </div>

              <p className="text-[14px] font-medium text-muted tabular-nums">
                {recognizedCount} of {TOTAL_LETTERS} said
              </p>
            </Card>
          </aside>

          {/* Always-visible Interactive Letter Chart */}
          <div className="space-y-6">
            <Card className="space-y-7">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h2 className="text-[20px] font-semibold font-display text-text">
                    Devanagari chart
                  </h2>
                  <p className="text-[13px] text-muted flex items-center gap-1.5">
                    <Volume2 size={14} strokeWidth={1.75} />
                    <span>Tap any letter to hear it</span>
                  </p>
                </div>

                <span className="lg:hidden text-[13px] font-semibold text-primary-text tabular-nums">
                  {recognizedCount} of {TOTAL_LETTERS} said
                </span>
              </div>

              <div className="space-y-3">
                <h3 className="text-[16px] font-semibold font-display text-muted">
                  Swar ({VARNMALA_DATA.swar.length})
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {VARNMALA_DATA.swar.map((char) => (
                    <LetterTile
                      key={char}
                      char={char}
                      isSpoken={isCharSpoken(char)}
                      isSpeaking={speakingChar === char}
                      onSpeak={handleSpeakLetter}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-[16px] font-semibold font-display text-muted">
                  Vyanjan ({VARNMALA_DATA.vyanjan.length})
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {VARNMALA_DATA.vyanjan.map((char) => (
                    <LetterTile
                      key={char}
                      char={char}
                      isSpoken={isCharSpoken(char)}
                      isSpeaking={speakingChar === char}
                      onSpeak={handleSpeakLetter}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-[16px] font-semibold font-display text-muted">
                  Sanyukt Akshar ({VARNMALA_DATA.sanyukt.length})
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {VARNMALA_DATA.sanyukt.map((char) => (
                    <LetterTile
                      key={char}
                      char={char}
                      isSpoken={isCharSpoken(char)}
                      isSpeaking={speakingChar === char}
                      onSpeak={handleSpeakLetter}
                    />
                  ))}
                </div>
              </div>
            </Card>
          </div>

          {/* Mobile Compact Pinned Timer Bar above BottomNav */}
          <div className="lg:hidden fixed bottom-[68px] left-3 right-3 z-30 bg-surface border border-border rounded-card shadow-floating px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-[20px] font-medium tabular-nums text-text">
                {formatTime(varnmalaTimer.time)}
              </span>
              <VoiceLine
                state={varnmalaTimer.isRunning ? 'recording' : 'idle'}
                level={0.45}
                width={68}
                height={24}
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label={varnmalaTimer.isRunning ? 'Pause practice' : 'Start practice'}
                onClick={varnmalaTimer.isRunning ? handlePause : handleStart}
                className="w-11 h-11 rounded-full bg-primary text-white flex items-center justify-center cursor-pointer"
              >
                {varnmalaTimer.isRunning ? <Pause size={18} /> : <Mic size={18} />}
              </button>
              <Button
                variant="soft"
                onClick={handleSave}
                disabled={varnmalaTimer.time === 0}
                className="!min-h-11 !px-3.5 text-[14px]"
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default memo(VarnmalaView);
