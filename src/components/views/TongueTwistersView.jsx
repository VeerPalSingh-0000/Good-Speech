// src/components/views/TongueTwistersView.jsx

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Volume2, Play, Square, Mic } from 'lucide-react';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { speakClearFemale } from '../../utilities/speechTTS';
import BackButton from '../ui/BackButton';
import Card from '../ui/Card';
import Tabs from '../ui/Tabs';
import Button from '../ui/Button';
import VoiceLine from '../ui/VoiceLine';

const TONGUE_TWISTERS = {
  en: [
    {
      id: 'e1',
      text: 'Red lorry, yellow lorry.',
      title: 'Red lorry',
      difficulty: 'Easy',
      focus: '"r" and "l"',
      tip: 'Move smoothly between R and L without rushing.',
    },
    {
      id: 'e2',
      text: 'She sells seashells by the seashore.',
      title: 'Seashells',
      difficulty: 'Medium',
      focus: '"s" and "sh"',
      tip: 'Keep your jaw loose when switching between S and Sh.',
    },
    {
      id: 'e3',
      text: 'Peter Piper picked a peck of pickled peppers.',
      title: 'Peter Piper',
      difficulty: 'Medium',
      focus: 'Light "p" contact',
      tip: 'Touch your lips lightly on P so air keeps flowing.',
    },
    {
      id: 'e4',
      text: 'A proper copper coffee pot.',
      title: 'Coffee pot',
      difficulty: 'Hard',
      focus: '"p" and "k"',
      tip: 'Keep a steady, unhurried breath across every word.',
    },
    {
      id: 'e5',
      text: 'Unique New York, unique New York.',
      title: 'Unique New York',
      difficulty: 'Hard',
      focus: '"n" and "y"',
      tip: 'Start slowly with low throat tension.',
    },
  ],
  hi: [
    {
      id: 'h1',
      text: 'खड़क सिंह के खड़कने से खड़कती हैं खिड़कियाँ।',
      title: 'खड़क सिंह',
      difficulty: 'Medium',
      focus: 'ख और ड़',
      tip: 'ख और ड़ ध्वनियों का अभ्यास बिना गले पर ज़ोर दिए करें।',
    },
    {
      id: 'h2',
      text: 'चंदू के चाचा ने चंदू की चाची को चाँदी के चम्मच से चटनी चटाई।',
      title: 'चंदू के चाचा',
      difficulty: 'Medium',
      focus: 'च ध्वनि',
      tip: 'च ध्वनि पर हल्का स्पर्श रखें, झटके से न बोलें।',
    },
    {
      id: 'h3',
      text: 'ऊँट ऊँचा, ऊँट की पीठ ऊँची।',
      title: 'ऊँट ऊँचा',
      difficulty: 'Easy',
      focus: 'स्वर प्रवाह',
      tip: "आसान शुरुआत के साथ 'ऊँट' बोलें।",
    },
    {
      id: 'h4',
      text: 'नंदू ने नंदिनी के नन्हे नन्हे नाखून नोंचे।',
      title: 'नंदू ने नंदिनी',
      difficulty: 'Hard',
      focus: 'न ध्वनि',
      tip: 'न ध्वनि को सहज सांस के साथ बोलें।',
    },
    {
      id: 'h5',
      text: 'कच्चा पापड़, पक्का पापड़।',
      title: 'कच्चा पापड़',
      difficulty: 'Easy',
      focus: 'क और प',
      tip: 'धीमी, शांत और स्पष्ट गति से अभ्यास करें।',
    },
  ],
};

