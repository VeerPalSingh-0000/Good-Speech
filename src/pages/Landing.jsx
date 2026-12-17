// src/pages/Landing.jsx

import React, { useRef, useState, useEffect } from 'react';
import { ChevronDown, MessageCircle, Mic, ArrowRight } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import DarkModeToggle from '../components/ui/DarkModeToggle';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import VoiceLine from '../components/ui/VoiceLine';

const FAQS = [
  {
    q: 'Is this for kids or adults?',
    a: 'Both. Teens and adults appreciate the calm pacing, guided stories, and structured program, while simple visual cues keep practice approachable at any age.',
  },
  {
    q: 'Do I need special equipment?',
    a: 'No. Any phone, tablet, or computer with a built-in microphone and a modern browser works.',
  },
  {
    q: 'Is my voice practice private?',
    a: 'Yes. Your audio is processed in your browser, and optional recordings are only saved when you choose to save a session or link Google Drive.',
  },
];

const Landing = ({ onGetStarted, onLogin }) => {
  const howItWorksRef = useRef(null);
  const [openFaq, setOpenFaq] = useState(null);
  const { theme, toggleTheme } = useTheme();

  // Interactive "Try it" demo state
  const [demoActive, setDemoActive] = useState(false);
  const [demoAnalyser, setDemoAnalyser] = useState(null);
  const [simLevel, setSimLevel] = useState(0.5);
  const streamRef = useRef(null);
  const ctxRef = useRef(null);

  useEffect(() => {
    if (!demoActive || demoAnalyser) return;
    const id = setInterval(() => {
      setSimLevel(0.35 + Math.random() * 0.55);
    }, 180);
    return () => clearInterval(id);
  }, [demoActive, demoAnalyser]);

  const stopDemo = () => {
    setDemoActive(false);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (ctxRef.current && ctxRef.current.state !== 'closed') {
      ctxRef.current.close();
      ctxRef.current = null;
    }
    setDemoAnalyser(null);
  };

  useEffect(() => stopDemo, []);

  const toggleDemo = async () => {
    if (demoActive) {
      stopDemo();
      return;
    }
    setDemoActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      setDemoAnalyser(analyser);
    } catch {
      // Fallback to gentle simulated voice wave if mic permission isn't granted on landing
      setDemoAnalyser(null);
    }
  };

  const scrollToSection = (ref) => {
    ref.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-bg text-text font-body">
      {/* Top Nav */}
      <header className="sticky top-0 z-40 bg-bg/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-[1120px] mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-tile bg-primary text-white flex items-center justify-center">
              <MessageCircle size={18} strokeWidth={2} />
            </div>
            <span className="text-[20px] font-bold font-display text-text">SpeechGood</span>
          </div>

          <div className="flex items-center gap-3">
            <DarkModeToggle isDark={theme === 'dark'} onToggle={toggleTheme} />
            <Button variant="ghost" onClick={onLogin} className="hidden sm:inline-flex">
              Log in
            </Button>
            <Button variant="primary" onClick={onGetStarted}>
              Get started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero: 2 columns (55% / 45% desktop) */}
      <section className="max-w-[1120px] mx-auto px-4 lg:px-8 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left 55% (~7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-[38px] lg:text-[64px] font-bold font-display text-text leading-[1.15]">
              Speak at your own pace.
            </h1>
            <p className="text-[17px] lg:text-[19px] text-muted max-w-xl leading-relaxed">
              Daily speech practice in Hindi and English. Calm breathing, gentle onsets, and guided reading built for people who stammer.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button variant="primary" onClick={onGetStarted}>
                <span>Start practicing free</span>
                <ArrowRight size={18} strokeWidth={1.75} />
              </Button>
              <Button variant="secondary" onClick={() => scrollToSection(howItWorksRef)}>
                How it works
              </Button>
            </div>
          </div>

          {/* Right 45% (~5 cols): Live VoiceLine Demo Card */}
          <div className="lg:col-span-5">
            <Card className="p-6 sm:p-8 text-center space-y-6 shadow-raised">
              <p className="text-[13px] font-medium text-muted">
                {demoActive ? 'Listening — say "आ" gently' : 'Hold or tap to try'}
              </p>

              <span
                lang="hi"
                className="block text-[72px] font-semibold font-display leading-[1.3] text-text"
              >
                आ
              </span>

              <div className="flex justify-center py-2">
                <VoiceLine
                  state={demoActive ? 'recording' : 'ready'}
                  analyser={demoAnalyser}
                  level={simLevel}
                  width={260}
                  height={44}
                />
              </div>

              <div className="flex justify-center">
                <Button
                  variant={demoActive ? 'secondary' : 'soft'}
                  onClick={toggleDemo}
                >
                  <Mic size={18} strokeWidth={1.75} />
                  <span>{demoActive ? 'Stop demo' : 'Try it'}</span>
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* How a practice day works */}
      <section ref={howItWorksRef} className="max-w-[1120px] mx-auto px-4 lg:px-8 py-12 lg:py-16 space-y-8">
        <div className="space-y-2">
          <h2 className="text-[26px] lg:text-[34px] font-bold font-display text-text">
            How a practice day works
          </h2>
          <p className="text-[16px] text-muted">Three calm steps, about 15 minutes a day.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="space-y-2">
            <span className="text-[13px] font-semibold text-primary-text">1. Breathe</span>
            <h3 className="text-[20px] font-semibold font-display text-text">Settle your breath</h3>
            <p className="text-[15px] text-muted">
              Start with paced belly breathing to release neck and jaw tension before speaking.
            </p>
          </Card>

          <Card className="space-y-2">
            <span className="text-[13px] font-semibold text-primary-text">2. Say sounds</span>
            <h3 className="text-[20px] font-semibold font-display text-text">Ease into words</h3>
            <p className="text-[15px] text-muted">
              Practice Hindi vowels, Varnmala, and gentle first-syllable starts without forcing air.
            </p>
          </Card>

          <Card className="space-y-2">
            <span className="text-[13px] font-semibold text-primary-text">3. Read</span>
            <h3 className="text-[20px] font-semibold font-display text-text">Build steady flow</h3>
            <p className="text-[15px] text-muted">
              Read Hindi and English stories with adjustable word-by-word pacing and calm feedback.
            </p>
          </Card>
        </div>
      </section>

      {/* Uneven Bento Grid */}
      <section className="max-w-[1120px] mx-auto px-4 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="md:col-span-2 md:row-span-2 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3 max-w-lg">
              <h3 className="text-[24px] font-bold font-display text-text">Guided reading</h3>
              <p className="text-[16px] text-muted leading-relaxed">
                Read full stories or PDFs in Hindi and English with adjustable WPM pacing, automatic resume, and clean high-contrast typography.
              </p>
            </div>
            <div className="p-4 rounded-tile bg-surface-soft flex items-center gap-3 text-[18px] text-muted">
              <span>Speak</span>
              <span className="px-2 py-0.5 rounded-lg bg-primary-soft text-primary-text font-semibold">
                smoothly
              </span>
              <span>one word at a time.</span>
            </div>
          </Card>

          <Card className="space-y-2">
            <h3 className="text-[20px] font-semibold font-display text-text">Gentle feedback</h3>
            <p className="text-[15px] text-muted">
              Live speech recognition highlights matched words softly — never harsh red scores.
            </p>
          </Card>

          <Card className="space-y-2">
            <h3 className="text-[20px] font-semibold font-display text-text">Steady progress</h3>
            <p className="text-[15px] text-muted">
              Track streaks, practice stats, and a 12-week activity heatmap at your own rhythm.
            </p>
          </Card>
        </div>
      </section>

      {/* FAQ (640px centered) */}
      <section className="max-w-[640px] mx-auto px-4 py-12 lg:py-16 space-y-6">
        <h2 className="text-[26px] lg:text-[32px] font-bold font-display text-text text-center">
          Common questions
        </h2>

        <Card className="p-0 overflow-hidden divide-y divide-border">
          {FAQS.map((faq, i) => {
            const isOpen = openFaq === i;
            return (
              <div key={i}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 min-h-14 text-left flex items-center justify-between gap-4 hover:bg-surface-soft/50 transition cursor-pointer"
                >
                  <span className="text-[17px] font-semibold font-display text-text">{faq.q}</span>
                  <ChevronDown
                    size={18}
                    strokeWidth={1.75}
                    className={`text-muted shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-[15px] text-muted leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </Card>
      </section>

      {/* Iris CTA Band */}
      <section className="max-w-[1120px] mx-auto px-4 lg:px-8 pb-16">
        <Card variant="hero" className="p-8 lg:p-12 text-center space-y-5">
          <h2 className="text-[28px] lg:text-[38px] font-bold font-display text-white">
            Start your day 1
          </h2>
          <p className="text-[16px] text-white/85 max-w-md mx-auto">
            Set up your personal practice pace in less than a minute.
          </p>
          <div>
            <Button
              onClick={onGetStarted}
              className="!bg-white !text-[#6246D9] hover:!bg-white/90"
            >
              Get started free
            </Button>
          </div>
        </Card>
      </section>

      <footer className="border-t border-border py-8 text-center text-[14px] text-muted">
        &copy; {new Date().getFullYear()} SpeechGood. All rights reserved.
      </footer>
    </div>
  );
};

export default Landing;
