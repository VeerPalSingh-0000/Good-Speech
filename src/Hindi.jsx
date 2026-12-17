// src/Hindi.jsx

import React, { useState, useMemo, memo, useCallback, Suspense, lazy } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';

import Header from './components/Header';
import Sidebar from './components/Sidebar';
import BottomNav from './components/BottomNav';
import Footer from './components/Footer';

const HomeView = lazy(() => import('./components/views/HomeView'));
const VarnmalaView = lazy(() => import('./components/views/VarnmalaView'));
const StoriesView = lazy(() => import('./components/views/StoriesView'));
const RecordsView = lazy(() => import('./components/views/RecordsView'));
const HistoryView = lazy(() => import('./components/views/HistoryView'));
const BreathingView = lazy(() => import('./components/views/BreathingView'));
const TongueTwistersView = lazy(() => import('./components/views/TongueTwistersView'));
const MirrorView = lazy(() => import('./components/views/MirrorView'));
const ProfileView = lazy(() => import('./components/views/ProfileView'));
const EducationView = lazy(() => import('./components/views/EducationView'));
const OnboardingView = lazy(() => import('./components/views/OnboardingView'));
const ProgramView = lazy(() => import('./components/views/ProgramView'));
const DayDetailView = lazy(() => import('./components/views/DayDetailView'));
const EasyOnsetView = lazy(() => import('./components/views/EasyOnsetView'));

import { useHindiRecords } from './hooks/useHindiRecords';
import { useHindiTimers } from './hooks/useHindiTimers';
import { allStories } from './data/stories/index';
import LoadingScreen from './components/ui/LoadingScreen';

const PageTransition = memo(({ children }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.16, ease: 'easeOut' }}
  >
    {children}
  </motion.div>
));

PageTransition.displayName = 'PageTransition';

