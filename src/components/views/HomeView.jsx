// src/components/views/HomeView.jsx

import React, { useMemo, memo } from 'react';
import {
  Flame,
  Feather,
  BookOpen,
  Wind,
  Repeat,
  ArrowRight,
  Award,
  Target,
  Check,
} from 'lucide-react';
import { getPhaseForDay, getWeekForDay, getDayData, getDayTotalDuration, PROGRAM_DATA } from '../../data/programData';
import { useGamification } from '../../hooks/useGamification';
import Card from '../ui/Card';
import Button from '../ui/Button';
import ProgressBar from '../ui/ProgressBar';

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const QUICK_MODULES = [
  {
    id: 'easy-onset',
    title: 'Easy Onset',
    subtitle: 'Soft syllable starts',
    icon: Feather,
    tileClass: 'bg-[#FBE1EE] text-[#B12F72] dark:bg-[#B12F72]/20 dark:text-[#F48FB1]',
  },
  {
    id: 'stories',
    title: 'Stories',
    subtitle: 'Guided fluency reading',
    icon: BookOpen,
    tileClass: 'bg-[#FCEBD5] text-[#A8520A] dark:bg-[#A8520A]/20 dark:text-[#FDBA74]',
  },
  {
    id: 'breathing',
    title: 'Breathing',
    subtitle: 'Calm breath support',
    icon: Wind,
    tileClass: 'bg-[#D9F0F2] text-[#0E7180] dark:bg-[#0E7180]/20 dark:text-[#5FD3E2]',
  },
  {
    id: 'twisters',
    title: 'Twisters',
    subtitle: 'Gentle articulation',
    icon: Repeat,
    tileClass: 'bg-[#DFE9FB] text-[#2D5FC4] dark:bg-[#2D5FC4]/20 dark:text-[#82A8F8]',
  },
];

