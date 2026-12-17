// src/components/views/StoriesView.jsx

import React, { useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import { Search, X, ArrowLeft, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import CategoryCard from './stories/CategoryCard';
import StoryCard from './stories/StoryCard';
import StoryDisplayModal from './stories/StoryDisplayModal';
import LanguageSelector from './stories/LanguageSelector';
import BackButton from '../ui/BackButton';
import Chip from '../ui/Chip';
import Card from '../ui/Card';
import Button from '../ui/Button';
import ProgressBar from '../ui/ProgressBar';
import EmptyState from '../ui/EmptyState';
import { fetchRandomStory } from '../../lib/storyApi';
import { useAuth } from '../../contexts/AuthContext';
import { uploadToGoogleDrive } from '../../lib/googleDrive';

const StoriesView = ({
  storyTimer,
  stories = [],
  storyBookmarks = [],
  lineBookmarks = {},
  userSettings,
  onSelectStory = () => {},
  onToggleStoryBookmark = () => {},
  onToggleLineBookmark = () => {},
  startStoryTimer,
  pauseStoryTimer,
  resetStoryTimer,
  stopStoryTimer,
}) => {
  const [showStory, setShowStory] = useState(false);
  const [currentStory, setCurrentStory] = useState(null);
  const [activeChip, setActiveChip] = useState('All'); // 'All' | 'Easy' | 'Medium' | 'Hard' | 'Saved'
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingStory, setIsLoadingStory] = useState(false);
  const [storyError, setStoryError] = useState(null);

  const { getGoogleDriveToken, driveUserEmail } = useAuth();
  const {
    isRecording,
    recorderState,
    audioUrl,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    clearRecording,
    analyser,
  } = useAudioRecorder();

  const handleStartAudio = async () => {
    try {
      if (recorderState === 'idle') {
        if (audioUrl) clearRecording();
        const savedEmail = localStorage.getItem('driveUserEmail') || driveUserEmail;
        const cachedExpiry = localStorage.getItem('driveTokenExpiry');
        const isExpired = !cachedExpiry || Date.now() >= parseInt(cachedExpiry, 10);
        if (savedEmail && isExpired) {
          try {
            await getGoogleDriveToken(false);
          } catch {
            // Optional pre-refresh
          }
        }
        await startRecording();
      } else if (recorderState === 'paused') {
        resumeRecording();
      }
      startStoryTimer?.();
    } catch {
      startStoryTimer?.();
    }
  };

  const handlePauseAudio = () => {
    pauseRecording();
    pauseStoryTimer?.();
  };

  const handleResetAudio = () => {
    stopRecording();
    clearRecording();
    resetStoryTimer?.();
  };

  const handleSaveSession = async (story) => {
    const audioBlob = await stopRecording();
    stopStoryTimer?.(story, audioBlob);

    if (audioBlob) {
      try {
        const cachedExpiry = localStorage.getItem('driveTokenExpiry');
        const isTokenFresh = cachedExpiry && Date.now() < parseInt(cachedExpiry, 10);
        toast.loading(
          isTokenFresh ? 'Uploading to Google Drive...' : 'Connecting to Google Drive...',
          { id: 'driveUpload' }
        );
        let token = await getGoogleDriveToken(false);
        toast.loading('Uploading to Google Drive...', { id: 'driveUpload' });
        const fileName = `Story_${story?.title || 'Practice'}_${new Date().toISOString().slice(0, 10)}.webm`;
        try {
          await uploadToGoogleDrive(audioBlob, fileName, token);
        } catch {
          localStorage.removeItem('driveToken');
          localStorage.removeItem('driveTokenExpiry');
          token = await getGoogleDriveToken(false);
          await uploadToGoogleDrive(audioBlob, fileName, token);
        }
        toast.success('Session saved to Google Drive.', { id: 'driveUpload' });
      } catch (error) {
        if (error.code === 'auth/popup-closed-by-user') {
          toast.error('Drive upload cancelled.', { id: 'driveUpload' });
        } else {
          toast.error(error.message || "Couldn't upload to Google Drive.", { id: 'driveUpload' });
        }
      }
    }
  };

  const handleSelectStory = (story) => {
    setCurrentStory(story);
    setShowStory(true);
    onSelectStory?.(story.id);
  };

  const handleCloseModal = () => {
    setShowStory(false);
  };

  const handleLanguageSelect = async (languageCode) => {
    setIsLoadingStory(true);
    setStoryError(null);
    try {
      const story = await fetchRandomStory(languageCode);
      setCurrentStory(story);
      setShowStory(true);
      setIsLoadingStory(false);
    } catch (error) {
      setStoryError(error.message);
      setIsLoadingStory(false);
    }
  };

  // Detect most recent reading progress for "Continue reading" card
  const continueItem = useMemo(() => {
    try {
      const stored = localStorage.getItem('good_speech_story_progress');
      if (!stored) return null;
      const map = JSON.parse(stored);
      let latest = null;
      for (const [id, data] of Object.entries(map)) {
        const storyObj = stories.find((s) => String(s.id) === String(id));
        if (!storyObj) continue;
        if (!latest || new Date(data.updatedAt) > new Date(latest.updatedAt)) {
          latest = { story: storyObj, ...data };
        }
      }
      return latest;
    } catch {
      return null;
    }
  }, [stories, showStory]);

  const categories = useMemo(() => {
    const cats = {};
    stories.forEach((story) => {
      const cat = story.category || 'Other';
      cats[cat] = (cats[cat] || 0) + 1;
    });
    return Object.entries(cats).map(([name, count]) => ({ name, count }));
  }, [stories]);

  const showCategoriesGrid =
    activeChip === 'All' && !selectedCategory && !searchQuery.trim();

  const filteredStories = useMemo(() => {
    let result = stories;

    if (activeChip === 'Saved') {
      result = result.filter((s) => storyBookmarks.includes(s.id));
    } else if (['Easy', 'Medium', 'Hard'].includes(activeChip)) {
      result = result.filter((s) => s.difficulty === activeChip);
    }

    if (selectedCategory) {
      result = result.filter((s) => (s.category || 'Other') === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (s) => s.title?.toLowerCase().includes(q) || s.author?.toLowerCase().includes(q)
      );
    }

    return result;
  }, [activeChip, stories, storyBookmarks, selectedCategory, searchQuery]);

  const handleNextStory = () => {
    if (filteredStories.length === 0) return;
    const currentIndex = filteredStories.findIndex((s) => s.id === currentStory?.id);
    if (currentIndex === -1) {
      const isHindi =
        currentStory?.language?.includes('Hindi') || currentStory?.language?.includes('hi');
      handleLanguageSelect(isHindi ? 'hi' : 'en');
      return;
    }
    const nextIndex = (currentIndex + 1) % filteredStories.length;
    setCurrentStory(filteredStories[nextIndex]);
  };

  const CHIPS = ['All', 'Easy', 'Medium', 'Hard', 'Saved'];

  return (
    <div className="max-w-[1040px] mx-auto space-y-7">
      {/* Header + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BackButton />
          <h1 className="text-[26px] lg:text-[34px] font-bold font-display text-text leading-[1.25]">
            Stories
          </h1>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            size={18}
            strokeWidth={1.75}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
          />
          <input
            type="search"
            aria-label="Search stories"
            placeholder="Search stories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full min-h-11 pl-10 pr-10 rounded-control bg-surface border border-border text-[15px] text-text placeholder:text-muted focus:border-primary focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-muted hover:text-text cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Single Row Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 hide-scrollbar">
        {CHIPS.map((chip) => (
          <Chip
            key={chip}
            selected={activeChip === chip}
            onClick={() => {
              setActiveChip(chip);
              if (chip === 'All') setSelectedCategory(null);
            }}
          >
            {chip}
          </Chip>
        ))}
      </div>

      {/* Continue Reading Banner (if saved progress exists) */}
      {continueItem && showCategoriesGrid && (
        <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <div className="w-11 h-11 rounded-tile bg-primary-soft text-primary-text flex items-center justify-center shrink-0">
              <BookOpen size={20} strokeWidth={1.75} />
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="text-[13px] font-medium text-muted">Continue reading</p>
              <p className="text-[17px] font-semibold font-display text-text truncate">
                {continueItem.story.title}
              </p>
              {continueItem.page > 1 && (
                <ProgressBar value={Math.min(100, continueItem.page * 5)} max={100} />
              )}
            </div>
          </div>

          <Button
            variant="primary"
            onClick={() => handleSelectStory(continueItem.story)}
            className="shrink-0"
          >
            Resume
          </Button>
        </Card>
      )}

      {/* Categories or Filtered Stories */}
      {showCategoriesGrid ? (
        <section aria-labelledby="categories-heading" className="space-y-4">
          <h2 id="categories-heading" className="text-[20px] lg:text-[24px] font-semibold font-display text-text">
            Categories
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {categories.map((cat) => (
              <CategoryCard
                key={cat.name}
                category={cat.name}
                count={cat.count}
                onSelect={setSelectedCategory}
              />
            ))}
          </div>
        </section>
      ) : (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {selectedCategory && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary-text hover:underline cursor-pointer min-h-11 pr-2"
                >
                  <ArrowLeft size={16} />
                  <span>Categories</span>
                </button>
              )}
              <h2 className="text-[20px] lg:text-[24px] font-semibold font-display text-text">
                {selectedCategory || (activeChip === 'Saved' ? 'Saved stories' : 'Stories')}
              </h2>
            </div>
            <span className="text-[13px] text-muted tabular-nums">
              {filteredStories.length} {filteredStories.length === 1 ? 'story' : 'stories'}
            </span>
          </div>

          {filteredStories.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredStories.map((story) => (
                <StoryCard
                  key={story.id}
                  story={story}
                  onSelect={handleSelectStory}
                  onToggleStoryBookmark={onToggleStoryBookmark}
                  isBookmarked={storyBookmarks.includes(story.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              mood="sleepy"
              message={
                activeChip === 'Saved'
                  ? 'No saved stories yet. Bookmark any story to find it here.'
                  : 'No stories matched your filter.'
              }
              actionLabel="Show all stories"
              onAction={() => {
                setActiveChip('All');
                setSelectedCategory(null);
                setSearchQuery('');
              }}
            />
          )}
        </section>
      )}

      {/* Bottom Slim Random Story Row */}
      <div className="space-y-3">
        <LanguageSelector onSelectLanguage={handleLanguageSelect} isLoading={isLoadingStory} />
        {storyError && (
          <Card className="border-danger/40 text-danger text-[14px] flex items-center justify-between gap-3">
            <span>Couldn&apos;t load a random story. {storyError}</span>
            <Button variant="ghost" onClick={() => setStoryError(null)}>
              Dismiss
            </Button>
          </Card>
        )}
      </div>

      {/* Single Fullscreen Reader Modal */}
      {showStory && currentStory && (
        <StoryDisplayModal
          story={currentStory}
          onClose={handleCloseModal}
          onNextStory={handleNextStory}
          onToggleBookmark={() => onToggleStoryBookmark(currentStory.id)}
          isBookmarked={storyBookmarks.includes(currentStory.id)}
          lineBookmarks={lineBookmarks[currentStory.id] || []}
          onToggleLineBookmark={onToggleLineBookmark}
          userSettings={userSettings}
          storyTimer={storyTimer}
          isRecordingAudio={isRecording}
          analyser={analyser}
          onStartAudio={handleStartAudio}
          onPauseAudio={handlePauseAudio}
          onResetAudio={handleResetAudio}
          onSaveSession={() => handleSaveSession(currentStory)}
        />
      )}
    </div>
  );
};

StoriesView.propTypes = {
  storyTimer: PropTypes.shape({
    time: PropTypes.number.isRequired,
    isRunning: PropTypes.bool.isRequired,
    isPaused: PropTypes.bool.isRequired,
  }).isRequired,
  stories: PropTypes.array,
  storyBookmarks: PropTypes.array,
  lineBookmarks: PropTypes.object,
  onSelectStory: PropTypes.func,
  onToggleStoryBookmark: PropTypes.func,
  onToggleLineBookmark: PropTypes.func,
  startStoryTimer: PropTypes.func.isRequired,
  pauseStoryTimer: PropTypes.func.isRequired,
  resetStoryTimer: PropTypes.func.isRequired,
  stopStoryTimer: PropTypes.func.isRequired,
};

export default StoriesView;