const computeStreak = (records) => {
  if (!records) return 0;
  const allRecords = [
    ...(records.sounds || []),
    ...(records.varnmala || []),
    ...(records.stories || []),
  ];
  if (allRecords.length === 0) return 0;

  const practiceDates = [
    ...new Set(
      allRecords.map((r) =>
        new Date(r.timestamp?.seconds ? r.timestamp.seconds * 1000 : r.timestamp).toDateString()
      )
    ),
  ];
  if (practiceDates.length === 0) return 0;

  const sortedDates = practiceDates.map((d) => new Date(d)).sort((a, b) => b - a);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (
    sortedDates[0].getTime() !== today.getTime() &&
    sortedDates[0].getTime() !== yesterday.getTime()
  ) {
    return 0;
  }

  let streak = 1;
  for (let i = 1; i < sortedDates.length; i++) {
    const dayBefore = new Date(sortedDates[i - 1]);
    dayBefore.setDate(dayBefore.getDate() - 1);
    if (dayBefore.toDateString() === sortedDates[i].toDateString()) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
};

const Hindi = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showVarnmala, setShowVarnmala] = useState(true);

  const showNotification = useCallback((message, type = 'info') => {
    switch (type) {
      case 'success':
        toast.success(message);
        break;
      case 'error':
        toast.error(message);
        break;
      default:
        toast(message);
        break;
    }
  }, []);

  const {
    records,
    isLoading,
    saveToFirebase,
    deleteRecord,
    storyBookmarks,
    lineBookmarks,
    toggleStoryBookmark,
    toggleLineBookmark,
    userSettings,
    updateUserSettings,
  } = useHindiRecords(user, showNotification);

  const timerProps = useHindiTimers(saveToFirebase, showNotification, records);

  const streak = useMemo(() => computeStreak(records), [records]);

  const getCurrentView = useCallback(() => {
    const path = location.pathname.substring(1);
    return path === '' ? 'home' : path;
  }, [location.pathname]);

  const currentView = getCurrentView();

  const handleNavigation = useCallback(
    (viewKey) => {
      navigate(viewKey === 'home' ? '/' : `/${viewKey}`);
    },
    [navigate]
  );

  const handleStartVarnmala = useCallback(() => {
    timerProps.startVarnmalaTimer();
    setShowVarnmala(true);
  }, [timerProps]);

  const handleStopVarnmala = useCallback(
    (shouldRecord) => {
      timerProps.stopVarnmalaTimer(shouldRecord);
    },
    [timerProps]
  );

  const commonProps = useMemo(
    () => ({
      user,
      records,
      deleteRecord,
      showNotification,
      saveToFirebase,
      ...timerProps,
    }),
    [user, records, deleteRecord, showNotification, saveToFirebase, timerProps]
  );

  if (isLoading) return <LoadingScreen />;

  const showOnboarding = userSettings && !userSettings.hasCompletedOnboarding;
  const showFooter = ['home', 'learn', 'profile'].includes(currentView);

  return (
    <>
      <a href="#main-content" className="visually-hidden fixed top-3 left-3 z-[100] bg-primary text-white px-4 py-2 rounded-control font-semibold">
        Skip to content
      </a>

      <Toaster
        position="bottom-center"
        containerStyle={{ bottom: 84 }}
        toastOptions={{
          style: {
            background: 'var(--surface)',
            color: 'var(--text)',
            border: '1px solid var(--border)',
            borderRadius: '14px',
            boxShadow: 'var(--shadow-floating)',
            fontSize: '14px',
          },
          duration: 2500,
        }}
      />

      <div className="min-h-screen bg-bg text-text font-body flex overflow-x-hidden">
        <Sidebar
          currentView={currentView}
          setCurrentView={handleNavigation}
          streak={streak}
        />

        <div className="flex-1 flex flex-col min-w-0 min-h-screen">
          <Header
            user={user}
            onLogout={onLogout}
            currentView={currentView}
            setCurrentView={handleNavigation}
          />

          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 w-full px-4 lg:px-8 pt-6 pb-24 lg:pb-10 outline-none"
          >
            <AnimatePresence mode="wait">
              {showOnboarding && (
                <Suspense key="onboarding" fallback={<LoadingScreen />}>
                  <OnboardingView
                    userSettings={userSettings}
                    updateUserSettings={updateUserSettings}
                  />
                </Suspense>
              )}
              <Suspense key="routes" fallback={<LoadingScreen />}>
                <Routes location={location} key={location.pathname}>
                  <Route
                    path="/"
                    element={
                      <PageTransition>
                        <HomeView
                          user={user}
                          records={records}
                          setCurrentView={handleNavigation}
                          userSettings={userSettings}
                          streak={streak}
                        />
                      </PageTransition>
                    }
                  />
                  <Route
                    path="/program"
                    element={
                      <PageTransition>
                        <ProgramView
                          userSettings={userSettings}
                          updateUserSettings={updateUserSettings}
                        />
                      </PageTransition>
                    }
                  />
                  <Route
                    path="/program/day/:dayNumber"
                    element={
                      <PageTransition>
                        <DayDetailView
                          userSettings={userSettings}
                          updateUserSettings={updateUserSettings}
                          setCurrentView={handleNavigation}
                        />
                      </PageTransition>
                    }
                  />
                  <Route
                    path="/varnmala"
                    element={
                      <PageTransition>
                        <VarnmalaView
                          {...commonProps}
                          showVarnmala={showVarnmala}
                          startVarnmalaTimer={handleStartVarnmala}
                          stopVarnmalaTimer={handleStopVarnmala}
                        />
                      </PageTransition>
                    }
                  />
                  <Route
                    path="/stories"
                    element={
                      <PageTransition>
                        <StoriesView
                          {...commonProps}
                          userSettings={userSettings}
                          stories={allStories}
                          storyBookmarks={storyBookmarks}
                          lineBookmarks={lineBookmarks}
                          onToggleStoryBookmark={toggleStoryBookmark}
                          onToggleLineBookmark={toggleLineBookmark}
                        />
                      </PageTransition>
                    }
                  />
                  <Route
                    path="/easy-onset"
                    element={
                      <PageTransition>
                        <EasyOnsetView {...commonProps} />
                      </PageTransition>
                    }
                  />
                  <Route
                    path="/breathing"
                    element={
                      <PageTransition>
                        <BreathingView />
                      </PageTransition>
                    }
                  />
                  <Route
                    path="/twisters"
                    element={
                      <PageTransition>
                        <TongueTwistersView />
                      </PageTransition>
                    }
                  />
                  <Route
                    path="/mirror"
                    element={
                      <PageTransition>
                        <MirrorView />
                      </PageTransition>
                    }
                  />
                  <Route
                    path="/records"
                    element={
                      <PageTransition>
                        <RecordsView records={records} deleteRecord={deleteRecord} />
                      </PageTransition>
                    }
                  />
                  <Route
                    path="/history"
                    element={
                      <PageTransition>
                        <HistoryView records={records} />
                      </PageTransition>
                    }
                  />
                  <Route
                    path="/learn"
                    element={
                      <PageTransition>
                        <EducationView />
                      </PageTransition>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <PageTransition>
                        <ProfileView
                          user={user}
                          records={records}
                          onLogout={onLogout}
                          userSettings={userSettings}
                          updateUserSettings={updateUserSettings}
                          streak={streak}
                        />
                      </PageTransition>
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </AnimatePresence>
          </main>

          {showFooter && <Footer />}
          <BottomNav
            currentView={currentView}
            setCurrentView={handleNavigation}
            onLogout={onLogout}
          />
        </div>
      </div>
    </>
  );
};

export default memo(Hindi);