const TongueTwistersView = () => {
  const [language, setLanguage] = useState('en');
  const [selectedTwister, setSelectedTwister] = useState(TONGUE_TWISTERS.en[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentWordIndex, setCurrentWordIndex] = useState(-1);

  const words = useMemo(() => selectedTwister.text.split(' '), [selectedTwister.text]);
  const timerRef = useRef(null);

  const {
    isListening,
    stopListening,
    startListening,
    fullTranscript,
    resetTranscript,
    compareToTarget,
    supported,
  } = useSpeechRecognition(language === 'en' ? 'en-US' : 'hi-IN');

  useEffect(() => {
    stopPlayback();
    if (isListening) stopListening();
    resetTranscript();
  }, [selectedTwister, language]);

  const handleLanguageSwitch = (lang) => {
    setLanguage(lang);
    setSelectedTwister(TONGUE_TWISTERS[lang][0]);
  };

  const startPlayback = () => {
    setIsPlaying(true);
    setCurrentWordIndex(0);
    timerRef.current = setInterval(() => {
      setCurrentWordIndex((prev) => {
        if (prev >= words.length - 1) {
          clearInterval(timerRef.current);
          setIsPlaying(false);
          return -1;
        }
        return prev + 1;
      });
    }, 650);
  };

  const stopPlayback = () => {
    setIsPlaying(false);
    setCurrentWordIndex(-1);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const speakTwisterText = (text, lang, twisterId) => {
    speakClearFemale(text, {
      lang: lang === 'hi' ? 'hi-IN' : 'en-US',
      audioPath: twisterId ? `/audio/twisters/${twisterId}.mp3` : null,
      rate: 0.8,
      pitch: 1.05,
    });
  };

  const wordMatches = useMemo(() => {
    if (!fullTranscript) return null;
    return compareToTarget(selectedTwister.text);
  }, [fullTranscript, selectedTwister.text, compareToTarget]);

  return (
    <div className="max-w-[1040px] mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BackButton />
          <div>
            <h1 className="text-[26px] lg:text-[34px] font-bold font-display text-text leading-[1.25]">
              Tongue twisters
            </h1>
            <p className="text-[14px] text-muted">
              Say them slowly and clearly. Never rush for speed.
            </p>
          </div>
        </div>

        <Tabs
          value={language}
          onChange={handleLanguageSwitch}
          ariaLabel="Language"
          items={[
            { value: 'en', label: 'English' },
            { value: 'hi', label: 'हिंदी' },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-5 items-start">
        {/* Selector list: horizontal swipe row on mobile, vertical 300px column on desktop */}
        <div className="flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 hide-scrollbar">
          {TONGUE_TWISTERS[language].map((t) => {
            const isSelected = selectedTwister.id === t.id;
            return (
              <button
                key={t.id}
                type="button"
                lang={language === 'hi' ? 'hi' : 'en'}
                onClick={() => setSelectedTwister(t)}
                className={`shrink-0 lg:shrink w-44 lg:w-full p-3.5 rounded-tile border text-left transition cursor-pointer ${
                  isSelected
                    ? 'bg-primary-soft border-primary/40 text-text'
                    : 'bg-surface border-border text-text hover:bg-surface-soft'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[16px] font-semibold font-display truncate">
                    {t.title}
                  </span>
                  <span className="text-[12px] text-muted shrink-0">{t.difficulty}</span>
                </div>
                <p className="text-[13px] text-muted truncate mt-0.5">{t.focus}</p>
              </button>
            );
          })}
        </div>

        {/* Main Flashcard */}
        <Card className="p-6 sm:p-8 space-y-6">
          <p className="text-[13px] font-medium text-muted">
            Focus: <span lang={language === 'hi' ? 'hi' : 'en'}>{selectedTwister.focus}</span>
          </p>

          <div
            lang={language === 'hi' ? 'hi' : 'en'}
            className="min-h-[120px] flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 py-4 text-[24px] sm:text-[32px] font-semibold font-display leading-[1.45] text-center"
          >
            {words.map((word, index) => {
              const matched = wordMatches?.[index]?.isCorrect;
              const isPaceActive = currentWordIndex === index;

              return (
                <span
                  key={index}
                  className={`px-2.5 py-1 rounded-xl transition-colors ${
                    isPaceActive
                      ? 'bg-primary-soft text-primary-text'
                      : matched
                        ? 'bg-success-soft text-success'
                        : 'text-text'
                  }`}
                >
                  {word}
                </span>
              );
            })}
          </div>

          <div className="flex justify-center">
            <VoiceLine
              state={isListening ? 'recording' : isPlaying ? 'ready' : 'idle'}
              level={0.5}
              width={260}
              height={32}
            />
          </div>

          {fullTranscript && (
            <div className="p-3.5 rounded-tile bg-surface-soft text-[15px] text-muted text-center">
              <span className="font-medium text-text">You said: </span>
              <span lang={language === 'hi' ? 'hi' : 'en'}>{fullTranscript}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 border-t border-border">
            <Button
              variant="soft"
              onClick={() => speakTwisterText(selectedTwister.text, language, selectedTwister.id)}
            >
              <Volume2 size={18} strokeWidth={1.75} />
              <span>Listen</span>
            </Button>

            <Button
              variant="secondary"
              onClick={isPlaying ? stopPlayback : startPlayback}
            >
              {isPlaying ? <Square size={16} /> : <Play size={16} />}
              <span>{isPlaying ? 'Stop pace' : 'Pace'}</span>
            </Button>

            <Button
              variant={isListening ? 'dangerSolid' : 'primary'}
              onClick={() => {
                if (isListening) {
                  stopListening();
                } else {
                  resetTranscript();
                  startListening();
                }
              }}
              disabled={!supported}
            >
              {isListening ? <Square size={16} /> : <Mic size={18} />}
              <span>{isListening ? 'Stop' : 'Speak'}</span>
            </Button>
          </div>

          <p
            lang={language === 'hi' ? 'hi' : 'en'}
            className="text-[14px] text-muted text-center"
          >
            Tip: {selectedTwister.tip}
          </p>
        </Card>
      </div>
    </div>
  );
};

export default TongueTwistersView;
