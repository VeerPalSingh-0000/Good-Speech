// src/components/views/DayDetailView.jsx

import React, { useState, useMemo, useCallback, memo, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Clock,
  Circle,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  getDayData,
  getWeekForDay,
  getDayTotalDuration,
  getPhaseForDay,
  getMaxProgramDays,
} from '../../data/programData';
import ActivityTimer from '../ui/ActivityTimer';
import BackButton from '../ui/BackButton';
import Card from '../ui/Card';
import Button from '../ui/Button';
import ProgressBar from '../ui/ProgressBar';
import Tabs from '../ui/Tabs';

const ActivityRow = memo(
  ({ activity, isCompleted, isExpanded, onToggleExpand, onComplete, onUndo, onNavigate }) => {
    const [instrLang, setInstrLang] = useState('en');
    const hasHindi = Boolean(activity.instructions);

    return (
      <Card className={`p-0 overflow-hidden transition-colors ${isCompleted ? 'border-success/40 bg-success-soft/25' : ''}`}>
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className="w-full flex items-center gap-3.5 px-4 py-3.5 min-h-14 text-left hover:bg-surface-soft/50 transition cursor-pointer"
        >
          <span
            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              isCompleted
                ? 'bg-success text-white'
                : isExpanded
                  ? 'bg-primary text-white'
                  : 'bg-surface-soft text-muted'
            }`}
          >
            {isCompleted ? <Check size={16} strokeWidth={2.25} /> : <Circle size={14} strokeWidth={2} />}
          </span>

          <div className="flex-1 min-w-0">
            <p className={`text-[16px] font-semibold truncate ${isCompleted ? 'text-success' : 'text-text'}`}>
              {activity.titleEn || activity.title}
            </p>
            <p className="text-[13px] text-muted flex items-center gap-1.5">
              <Clock size={12} strokeWidth={1.75} />
              <span>{activity.duration} min</span>
            </p>
          </div>

          <ChevronDown
            size={18}
            strokeWidth={1.75}
            className={`text-muted shrink-0 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
          />
        </button>

        {isExpanded && (
          <div className="px-4 pb-5 pt-3 border-t border-border space-y-5">
            {hasHindi && activity.instructionsEn && (
              <div className="flex justify-end">
                <Tabs
                  value={instrLang}
                  onChange={setInstrLang}
                  ariaLabel="Instruction language"
                  items={[
                    { value: 'en', label: 'EN' },
                    { value: 'hi', label: 'हिं' },
                  ]}
                />
              </div>
            )}

            <div className="p-4 rounded-tile bg-surface-soft">
              {instrLang === 'hi' && activity.instructions ? (
                <p lang="hi" className="text-[16px] text-text leading-relaxed">
                  {activity.instructions}
                </p>
              ) : (
                <p className="text-[16px] text-text leading-relaxed">
                  {activity.instructionsEn || activity.instructions}
                </p>
              )}
            </div>

            {activity.sentences && activity.sentences.length > 0 && (
              <div className="space-y-2">
                <p className="text-[13px] font-semibold text-muted">Practice sentences</p>
                {activity.sentences.map((sentence, idx) => (
                  <div key={idx} lang="hi" className="p-3.5 rounded-tile bg-surface-soft/70 border border-border text-[17px] font-medium text-text">
                    {sentence}
                  </div>
                ))}
              </div>
            )}

            {activity.prompt && (
              <div className="p-4 rounded-tile bg-primary-soft/50 border border-primary/20 space-y-1">
                <p className="text-[13px] font-semibold text-primary-text">Speaking prompt</p>
                <p className="text-[16px] font-semibold text-text">
                  {activity.prompt.english || activity.prompt.hindi}
                </p>
                {activity.prompt.hindi && (
                  <p lang="hi" className="text-[15px] text-muted">
                    {activity.prompt.hindi}
                  </p>
                )}
              </div>
            )}

            {activity.targetWPM && (
              <p className="text-[14px] font-medium text-primary-text">
                Target pace: {activity.targetWPM} WPM
              </p>
            )}

            <div className="pt-2 flex flex-col items-center gap-4">
              <ActivityTimer
                id={activity.id}
                durationMinutes={activity.duration}
                onComplete={() => onComplete(activity.id)}
                onUndo={() => onUndo?.(activity.id)}
                isCompleted={isCompleted}
                size="md"
              />

              {activity.linkedView && !isCompleted && (
                <Button
                  variant="soft"
                  onClick={() => onNavigate(activity.linkedView)}
                >
                  <ExternalLink size={16} strokeWidth={1.75} />
                  <span>Open in app</span>
                </Button>
              )}
            </div>
          </div>
        )}
      </Card>
    );
  }
);

