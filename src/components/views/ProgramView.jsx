// src/components/views/ProgramView.jsx

import React, { useState, useMemo, memo, useCallback, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Check,
  Lock,
  Play,
  Clock,
  ChevronDown,
  Trophy,
  Star,
} from 'lucide-react';
import {
  PROGRAM_DATA,
  GOLDEN_HABITS,
  EXPECTED_RESULTS,
  RECOVERY_TIMELINE,
  FINAL_PRINCIPLE,
  getDayTotalDuration,
  getPhaseForDay,
  getMaxProgramDays,
} from '../../data/programData';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Chip from '../ui/Chip';
import Tabs from '../ui/Tabs';

const PathDayNode = memo(({ day, index, isCompleted, isCurrent, isLocked, onStart }) => {
  const totalMin = getDayTotalDuration(day.day);
  // Gentle winding horizontal offset on desktop/mobile
  const offsets = ['translate-x-0', 'translate-x-5 sm:translate-x-8', 'translate-x-0', '-translate-x-5 sm:-translate-x-8'];
  const offsetClass = offsets[index % offsets.length];

  return (
    <div className={`flex justify-center ${offsetClass} transition-transform`}>
      <button
        type="button"
        onClick={() => !isLocked && onStart(day.day)}
        disabled={isLocked}
        aria-label={`Day ${day.day}, ${totalMin} minutes${isCompleted ? ', completed' : isCurrent ? ', today' : ', locked'}`}
        className={`group flex items-center gap-4 w-full max-w-[320px] p-3.5 rounded-card border transition cursor-pointer text-left disabled:cursor-not-allowed ${
          isCurrent
            ? 'bg-surface border-primary ring-4 ring-primary-soft shadow-raised'
            : isCompleted
              ? 'bg-surface border-border hover:border-success/50'
              : 'bg-surface-soft/70 border-border opacity-60'
        }`}
      >
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 font-display font-bold text-[16px] ${
            isCompleted
              ? 'bg-success text-white'
              : isCurrent
                ? 'bg-primary text-white ring-4 ring-primary-soft'
                : 'bg-surface-soft text-muted border border-border'
          }`}
        >
          {isCompleted ? (
            <Check size={20} strokeWidth={2.25} />
          ) : isLocked ? (
            <Lock size={18} strokeWidth={1.75} />
          ) : (
            <span>{day.day}</span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[17px] font-semibold font-display text-text">
              Day {day.day}
            </span>
            {isCurrent && (
              <span className="px-2.5 py-0.5 rounded-full bg-primary-soft text-primary-text text-[12px] font-semibold">
                Today
              </span>
            )}
            {isCompleted && (
              <span className="px-2.5 py-0.5 rounded-full bg-success-soft text-success text-[12px] font-semibold">
                Done
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-[13px] text-muted mt-0.5">
            <Clock size={13} strokeWidth={1.75} />
            <span className="tabular-nums">{totalMin} min</span>
            <span>·</span>
            <span>{day.activities.length} activities</span>
          </div>
        </div>

        {!isLocked && (
          <Play
            size={16}
            strokeWidth={1.75}
            className={isCurrent ? 'text-primary-text shrink-0' : 'text-muted shrink-0'}
          />
        )}
      </button>
    </div>
  );
});

PathDayNode.displayName = 'PathDayNode';

const ProgramView = ({ userSettings, updateUserSettings }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const programProgress = userSettings?.programProgress || {
    currentDay: 1,
    startDate: null,
    completedDays: {},
  };

  const { currentDay, completedDays } = programProgress;

  const initialPhaseId = useMemo(() => {
    if (location.state?.phaseId) return location.state.phaseId;
    const p = getPhaseForDay(currentDay);
    return p?.id || 1;
  }, [location.state, currentDay]);

  const [selectedPhaseId, setSelectedPhaseId] = useState(initialPhaseId);
  const [aboutOpen, setAboutOpen] = useState(false);

  useEffect(() => {
    if (location.state?.phaseId) {
      setSelectedPhaseId(location.state.phaseId);
    }
  }, [location.state]);

  const phase =
    PROGRAM_DATA.phases.find((p) => p.id === selectedPhaseId) || PROGRAM_DATA.phases[0];

  const defaultWeekId = useMemo(() => {
    const w = phase.weeks.find((wk) => currentDay >= wk.dayRange[0] && currentDay <= wk.dayRange[1]);
    return w ? w.id : phase.weeks[0]?.id || 1;
  }, [phase, currentDay]);

  const [activeWeek, setActiveWeek] = useState(defaultWeekId);

  useEffect(() => {
    if (!phase.weeks.some((w) => w.id === activeWeek)) {
      const w = phase.weeks.find((wk) => currentDay >= wk.dayRange[0] && currentDay <= wk.dayRange[1]);
      setActiveWeek(w ? w.id : phase.weeks[0]?.id || 1);
    }
  }, [selectedPhaseId, phase, currentDay, activeWeek]);

  const maxProgramDays = useMemo(() => getMaxProgramDays(), []);
  const totalCompleted = Object.values(completedDays).filter((d) => !!d.completedAt).length;
  const overallProgress = Math.min(100, Math.round((totalCompleted / maxProgramDays) * 100));

  const weekData = phase.weeks.find((w) => w.id === activeWeek) || phase.weeks[0];
  const weekDays = useMemo(() => {
    if (!weekData || !phase.days) return [];
    return phase.days.filter((d) => d.day >= weekData.dayRange[0] && d.day <= weekData.dayRange[1]);
  }, [weekData, phase.days]);

  const nextMilestone = useMemo(
    () => EXPECTED_RESULTS.find((m) => m.day > totalCompleted) || EXPECTED_RESULTS[EXPECTED_RESULTS.length - 1],
    [totalCompleted]
  );

  const handleStartDay = useCallback(
    (dayNumber) => {
      if (!programProgress.startDate) {
        updateUserSettings({
          programProgress: {
            ...programProgress,
            startDate: new Date().toISOString(),
          },
        });
      }
      navigate(`/program/day/${dayNumber}`);
    },
    [navigate, programProgress, updateUserSettings]
  );

  const circumference = 2 * Math.PI * 44;

  const weekTabItems = useMemo(
    () =>
      phase.weeks.map((w) => ({
        value: w.id,
        label: w.tabLabel || `Week ${w.id}`,
      })),
    [phase.weeks]
  );

  const ProgressRingPanel = (
    <Card className="space-y-5">
      <div className="flex items-center gap-4">
        <div className="relative w-24 h-24 shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="44" strokeWidth="8" fill="none" className="text-surface-soft" stroke="currentColor" />
            <circle
              cx="50"
              cy="50"
              r="44"
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              className="text-primary"
              stroke="currentColor"
              strokeDasharray={`${(overallProgress / 100) * circumference} ${circumference}`}
              style={{ transition: 'stroke-dasharray 0.5s ease' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[20px] font-bold font-display text-text tabular-nums">
              {overallProgress}%
            </span>
          </div>
        </div>
        <div>
          <p className="text-[18px] font-semibold font-display text-text">
            Day {currentDay} of {maxProgramDays}
          </p>
          <p className="text-[14px] text-muted">{totalCompleted} days completed</p>
        </div>
      </div>

      {currentDay <= maxProgramDays && (
        <Button onClick={() => handleStartDay(currentDay)} className="w-full hidden lg:inline-flex">
          Start Day {currentDay}
        </Button>
      )}
    </Card>
  );

  return (
    <div className="max-w-[1120px] mx-auto space-y-7 pb-16 lg:pb-0">
      <div>
        <h1 className="text-[26px] lg:text-[34px] font-bold font-display text-text leading-[1.25]">
          Your program
        </h1>
        <p className="text-[15px] text-muted mt-0.5">
          Step through each day calmly. New days unlock as you go.
        </p>
      </div>

      {/* Mobile Top Progress Ring */}
      <div className="lg:hidden">{ProgressRingPanel}</div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-7 items-start">
        {/* Main Path Column */}
        <div className="space-y-6 min-w-0">
          {/* Phase Chips */}
          <div className="flex flex-wrap gap-2">
            {PROGRAM_DATA.phases.map((p) => (
              <Chip
                key={p.id}
                selected={selectedPhaseId === p.id}
                onClick={() => {
                  setSelectedPhaseId(p.id);
                  if (p.weeks.length > 0) setActiveWeek(p.weeks[0].id);
                }}
              >
                Phase {p.id}: {p.title}
              </Chip>
            ))}
          </div>

          {/* Week Tabs */}
          <Tabs
            items={weekTabItems}
            value={activeWeek}
            onChange={setActiveWeek}
            ariaLabel="Program weeks"
          />

          {/* Week Goal Summary */}
          {weekData && (
            <Card className="space-y-1.5">
              <h2 className="text-[20px] font-semibold font-display text-text">
                {weekData.title}
              </h2>
              <p className="text-[15px] text-muted">{weekData.goal}</p>
              <p className="text-[14px] font-medium text-primary-text pt-1">
                Focus: {weekData.rule}
              </p>
            </Card>
          )}

          {/* Winding Path of Days */}
          <div className="relative py-2 space-y-4">
            {weekDays.map((day, idx) => {
              const isCompleted = !!completedDays[day.day]?.completedAt;
              const isCurrent = day.day === currentDay;
              const isLocked = day.day > currentDay;

              return (
                <PathDayNode
                  key={day.day}
                  day={day}
                  index={idx}
                  isCompleted={isCompleted}
                  isCurrent={isCurrent}
                  isLocked={isLocked}
                  onStart={handleStartDay}
                />
              );
            })}
          </div>

          {/* Collapsed About This Program */}
          <Card className="p-0 overflow-hidden">
            <button
              type="button"
              onClick={() => setAboutOpen((v) => !v)}
              aria-expanded={aboutOpen}
              className="w-full flex items-center justify-between px-5 py-4 min-h-12 text-left cursor-pointer hover:bg-surface-soft/60 transition"
            >
              <span className="text-[17px] font-semibold font-display text-text">
                About this program
              </span>
              <ChevronDown
                size={20}
                strokeWidth={1.75}
                className={`text-muted transition-transform duration-200 ${aboutOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {aboutOpen && (
              <div className="px-5 pb-5 pt-2 border-t border-border space-y-5">
                <p className="text-[16px] text-text leading-relaxed">{FINAL_PRINCIPLE.text}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {RECOVERY_TIMELINE.map((item, i) => (
                    <div key={i} className="p-3.5 rounded-tile bg-surface-soft space-y-1">
                      <p className="text-[14px] font-semibold text-primary-text">
                        {item.timeframe} · {item.badge}
                      </p>
                      <p className="text-[14px] text-muted">{item.milestone}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Sticky Desktop Right Panel */}
        <aside className="hidden lg:block sticky top-24 space-y-4">
          {ProgressRingPanel}

          {nextMilestone && (
            <Card className="space-y-2">
              <div className="flex items-center gap-2 text-reward">
                <Trophy size={18} strokeWidth={1.75} />
                <span className="text-[13px] font-semibold text-muted">
                  Next milestone · Day {nextMilestone.day}
                </span>
              </div>
              <p className="text-[15px] font-semibold text-text">{nextMilestone.result}</p>
            </Card>
          )}

          <Card className="space-y-3">
            <div className="flex items-center gap-2">
              <Star size={18} strokeWidth={1.75} className="text-reward" />
              <h3 className="text-[17px] font-semibold font-display text-text">Daily habits</h3>
            </div>
            <div className="space-y-2.5">
              {GOLDEN_HABITS.map((h) => (
                <div key={h.id} className="text-[14px]">
                  <p className="font-semibold text-text">{h.title}</p>
                  <p className="text-muted text-[13px]">{h.description}</p>
                </div>
              ))}
            </div>
          </Card>
        </aside>
      </div>

      {/* Mobile Sticky Start CTA above BottomNav */}
      {currentDay <= maxProgramDays && (
        <div className="lg:hidden fixed bottom-[72px] left-4 right-4 z-30">
          <Button onClick={() => handleStartDay(currentDay)} className="w-full shadow-floating">
            Start Day {currentDay}
          </Button>
        </div>
      )}
    </div>
  );
};

export default memo(ProgramView);
