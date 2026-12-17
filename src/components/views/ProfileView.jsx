// src/components/views/ProfileView.jsx

import React, { useState, useEffect } from 'react';
import { ChevronRight, Lock, Award } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { useGamification, BADGE_DEFINITIONS } from '../../hooks/useGamification';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';

const ProfileView = ({
  user,
  records,
  onLogout,
  userSettings = {},
  updateUserSettings = async () => {},
  streak = 0,
}) => {
  const { resetPassword, updateUserProfile, switchGoogleDriveAccount, driveUserEmail } = useAuth();

  const initialName = user?.displayName || user?.email?.split('@')[0] || 'Speech Learner';
  const [displayName, setDisplayName] = useState(initialName);
  const [isEditing, setIsEditing] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(userSettings.notificationsEnabled || false);
  const [practiceTime, setPracticeTime] = useState(userSettings.practiceTime || 15);
  const [languagePref, setLanguagePref] = useState(userSettings.languagePreference || 'Hindi');
  const [isConnectingDrive, setIsConnectingDrive] = useState(false);

  useEffect(() => {
    setPushEnabled(userSettings.notificationsEnabled || false);
    setPracticeTime(userSettings.practiceTime || 15);
    setLanguagePref(userSettings.languagePreference || 'Hindi');
  }, [userSettings]);

  const gamification = useGamification(records, { streak });

  const allRecords = [
    ...(records?.sounds || []),
    ...(records?.varnmala || []),
    ...(records?.stories || []),
  ];
  const totalSessions = allRecords.length;
  const totalMinutes = Math.round(allRecords.reduce((sum, r) => sum + (r.time || 0), 0) / 600);
  const totalHoursText =
    totalMinutes >= 60 ? `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m` : `${totalMinutes}m`;

  const handleSaveProfile = async () => {
    if (!displayName.trim()) {
      toast.error('Please enter a name.');
      return;
    }
    try {
      await updateUserProfile(displayName.trim());
      toast.success('Profile updated.');
      setIsEditing(false);
    } catch {
      toast.error("Couldn't save profile.");
    }
  };

  const handleCancelEdit = () => {
    setDisplayName(initialName);
    setIsEditing(false);
  };

  const handleSwitchDriveAccount = async () => {
    try {
      setIsConnectingDrive(true);
      toast.loading('Opening Google account picker...', { id: 'drivePicker' });
      await switchGoogleDriveAccount();
      toast.success('Google Drive linked.', { id: 'drivePicker' });
    } catch (err) {
      toast.error(err.message || "Couldn't connect Google Drive.", { id: 'drivePicker' });
    } finally {
      setIsConnectingDrive(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!user?.email) return toast.error('No email linked to this account.');
    try {
      await resetPassword(user.email);
      toast.success('Password reset email sent.');
    } catch (err) {
      toast.error(err.message || "Couldn't send reset email.");
    }
  };

  const handlePushToggle = async () => {
    if (!('Notification' in window)) {
      return toast.error('Browser notifications are not supported here.');
    }

    if (pushEnabled) {
      setPushEnabled(false);
      await updateUserSettings({ notificationsEnabled: false });
      toast.success('Reminders turned off.');
      return;
    }

    try {
      const permission = await window.Notification.requestPermission();
      if (permission === 'granted') {
        setPushEnabled(true);
        await updateUserSettings({ notificationsEnabled: true });
        toast.success('Reminders enabled.');
      } else {
        toast.error('Permission denied in browser settings.');
      }
    } catch {
      toast.error("Couldn't enable reminders.");
    }
  };

  const savePracticeTime = async (val = practiceTime) => {
    try {
      if (val !== userSettings.practiceTime) {
        await updateUserSettings({ practiceTime: val });
        toast.success('Daily goal saved.');
      }
    } catch {
      toast.error("Couldn't save daily goal.");
    }
  };

  const handleLanguageChange = async (nextLang) => {
    setLanguagePref(nextLang);
    await updateUserSettings({ languagePreference: nextLang });
    toast.success(`Language set to ${nextLang}.`);
  };

  const earnedBadgeIds = new Set((gamification.badges || []).map((b) => b.id));
  const linkedDrive = driveUserEmail || localStorage.getItem('driveUserEmail');

  return (
    <div className="max-w-[1040px] mx-auto space-y-6">
      <h1 className="text-[26px] lg:text-[34px] font-bold font-display text-text leading-[1.25]">
        Profile
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 items-start">
        {/* Left 300px Summary Card */}
        <Card className="text-center space-y-5">
          <div className="w-20 h-20 rounded-full bg-primary-soft text-primary-text font-display font-bold text-[28px] flex items-center justify-center mx-auto overflow-hidden border border-border">
            {user?.photoURL ? (
              <img src={user.photoURL} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              <span>{displayName.charAt(0).toUpperCase()}</span>
            )}
          </div>

          {isEditing ? (
            <div className="space-y-3 text-left">
              <Input
                label="Display name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
              <div className="flex gap-2">
                <Button variant="secondary" onClick={handleCancelEdit} className="flex-1">
                  Cancel
                </Button>
                <Button variant="primary" onClick={handleSaveProfile} className="flex-1">
                  Save
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <h2 className="text-[20px] font-semibold font-display text-text">{displayName}</h2>
              <p className="text-[14px] text-muted truncate">{user?.email}</p>
              <div className="pt-2">
                <Button variant="secondary" onClick={() => setIsEditing(true)}>
                  Edit
                </Button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-border">
            <div>
              <p className="text-[20px] font-bold font-display text-text tabular-nums">
                {totalSessions}
              </p>
              <p className="text-[13px] text-muted">sessions</p>
            </div>
            <div>
              <p className="text-[20px] font-bold font-display text-text tabular-nums">
                {totalHoursText}
              </p>
              <p className="text-[13px] text-muted">total</p>
            </div>
          </div>
        </Card>

        {/* Right Column */}
        <div className="space-y-5">
          {/* Practice Card */}
          <Card className="space-y-5">
            <h2 className="text-[18px] font-semibold font-display text-text">Practice</h2>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="daily-goal-slider" className="text-[15px] font-medium text-text">
                  Daily goal
                </label>
                <span className="text-[16px] font-semibold text-primary-text tabular-nums">
                  {practiceTime} min
                </span>
              </div>
              <input
                id="daily-goal-slider"
                type="range"
                min="5"
                max="60"
                step="5"
                value={practiceTime}
                onChange={(e) => setPracticeTime(parseInt(e.target.value, 10))}
                onMouseUp={() => savePracticeTime(practiceTime)}
                onTouchEnd={() => savePracticeTime(practiceTime)}
                onBlur={() => savePracticeTime(practiceTime)}
                className="w-full cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between py-2 border-t border-border">
              <div>
                <p className="text-[15px] font-medium text-text">Reminders</p>
                <p className="text-[13px] text-muted">Gentle daily practice reminder</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={pushEnabled}
                aria-label="Daily practice reminders"
                onClick={handlePushToggle}
                className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer ${
                  pushEnabled ? 'bg-primary' : 'bg-surface-soft border border-border'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                    pushEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-2 border-t border-border">
              <span className="text-[15px] font-medium text-text">Language</span>
              <div className="flex items-center gap-2">
                {['Hindi', 'English'].map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => handleLanguageChange(lang)}
                    className={`px-3.5 h-9 rounded-full text-[14px] font-medium transition cursor-pointer ${
                      languagePref === lang
                        ? 'bg-primary-soft text-primary-text font-semibold'
                        : 'bg-surface-soft text-muted hover:text-text'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* Badges Card */}
          <Card className="space-y-4">
            <h2 className="text-[18px] font-semibold font-display text-text">Badges</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {BADGE_DEFINITIONS.map((badge) => {
                const earned = earnedBadgeIds.has(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`p-3 rounded-tile border text-center space-y-1.5 ${
                      earned
                        ? 'bg-surface border-reward/40'
                        : 'bg-surface-soft/70 border-border opacity-60'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full mx-auto flex items-center justify-center ${
                        earned ? 'bg-reward/15 text-reward' : 'bg-surface text-muted'
                      }`}
                    >
                      {earned ? <Award size={18} /> : <Lock size={15} />}
                    </div>
                    <p className="text-[13px] font-semibold text-text leading-tight">
                      {badge.title}
                    </p>
                    <p className="text-[12px] text-muted leading-tight">{badge.description}</p>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Account Card */}
          <Card className="p-0 overflow-hidden divide-y divide-border">
            <div className="px-5 py-3.5">
              <h2 className="text-[18px] font-semibold font-display text-text">Account</h2>
            </div>

            <button
              type="button"
              onClick={handlePasswordReset}
              className="w-full px-5 py-3.5 min-h-12 flex items-center justify-between text-left hover:bg-surface-soft/60 transition cursor-pointer"
            >
              <span className="text-[15px] font-medium text-text">Change password</span>
              <ChevronRight size={18} className="text-muted" />
            </button>

            <button
              type="button"
              onClick={handleSwitchDriveAccount}
              disabled={isConnectingDrive}
              className="w-full px-5 py-3.5 min-h-12 flex items-center justify-between text-left hover:bg-surface-soft/60 transition cursor-pointer disabled:opacity-50"
            >
              <div className="min-w-0 pr-3">
                <p className="text-[15px] font-medium text-text">Google Drive</p>
                <p className="text-[13px] text-muted truncate">
                  {linkedDrive ? `Linked to ${linkedDrive}` : 'Connect a Google account'}
                </p>
              </div>
              <ChevronRight size={18} className="text-muted shrink-0" />
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="w-full px-5 py-3.5 min-h-12 flex items-center justify-between text-left hover:bg-danger/10 transition cursor-pointer"
            >
              <span className="text-[15px] font-semibold text-danger">Sign out</span>
              <ChevronRight size={18} className="text-danger" />
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
