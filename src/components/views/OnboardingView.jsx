import React, { useState } from 'react';
import { Check } from 'lucide-react';
import Mascot from '../ui/Mascot';
import Button from '../ui/Button';
import Card from '../ui/Card';

const GOALS_OPTIONS = [
  { id: 'stuttering', label: 'Fewer blocks' },
  { id: 'pronunciation', label: 'Clearer sounds' },
  { id: 'confidence', label: 'Confident speaking' },
  { id: 'breathing', label: 'Better breath' },
];

const OnboardingView = ({ userSettings, updateUserSettings, completeOnboarding }) => {
  const [step, setStep] = useState(1);
  const [preferences, setPreferences] = useState({
    languagePreference: userSettings?.languagePreference || 'Hindi',
    speechGoals: userSettings?.speechGoals || [],
    practiceTime: userSettings?.practiceTime || 15,
  });

  const handleNext = () => setStep((s) => s + 1);
  const handleBack = () => setStep((s) => Math.max(1, s - 1));

  const toggleGoal = (goalId) => {
    setPreferences((prev) => {
      const g = prev.speechGoals;
      return {
        ...prev,
        speechGoals: g.includes(goalId) ? g.filter((i) => i !== goalId) : [...g, goalId],
      };
    });
  };

  const handleFinish = async () => {
    await updateUserSettings({
      ...preferences,
      hasCompletedOnboarding: true,
    });
    completeOnboarding?.();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome setup"
      className="fixed inset-0 z-50 bg-bg text-text flex flex-col justify-between p-4 sm:p-8 overflow-y-auto"
    >
      {/* Top Progress + Skip */}
      <div className="w-full max-w-[440px] mx-auto flex items-center justify-between gap-4 pt-2">
        <div className="flex gap-2 flex-1">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`h-2 flex-1 rounded-full transition-colors ${
                step >= i ? 'bg-primary' : 'bg-surface-soft'
              }`}
            />
          ))}
        </div>
        <Button variant="ghost" onClick={handleFinish} className="!min-h-10 !px-3 text-[14px]">
          Skip
        </Button>
      </div>

      {/* Centered Question Content */}
      <div className="w-full max-w-[440px] mx-auto my-auto py-8 text-center space-y-6">
        <Mascot mood="happy" size={96} className="mx-auto" />

        {step === 1 && (
          <div className="space-y-3">
            <h1 className="text-[28px] font-bold font-display text-text">
              Welcome to SpeechGood
            </h1>
            <p className="text-[16px] text-muted">
              Let&apos;s set a comfortable daily pace together. You can change anything later.
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h1 className="text-[26px] font-bold font-display text-text">
              Which language do you prefer?
            </h1>
            <div className="grid grid-cols-2 gap-3">
              {['Hindi', 'English'].map((lang) => {
                const selected = preferences.languagePreference === lang;
                return (
                  <Card
                    key={lang}
                    onClick={() => setPreferences({ ...preferences, languagePreference: lang })}
                    className={`p-5 text-center font-display font-semibold text-[18px] ${
                      selected ? 'border-primary bg-primary-soft/50 text-primary-text' : ''
                    }`}
                  >
                    {lang}
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h1 className="text-[26px] font-bold font-display text-text">
              What do you want to work on?
            </h1>
            <div className="grid grid-cols-2 gap-3">
              {GOALS_OPTIONS.map((goal) => {
                const isSelected = preferences.speechGoals.includes(goal.id);
                return (
                  <button
                    key={goal.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleGoal(goal.id)}
                    className={`p-4 min-h-[84px] rounded-tile border text-left flex flex-col justify-between transition cursor-pointer ${
                      isSelected
                        ? 'border-primary bg-primary-soft text-primary-text'
                        : 'border-border bg-surface text-text hover:bg-surface-soft'
                    }`}
                  >
                    <span className="flex justify-end w-full">
                      {isSelected && <Check size={16} strokeWidth={2.5} />}
                    </span>
                    <span className="text-[15px] font-semibold leading-tight">{goal.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <h1 className="text-[26px] font-bold font-display text-text">
              Daily practice time
            </h1>
            <div className="space-y-4">
              <p className="text-[40px] font-bold font-display text-primary-text tabular-nums">
                {preferences.practiceTime} min
              </p>
              <input
                type="range"
                aria-label="Daily practice minutes"
                min="5"
                max="60"
                step="5"
                value={preferences.practiceTime}
                onChange={(e) =>
                  setPreferences({ ...preferences, practiceTime: parseInt(e.target.value, 10) })
                }
                className="w-full cursor-pointer"
              />
              <div className="flex justify-between text-[13px] text-muted">
                <span>5 min</span>
                <span>30 min</span>
                <span>60 min</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Fixed Bottom Controls */}
      <div className="w-full max-w-[440px] mx-auto flex items-center justify-between gap-3 pb-2">
        {step > 1 ? (
          <Button variant="secondary" onClick={handleBack}>
            Back
          </Button>
        ) : (
          <div />
        )}

        {step < 4 ? (
          <Button variant="primary" onClick={handleNext} className={step === 1 ? 'w-full' : ''}>
            {step === 1 ? 'Get started' : 'Continue'}
          </Button>
        ) : (
          <Button variant="primary" onClick={handleFinish}>
            Finish setup
          </Button>
        )}
      </div>
    </div>
  );
};

export default OnboardingView;