ActivityRow.displayName = 'ActivityRow';

const DayDetailView = ({ userSettings, updateUserSettings }) => {
  const navigate = useNavigate();
  const { dayNumber } = useParams();
  const dayNum = parseInt(dayNumber, 10);

  const dayData = useMemo(() => getDayData(dayNum), [dayNum]);
  const weekData = useMemo(() => getWeekForDay(dayNum), [dayNum]);
  const totalDuration = useMemo(() => getDayTotalDuration(dayNum), [dayNum]);

  const programProgress = userSettings?.programProgress || {
    currentDay: 1,
    startDate: null,
    completedDays: {},
  };

  const dayProgress = programProgress.completedDays?.[dayNum] || null;
  const [completedActivities, setCompletedActivities] = useState(dayProgress?.activities || {});
  const [dayCompleted, setDayCompleted] = useState(!!dayProgress?.completedAt);

  const [expandedId, setExpandedId] = useState(() => {
    const acts = dayData?.activities || [];
    const firstUncompleted = acts.find((a) => !(dayProgress?.activities || {})[a.id]);
    return firstUncompleted ? firstUncompleted.id : acts[0]?.id || null;
  });

  useEffect(() => {
    const dp = programProgress.completedDays?.[dayNum] || null;
    setCompletedActivities(dp?.activities || {});
    setDayCompleted(!!dp?.completedAt);
    const acts = dayData?.activities || [];
    const firstUncompleted = acts.find((a) => !(dp?.activities || {})[a.id]);
    setExpandedId(firstUncompleted ? firstUncompleted.id : acts[0]?.id || null);
  }, [dayNum]);

  const activitiesTotal = dayData?.activities?.length || 0;
  const activitiesCompleted = Object.keys(completedActivities).filter((k) => completedActivities[k]).length;
  const allDone = activitiesCompleted === activitiesTotal && activitiesTotal > 0;

  useEffect(() => {
    if (allDone && !dayCompleted) {
      setDayCompleted(true);

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReduced) {
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#6246D9', '#F5A623', '#1D7A55'],
        });
      }

      if (!programProgress.completedDays?.[dayNum]?.completedAt) {
        const newCompletedDays = {
          ...programProgress.completedDays,
          [dayNum]: {
            ...(programProgress.completedDays?.[dayNum] || {}),
            completedAt: new Date().toISOString(),
            activities: completedActivities,
          },
        };
        const newCurrentDay = Math.max(programProgress.currentDay, dayNum + 1);
        updateUserSettings({
          programProgress: {
            ...programProgress,
            completedDays: newCompletedDays,
            currentDay: newCurrentDay,
          },
        });
      }
    }
  }, [allDone, dayCompleted, programProgress, dayNum, completedActivities, updateUserSettings]);

  const handleActivityComplete = useCallback(
    (activityId) => {
      const updated = { ...completedActivities, [activityId]: true };
      setCompletedActivities(updated);

      const total = dayData?.activities?.length || 0;
      const completedCount = Object.keys(updated).filter((k) => updated[k]).length;
      const isNowAllDone = completedCount === total && total > 0;

      let newCurrentDay = programProgress.currentDay;
      let completedAt = programProgress.completedDays?.[dayNum]?.completedAt;

      if (isNowAllDone && !completedAt) {
        newCurrentDay = Math.max(programProgress.currentDay, dayNum + 1);
        completedAt = new Date().toISOString();
      }

      const newCompletedDays = {
        ...programProgress.completedDays,
        [dayNum]: {
          ...(programProgress.completedDays?.[dayNum] || {}),
          activities: updated,
          ...(completedAt ? { completedAt } : {}),
        },
      };

      updateUserSettings({
        programProgress: {
          ...programProgress,
          completedDays: newCompletedDays,
          currentDay: newCurrentDay,
        },
      });

      const acts = dayData?.activities || [];
      const currentIndex = acts.findIndex((a) => a.id === activityId);
      const nextUncompleted =
        acts.slice(currentIndex + 1).find((a) => !updated[a.id]) || acts.find((a) => !updated[a.id]);
      setExpandedId(nextUncompleted ? nextUncompleted.id : null);
    },
    [dayNum, programProgress, updateUserSettings, dayData, completedActivities]
  );

  const handleActivityUndo = useCallback(
    (activityId) => {
      const updated = { ...completedActivities, [activityId]: false };
      setCompletedActivities(updated);
      const newCompletedDays = {
        ...programProgress.completedDays,
        [dayNum]: {
          ...(programProgress.completedDays?.[dayNum] || {}),
          activities: updated,
        },
      };
      updateUserSettings({
        programProgress: {
          ...programProgress,
          completedDays: newCompletedDays,
        },
      });
    },
    [dayNum, programProgress, updateUserSettings, completedActivities]
  );

  const maxProgramDay = useMemo(() => getMaxProgramDays(), []);
  const handleNavigateToView = useCallback((viewPath) => navigate(viewPath), [navigate]);
  const handleGoBack = useCallback(() => {
    const dayPhase = getPhaseForDay(dayNum);
    navigate('/program', { state: { phaseId: dayPhase?.id || 1 } });
  }, [dayNum, navigate]);

  const handleNextDay = useCallback(() => {
    const nextDay = dayNum + 1;
    if (nextDay <= maxProgramDay) navigate(`/program/day/${nextDay}`);
    else handleGoBack();
  }, [dayNum, maxProgramDay, navigate, handleGoBack]);

  if (!dayData || !weekData) {
    return (
      <div className="max-w-[720px] mx-auto py-16 text-center space-y-4">
        <p className="text-[18px] text-muted">Day not found.</p>
        <Button onClick={handleGoBack}>Back to program</Button>
      </div>
    );
  }

  return (
    <div className="max-w-[720px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BackButton onClick={handleGoBack} />
          <div>
            <p className="text-[13px] text-muted">
              Week {weekData.id} · {totalDuration} min
            </p>
            <h1 className="text-[26px] font-bold font-display text-text leading-tight">
              Day {dayNum}
            </h1>
          </div>
        </div>
        <span className="text-[15px] font-semibold text-text tabular-nums">
          {activitiesCompleted}/{activitiesTotal}
        </span>
      </div>

      <ProgressBar value={activitiesCompleted} max={activitiesTotal} label="Day activities progress" />

      {/* Completion Banner */}
      {dayCompleted && (
        <Card className="bg-success-soft border-success/30 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-success text-white flex items-center justify-center mx-auto">
            <Check size={24} strokeWidth={2.25} />
          </div>
          <div>
            <h2 className="text-[22px] font-bold font-display text-text">Day {dayNum} complete</h2>
            <p className="text-[15px] text-muted mt-1">
              Well done on taking time to practice today.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {dayNum < maxProgramDay && (
              <Button onClick={handleNextDay}>
                Start Day {dayNum + 1}
              </Button>
            )}
            <Button variant="secondary" onClick={handleGoBack}>
              Program overview
            </Button>
          </div>
        </Card>
      )}

      {/* Activity List */}
      <div className="space-y-3">
        {dayData.activities.map((activity) => (
          <ActivityRow
            key={activity.id}
            activity={activity}
            isCompleted={!!completedActivities[activity.id]}
            isExpanded={expandedId === activity.id}
            onToggleExpand={() => setExpandedId(expandedId === activity.id ? null : activity.id)}
            onComplete={handleActivityComplete}
            onUndo={handleActivityUndo}
            onNavigate={handleNavigateToView}
          />
        ))}
      </div>

      {/* Prev / Next Day Navigation */}
      <div className="flex items-center justify-between pt-2">
        {dayNum > 1 ? (
          <Button variant="secondary" onClick={() => navigate(`/program/day/${dayNum - 1}`)}>
            <ChevronLeft size={18} strokeWidth={1.75} />
            <span>Day {dayNum - 1}</span>
          </Button>
        ) : (
          <div />
        )}

        {dayNum < maxProgramDay ? (
          <Button
            variant="primary"
            onClick={handleNextDay}
            disabled={dayNum >= programProgress.currentDay && !dayCompleted}
          >
            <span>Day {dayNum + 1}</span>
            <ChevronRight size={18} strokeWidth={1.75} />
          </Button>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
};

export default memo(DayDetailView);