const HomeView = ({ user, records, setCurrentView, userSettings, streak = 0 }) => {
  const greeting = useMemo(() => getGreeting(), []);
  const firstName = user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'friend';

  const gamification = useGamification(records, { streak });

  // Last 7 calendar days starting Monday -> Sunday for current week
  const weekDays = useMemo(() => {
    const allRecords = [
      ...(records?.sounds || []),
      ...(records?.varnmala || []),
      ...(records?.stories || []),
    ];
    const practicedSet = new Set(
      allRecords.map((r) =>
        new Date(r.timestamp?.seconds ? r.timestamp.seconds * 1000 : r.timestamp).toDateString()
      )
    );

    const today = new Date();
    const dayOfWeek = today.getDay(); // 0=Sun..6=Sat
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

    return labels.map((label, idx) => {
      const d = new Date(today);
      d.setDate(today.getDate() + mondayOffset + idx);
      return {
        label,
        done: practicedSet.has(d.toDateString()),
        isToday: d.toDateString() === today.toDateString(),
      };
    });
  }, [records]);

  const prog = userSettings?.programProgress || { currentDay: 1, completedDays: {} };
  const currentPhase = getPhaseForDay(prog.currentDay) || PROGRAM_DATA.phases[0];
  const currentWeek = getWeekForDay(prog.currentDay);
  const currentDayData = getDayData(prog.currentDay);
  const totalDayMinutes = getDayTotalDuration(prog.currentDay);
  const activityCount = currentDayData?.activities?.length || 4;
  const phaseCompletedCount = currentPhase.days
    ? currentPhase.days.filter((d) => !!prog.completedDays[d.day]?.completedAt).length
    : 0;
  const phasePct = currentPhase.totalDays
    ? Math.round((phaseCompletedCount / currentPhase.totalDays) * 100)
    : 0;

  return (
    <div className="max-w-[1120px] mx-auto space-y-7 lg:space-y-10">
      {/* Greeting Row */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] lg:text-[34px] font-bold font-display text-text leading-[1.25]">
            {greeting}, {firstName}
          </h1>
          <p className="text-[15px] text-muted mt-0.5">Take a calm breath and practice at your own pace.</p>
        </div>

        {/* Mobile streak pill */}
        <div className="lg:hidden inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-surface border border-border shrink-0">
          <Flame size={16} strokeWidth={2} className="text-reward" />
          <span className="text-[14px] font-semibold text-text tabular-nums">{streak}</span>
        </div>
      </div>

      {/* Main 8 + 4 Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Left 8 Columns */}
        <div className="lg:col-span-8 space-y-7">
          {/* Single Iris Hero Card */}
          <Card variant="hero" className="p-6 lg:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-[13px] font-medium text-white/80">
                  Your program · Phase {currentPhase.id}
                </p>
                <h2 className="text-[22px] lg:text-[26px] font-bold font-display text-white leading-[1.25]">
                  Day {prog.currentDay}: {currentWeek?.title || currentPhase.title}
                </h2>
                <p className="text-[15px] text-white/85">
                  {activityCount} activities, about {totalDayMinutes} min
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCurrentView('program')}
                className="text-[14px] font-semibold text-white/90 hover:text-white underline underline-offset-4 shrink-0 cursor-pointer min-h-11 px-2"
              >
                View path
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-[13px] font-medium text-white/90">
                <span>Phase {currentPhase.id} progress</span>
                <span className="tabular-nums">{phasePct}%</span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={phasePct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Program phase progress"
                className="w-full h-2 rounded-full bg-white/25 overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-white transition-all duration-500"
                  style={{ width: `${phasePct}%` }}
                />
              </div>
            </div>

            <div>
              <Button
                to={`/program/day/${prog.currentDay}`}
                className="!bg-white !text-[#6246D9] hover:!bg-white/90 w-full sm:w-auto"
              >
                <span>Continue today&apos;s practice</span>
                <ArrowRight size={18} strokeWidth={1.75} />
              </Button>
            </div>
          </Card>

          {/* Quick Practice 2x2 */}
          <section aria-labelledby="quick-practice-heading" className="space-y-4">
            <h2 id="quick-practice-heading" className="text-[20px] lg:text-[24px] font-semibold font-display text-text">
              Quick practice
            </h2>

            <div className="grid grid-cols-2 gap-3 lg:gap-4">
              {QUICK_MODULES.map((mod) => {
                const Icon = mod.icon;
                return (
                  <Card
                    key={mod.id}
                    onClick={() => setCurrentView(mod.id)}
                    className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4"
                  >
                    <div
                      className={`w-11 h-11 rounded-tile flex items-center justify-center shrink-0 ${mod.tileClass}`}
                    >
                      <Icon size={20} strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[17px] lg:text-[18px] font-semibold font-display text-text truncate">
                        {mod.title}
                      </h3>
                      <p className="text-[13px] lg:text-[14px] text-muted truncate">
                        {mod.subtitle}
                      </p>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right 4 Columns — Streak, Level/XP, Daily Challenge */}
        <div className="lg:col-span-4 space-y-4">
          {/* Streak Card */}
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-tile bg-reward/15 text-reward flex items-center justify-center">
                  <Flame size={22} strokeWidth={2} />
                </div>
                <div>
                  <p className="text-[24px] font-bold font-display text-text tabular-nums leading-none">
                    {streak}
                  </p>
                  <p className="text-[13px] text-muted">Day streak</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 pt-1">
              {weekDays.map((day, idx) => (
                <div key={idx} className="flex flex-col items-center gap-1.5">
                  <span className="text-[12px] font-medium text-muted">{day.label}</span>
                  <span
                    aria-label={`${day.label}: ${day.done ? 'Practiced' : 'Not practiced yet'}`}
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] border ${
                      day.done
                        ? 'bg-primary text-white border-primary'
                        : day.isToday
                          ? 'bg-primary-soft text-primary-text border-primary/40'
                          : 'bg-surface-soft text-muted border-transparent'
                    }`}
                  >
                    {day.done ? <Check size={14} strokeWidth={2.25} /> : null}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {/* Level & XP Card */}
          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Award size={20} strokeWidth={1.75} className="text-reward" />
                <span className="text-[17px] font-semibold font-display text-text">
                  Level {gamification.level}
                </span>
              </div>
              <span className="text-[14px] font-semibold text-muted tabular-nums">
                {gamification.xp} XP
              </span>
            </div>
            <ProgressBar
              value={gamification.currentXp || 0}
              max={gamification.xpToNext || 100}
              label="Level progress"
            />
            <p className="text-[13px] text-muted tabular-nums">
              {Math.max(0, (gamification.xpToNext || 100) - (gamification.currentXp || 0))} XP to Level{' '}
              {gamification.level + 1}
            </p>
          </Card>

          {/* Today's Challenge */}
          <Card className="space-y-3">
            <div className="flex items-center gap-2.5">
              <Target size={20} strokeWidth={1.75} className="text-primary-text shrink-0" />
              <h3 className="text-[17px] font-semibold font-display text-text">
                Today&apos;s challenge
              </h3>
            </div>
            <p className="text-[14px] text-muted">
              {gamification.dailyChallenge?.description || "Hold sound 'अ' for 5 seconds today."}
            </p>
            <ProgressBar
              value={gamification.dailyChallenge?.progress || 0}
              max={100}
              label="Daily challenge progress"
            />
            {gamification.dailyChallenge?.isComplete && (
              <p className="text-[13px] font-semibold text-success">Completed today</p>
            )}
          </Card>
        </div>
      </div>

      {/* Bottom Timeline Strip */}
      <Card onClick={() => setCurrentView('learn')} className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[18px] font-semibold font-display text-text">
              Your long-term pace
            </h2>
            <p className="text-[14px] text-muted">
              Meaningful change happens over months, one calm day at a time.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[14px] font-semibold text-primary-text shrink-0">
            Learn <ArrowRight size={16} strokeWidth={1.75} />
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="flex items-center gap-3 p-3 rounded-tile bg-primary-soft/50 border border-primary/20">
            <span className="w-3 h-3 rounded-full bg-primary shrink-0" />
            <div>
              <p className="text-[15px] font-semibold text-text">100 days</p>
              <p className="text-[13px] text-muted">Steady daily habit</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-tile bg-surface-soft border border-border">
            <span className="w-3 h-3 rounded-full border-2 border-muted shrink-0" />
            <div>
              <p className="text-[15px] font-semibold text-text">6 months</p>
              <p className="text-[13px] text-muted">Stronger speech control</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-tile bg-surface-soft border border-border">
            <span className="w-3 h-3 rounded-full border-2 border-muted shrink-0" />
            <div>
              <p className="text-[15px] font-semibold text-text">1 year</p>
              <p className="text-[13px] text-muted">Real-life confidence</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default memo(HomeView);
