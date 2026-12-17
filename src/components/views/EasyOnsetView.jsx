// src/components/views/EasyOnsetView.jsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Volume2,
  ChevronLeft,
  ChevronRight,
  X,
  ArrowRight,
  Feather,
  MessageSquare,
} from 'lucide-react';
import { getFilteredItems, generateRandomProceduralItem } from '../../data/easyOnsetData';
import BackButton from '../ui/BackButton';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Tabs from '../ui/Tabs';
import Mascot from '../ui/Mascot';

const PRACTICE_LEVELS = [
  {
    level: 1,
    title: 'Words',
    subtitle: 'Practice gentle starts on single words',
    icon: Feather,
  },
  {
    level: 2,
    title: 'Sentences',
    subtitle: 'Carry smooth onset into short phrases',
    icon: MessageSquare,
  },
];

const EasyOnsetView = ({ showNotification }) => {
  const [selectedLang, setSelectedLang] = useState('en');
  const [selectedLevelIdx, setSelectedLevelIdx] = useState(0);
  const [screen, setScreen] = useState('setup'); // 'setup' | 'practice' | 'complete'

  const [activeDeck, setActiveDeck] = useState([]);
  const [currentItemIdx, setCurrentItemIdx] = useState(0);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [completedItems, setCompletedItems] = useState({});
  const [breathPhase, setBreathPhase] = useState('inhale'); // 'inhale' | 'exhale' | 'speak'
  const [activeWordIdx, setActiveWordIdx] = useState(null);

  useEffect(() => {
    let interval;
    if (screen === 'practice' && isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [screen, isTimerRunning]);

  // Subtle calm breath rhythm cue for flashcard border
  useEffect(() => {
    let breathTimer;
    if (screen === 'practice') {
      const cycleBreath = () => {
        setBreathPhase('inhale');
        breathTimer = setTimeout(() => {
          setBreathPhase('exhale');
          breathTimer = setTimeout(() => {
            setBreathPhase('speak');
            breathTimer = setTimeout(cycleBreath, 3000);
          }, 3000);
        }, 3000);
      };
      cycleBreath();
    }
    return () => clearTimeout(breathTimer);
  }, [screen]);

  const startPracticeForLevel = (levelIdx) => {
    setSelectedLevelIdx(levelIdx);
    const initialPool = getFilteredItems(levelIdx, selectedLang);
    if (!initialPool || initialPool.length === 0) {
      showNotification?.('No items available for this language.', 'error');
      return;
    }
    const shuffled = [...initialPool].sort(() => Math.random() - 0.5);
    setActiveDeck(shuffled);
    setCurrentItemIdx(0);
    setCompletedItems({});
    setTimerSeconds(0);
    setActiveWordIdx(null);
    setScreen('practice');
    setIsTimerRunning(true);
  };

  const handleToggleLanguage = (targetLang) => {
    setSelectedLang(targetLang);
    const newPool = getFilteredItems(selectedLevelIdx, targetLang);
    if (newPool && newPool.length > 0) {
      const shuffled = [...newPool].sort(() => Math.random() - 0.5);
      setActiveDeck(shuffled);
      setCurrentItemIdx(0);
      setActiveWordIdx(null);
    }
  };

  const currentItem = activeDeck[currentItemIdx] || activeDeck[0];

  const fullItemText = useMemo(() => {
    if (!currentItem?.words) return '';
    return currentItem.words.map((w) => w.text).join(' ');
  }, [currentItem]);

  const handleNext = () => {
    if (currentItem) {
      setCompletedItems((prev) => ({ ...prev, [currentItem.id]: true }));
    }
    setActiveWordIdx(null);
    if (currentItemIdx < activeDeck.length - 1) {
      setCurrentItemIdx((prev) => prev + 1);
    } else {
      const newItem = generateRandomProceduralItem(selectedLevelIdx, selectedLang);
      setActiveDeck((prev) => [...prev, newItem]);
      setCurrentItemIdx((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    setActiveWordIdx(null);
    if (currentItemIdx > 0) {
      setCurrentItemIdx((prev) => prev - 1);
    }
  };

  const speakText = (text, lang) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.72;
      utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const formatDuration = (sec) => {
    const mins = Math.floor(sec / 60).toString().padStart(2, '0');
    const secs = (sec % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const totalCompletedCount = Object.keys(completedItems).length;

  return (
    <div className="max-w-[720px] mx-auto space-y-6">
      {screen === 'setup' && (
        <>
          <div className="flex items-center gap-3">
            <BackButton />
            <div>
              <h1 className="text-[26px] lg:text-[34px] font-bold font-display text-text leading-[1.25]">
                Easy onset
              </h1>
              <p className="text-[14px] text-muted">
                Ease into the first sound softly, without forcing air.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PRACTICE_LEVELS.map((lvl, idx) => {
              const Icon = lvl.icon;
              return (
                <Card
                  key={lvl.level}
                  onClick={() => startPracticeForLevel(idx)}
                  className="flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-12 h-12 rounded-tile bg-[#FBE1EE] text-[#B12F72] dark:bg-[#B12F72]/20 dark:text-[#F48FB1] flex items-center justify-center shrink-0">
                      <Icon size={20} strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-[18px] font-semibold font-display text-text">
                        {lvl.title}
                      </h2>
                      <p className="text-[14px] text-muted">{lvl.subtitle}</p>
                    </div>
                  </div>
                  <ArrowRight size={18} strokeWidth={1.75} className="text-muted shrink-0" />
                </Card>
              );
            })}
          </div>
        </>
      )}

      {screen === 'practice' && (
        <div className="space-y-5">
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setIsTimerRunning(false);
                setScreen('setup');
              }}
              aria-label="Exit practice"
              className="w-11 h-11 rounded-control bg-surface border border-border text-muted hover:text-text flex items-center justify-center transition cursor-pointer"
            >
              <X size={18} strokeWidth={1.75} />
            </button>

            <div className="flex items-center gap-3 text-[15px] font-medium text-muted tabular-nums">
              <span>{formatDuration(timerSeconds)}</span>
              <span>·</span>
              <span>Card {currentItemIdx + 1}</span>
            </div>

            <Button
              variant="soft"
              onClick={() => {
                setIsTimerRunning(false);
                setScreen('complete');
              }}
            >
              Finish
            </Button>
          </div>

          <div className="flex justify-center">
            <Tabs
              value={selectedLang}
              onChange={handleToggleLanguage}
              ariaLabel="Practice language"
              items={[
                { value: 'en', label: 'EN' },
                { value: 'hi', label: 'हिं' },
              ]}
            />
          </div>

          {/* Flashcard — subtle border breath cue on inhale */}
          <Card
            className={`p-6 sm:p-10 text-center space-y-6 transition-all duration-1000 ${
              breathPhase === 'inhale'
                ? 'border-primary/60 ring-4 ring-primary-soft/60'
                : 'border-border'
            }`}
          >
            <p className="text-[13px] font-medium text-muted">
              {breathPhase === 'inhale'
                ? 'Take a gentle breath in...'
                : breathPhase === 'exhale'
                  ? 'Let a little air out...'
                  : 'Speak softly on the breath'}
            </p>

            {currentItem && (
              <div className="flex flex-wrap items-center justify-center gap-3 py-2">
                {currentItem.words.map((w, idx) => {
                  const isSelected = activeWordIdx === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      lang={currentItem.lang === 'hi' ? 'hi' : 'en'}
                      onClick={() => {
                        setActiveWordIdx(idx);
                        speakText(w.stretched, currentItem.lang);
                      }}
                      className={`px-5 py-4 rounded-tile border transition cursor-pointer flex flex-col items-center min-w-[120px] ${
                        isSelected
                          ? 'bg-primary-soft border-primary/50'
                          : 'bg-surface-soft/70 border-border hover:border-primary/40'
                      }`}
                    >
                      <span className="text-[22px] sm:text-[26px] font-semibold font-display text-primary-text leading-[1.35]">
                        {w.stretched}
                      </span>
                      <span className="text-[18px] sm:text-[20px] font-semibold text-text mt-1 leading-[1.35]">
                        {w.text}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {currentItem?.translation && (
              <p className="text-[14px] text-muted">{currentItem.translation}</p>
            )}

            <div className="flex justify-center">
              <Button
                variant="soft"
                onClick={() => speakText(fullItemText, currentItem?.lang)}
              >
                <Volume2 size={18} strokeWidth={1.75} />
                <span>Listen</span>
              </Button>
            </div>

            {currentItem?.hint && (
              <p className="text-[13px] text-muted pt-2 border-t border-border">
                {currentItem.hint}
              </p>
            )}
          </Card>

          <div className="flex items-center justify-between gap-3">
            <Button variant="secondary" onClick={handlePrev} disabled={currentItemIdx === 0}>
              <ChevronLeft size={18} strokeWidth={1.75} />
              <span>Previous</span>
            </Button>
            <Button variant="primary" onClick={handleNext}>
              <span>Next</span>
              <ChevronRight size={18} strokeWidth={1.75} />
            </Button>
          </div>
        </div>
      )}

      {screen === 'complete' && (
        <Card className="p-8 text-center space-y-6">
          <Mascot mood="happy" size={88} className="mx-auto" />
          <div>
            <h2 className="text-[26px] font-bold font-display text-text">Nice work</h2>
            <p className="text-[15px] text-muted mt-1">
              You practiced easy onset calmly at your own pace.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto p-4 rounded-tile bg-surface-soft">
            <div>
              <p className="text-[26px] font-bold font-display text-text tabular-nums">
                {totalCompletedCount}
              </p>
              <p className="text-[13px] text-muted">Cards</p>
            </div>
            <div>
              <p className="text-[26px] font-bold font-display text-text tabular-nums">
                {formatDuration(timerSeconds)}
              </p>
              <p className="text-[13px] text-muted">Time</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Button variant="primary" onClick={() => startPracticeForLevel(selectedLevelIdx)}>
              Practice again
            </Button>
            <Button variant="secondary" onClick={() => setScreen('setup')}>
              Change level
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default EasyOnsetView;
