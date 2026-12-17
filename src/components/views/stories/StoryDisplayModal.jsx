// src/components/views/stories/StoryDisplayModal.jsx

import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  X,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Mic,
  Square,
  SlidersHorizontal,
  Check,
  FileText,
} from 'lucide-react';
import { Document, Page, pdfjs } from 'react-pdf';
import kru2uni from '@anthro-ai/krutidev-unicode';
import { useSpeechRecognition } from '../../../hooks/useSpeechRecognition';
import { SmoothWord } from '../../ui/SmoothReader';
import Tabs from '../../ui/Tabs';
import Modal from '../../ui/Modal';
import Button from '../../ui/Button';
import VoiceLine from '../../ui/VoiceLine';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const StoryDisplayModal = ({
  story,
  onClose,
  onNextStory,
  onToggleBookmark,
  isBookmarked,
  lineBookmarks,
  onToggleLineBookmark,
  userSettings,
  storyTimer,
  isRecordingAudio,
  analyser,
  onStartAudio,
  onPauseAudio,
  onSaveSession,
}) => {
  const getRecommendedWPM = (day) => {
    if (day >= 1 && day <= 3) return 40;
    if (day >= 4 && day <= 6) return 45;
    if (day >= 7 && day <= 9) return 50;
    if (day >= 10 && day <= 12) return 55;
    if (day >= 13 && day <= 15) return 60;
    if (day >= 16 && day <= 20) return 65 + (day - 16);
    if (day >= 21 && day <= 25) return 75 + (day - 21);
    if (day >= 26 && day <= 30) return 85 + (day - 26) * 3;
    if (day > 30) return 100;
    return 40;
  };

  const currentDay = userSettings?.programProgress?.currentDay || 1;
  const recommendedWPM = getRecommendedWPM(currentDay);

  const [numPages, setNumPages] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pdfLoading, setPdfLoading] = useState(true);
  const [pdfError, setPdfError] = useState(false);
  const [textContent, setTextContent] = useState(story.content || '');
  const [textLoading, setTextLoading] = useState(!!story.dataUrl);
  const [textError, setTextError] = useState(false);
  const containerRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(600);
  const [containerHeight, setContainerHeight] = useState(800);

  // Desktop split toggle & Mobile Text|PDF tabs
  const [showPdfView, setShowPdfView] = useState(Boolean(story.pdfUrl));
  const [mobileTab, setMobileTab] = useState('text'); // 'text' | 'pdf'
  const [speedSheetOpen, setSpeedSheetOpen] = useState(false);

  const currentPageRef = useRef(currentPage);
  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  const [isGuidedReading, setIsGuidedReading] = useState(false);
  const [targetWPM, setTargetWPM] = useState(recommendedWPM);
  const [activeWordIndex, setActiveWordIndex] = useState(-1);
  const [pdfPageText, setPdfPageText] = useState('');
  const [pdfAspectRatio, setPdfAspectRatio] = useState(1.414);
  const [hasResumed, setHasResumed] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const {
    isListening,
    startListening,
    stopListening,
    compareToTarget,
    supported,
    resetTranscript,
  } = useSpeechRecognition('hi-IN');
  const [showPronunciation, setShowPronunciation] = useState(false);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !speedSheetOpen) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
      stopListening();
    };
  }, [onClose, speedSheetOpen]);

  useEffect(() => {
    let intervalId;
    if (isTimerRunning) {
      intervalId = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(intervalId);
  }, [isTimerRunning]);

  const formatTimerTime = (seconds) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  useEffect(() => {
    if (story.dataUrl && !story.content) {
      setTextLoading(true);
      setTextError(false);
      fetch(story.dataUrl)
        .then((res) => {
          if (!res.ok) throw new Error('Failed to fetch story data');
          return res.json();
        })
        .then((data) => {
          if (Array.isArray(data)) {
            const foundStory = data.find((s) => s.id === story.id);
            if (foundStory) setTextContent(foundStory.content || '');
            else throw new Error('Story not found');
          } else {
            setTextContent(data.content || '');
          }
        })
        .catch(() => setTextError(true))
        .finally(() => setTextLoading(false));
    } else {
      setTextContent(story.content || '');
      setTextLoading(false);
    }
  }, [story]);

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setContainerWidth(Math.max(280, containerRef.current.clientWidth - 24));
        setContainerHeight(Math.max(360, containerRef.current.clientHeight - 72));
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    const timeout = setTimeout(updateSize, 250);
    return () => {
      window.removeEventListener('resize', updateSize);
      clearTimeout(timeout);
    };
  }, [showPdfView, mobileTab]);

  const parsedText = useMemo(() => {
    const textToParse = story.pdfUrl ? pdfPageText : textContent;
    if (!textToParse) return [];
    let globalWordIdx = 0;

    let normalizedText = textToParse;
    if (!story.pdfUrl) {
      normalizedText = textToParse
        .replace(/\r/g, '')
        .replace(/-\n/g, '')
        .split(/\n\n+/)
        .map((p) => p.replace(/\n/g, ' ').trim())
        .join('\n\n');
    }

    return normalizedText
      .replace(/([.,!?।|॥]+)/g, ' $1 ')
      .split(/\n\n+/)
      .filter((paragraph) => paragraph.trim() !== '')
      .map((paragraph, lineIdx) => {
        const words = paragraph.split(/\s+/).filter((w) => w.trim() !== '');
        const wordObjects = words.map((word) => ({
          word,
          globalWordIdx: globalWordIdx++,
        }));
        return { line: paragraph, wordObjects, lineIdx };
      });
  }, [textContent, pdfPageText, story.pdfUrl]);

  const totalWords = useMemo(
    () => parsedText.reduce((acc, line) => acc + line.wordObjects.length, 0),
    [parsedText]
  );

  const paragraphRefs = useRef({});

  const getWordDuration = useCallback(
    (wordStr) => {
      const baseDuration = 60000 / (targetWPM || 60);
      if (!wordStr) return baseDuration;
      let pauseDuration = 0;
      if (wordStr.includes(',') || wordStr.includes(';')) pauseDuration = 600;
      if (
        wordStr.includes('.') ||
        wordStr.includes('!') ||
        wordStr.includes('?') ||
        wordStr.includes('।') ||
        wordStr.includes('|') ||
        wordStr.includes('॥')
      ) {
        pauseDuration = 1200;
      }
      const cleanWord = wordStr.replace(/[.,!?।|॥\-\s]/g, '');
      const lengthRatio = Math.max(0.4, 0.6 + cleanWord.length * 0.08);
      return baseDuration * lengthRatio + pauseDuration;
    },
    [targetWPM]
  );

  useEffect(() => {
    if (story.pdfUrl) {
      setPdfPageText('');
      setActiveWordIndex(0);
    }
  }, [currentPage, story.pdfUrl]);

  useEffect(() => {
    let timeoutId;
    const isPdfLoading = story.pdfUrl && !pdfPageText;
    if (isGuidedReading && activeWordIndex < totalWords && totalWords > 0 && !isPdfLoading) {
      let currentWordStr = '';
      for (const line of parsedText) {
        const found = line.wordObjects.find((w) => w.globalWordIdx === activeWordIndex);
        if (found) {
          currentWordStr = found.word;
          break;
        }
      }
      const msForCurrentWord = getWordDuration(currentWordStr);
      timeoutId = setTimeout(() => {
        setActiveWordIndex((prev) => {
          if (prev + 1 >= totalWords) {
            setIsGuidedReading(false);
            return prev + 1;
          }
          return prev + 1;
        });
      }, msForCurrentWord);
    }
    return () => clearTimeout(timeoutId);
  }, [
    isGuidedReading,
    activeWordIndex,
    targetWPM,
    totalWords,
    parsedText,
    getWordDuration,
    story.pdfUrl,
    pdfPageText,
  ]);

  const isInitialMount = useRef(true);
  useEffect(() => {
    if (!isInitialMount.current || !story.id) return;
    isInitialMount.current = false;
    try {
      const stored = localStorage.getItem('good_speech_story_progress');
      if (stored) {
        const progressMap = JSON.parse(stored);
        const savedData = progressMap[story.id];
        if (savedData) {
          if (savedData.page && story.pdfUrl && savedData.page > 1) {
            setCurrentPage(savedData.page);
          }
          if (typeof savedData.activeWordIndex === 'number' && savedData.activeWordIndex > 0) {
            setActiveWordIndex(savedData.activeWordIndex);
          }
        }
      }
    } catch {
      // Ignore storage error
    }
  }, [story.id, story.pdfUrl]);

  useEffect(() => {
    if (!story.id) return;
    if (activeWordIndex <= 0 && currentPage <= 1) return;
    try {
      const stored = localStorage.getItem('good_speech_story_progress') || '{}';
      const progressMap = JSON.parse(stored);
      progressMap[story.id] = {
        page: currentPage,
        activeWordIndex: activeWordIndex > 0 ? activeWordIndex : 0,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem('good_speech_story_progress', JSON.stringify(progressMap));
    } catch {
      // Ignore storage error
    }
  }, [story.id, currentPage, activeWordIndex]);

  useEffect(() => {
    if (!story.id || !story.pdfUrl || currentPage <= 0) return;
    if (typeof onToggleLineBookmark === 'function' && !lineBookmarks.includes(currentPage)) {
      onToggleLineBookmark(story.id, currentPage);
    }
  }, [currentPage, story.id, story.pdfUrl, lineBookmarks, onToggleLineBookmark]);

  useEffect(() => {
    if (activeWordIndex > 0 && parsedText.length > 0 && !hasResumed) {
      setHasResumed(true);
      const targetLine = parsedText.find((l) =>
        l.wordObjects.some((w) => w.globalWordIdx === activeWordIndex)
      );
      if (targetLine && paragraphRefs.current[targetLine.lineIdx]) {
        setTimeout(() => {
          paragraphRefs.current[targetLine.lineIdx]?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        }, 300);
      }
    }
  }, [activeWordIndex, parsedText, hasResumed]);

  const onDocumentLoadSuccess = useCallback(({ numPages: total }) => {
    setNumPages(total);
    setPdfLoading(false);
    setPdfError(false);
  }, []);

  const onDocumentLoadError = useCallback(() => {
    setPdfLoading(false);
    setPdfError(true);
  }, []);

  const onPageLoadSuccess = useCallback(async (page) => {
    try {
      if (page.originalWidth && page.originalHeight) {
        setPdfAspectRatio(page.originalHeight / page.originalWidth);
      }
      const textContentObj = await page.getTextContent();
      if (page.pageNumber !== currentPageRef.current) return;

      let text = '';
      let lastY = null;
      let lastX = null;
      let lastWidth = null;

      for (const item of textContentObj.items) {
        if (lastY !== null && Math.abs(item.transform[5] - lastY) > 5) {
          text += '\n';
        } else if (lastX !== null && lastWidth !== null && item.transform[4] - (lastX + lastWidth) > 2) {
          text += ' ';
        }
        text += item.str;
        lastY = item.transform[5];
        lastX = item.transform[4];
        lastWidth = item.width;
      }

      if (
        text.includes('gS') ||
        text.includes('vjs') ||
        text.includes('ikWVj') ||
        text.includes('ghjks')
      ) {
        try {
          const paddedText = text
            .replace(/]/g, '] ')
            .replace(/A/g, 'A ')
            .replace(/\^/g, '^ ')
            .replace(/\*/g, ' *')
            .replace(/-/g, ' - ')
            .replace(/\s+/g, ' ');
          text = kru2uni(paddedText);
        } catch {
          // Ignore conversion error
        }
      }

      setPdfPageText(text);
    } catch {
      // Ignore PDF extraction error
    }
  }, []);

  const handleToggleGuide = () => {
    if (story.pdfUrl && !pdfPageText.trim()) return;
    if (!isGuidedReading) {
      if (activeWordIndex >= totalWords || activeWordIndex === -1) {
        setActiveWordIndex(0);
      }
      setIsGuidedReading(true);
      setIsTimerRunning(true);
      setShowPronunciation(false);
    } else {
      setIsGuidedReading(false);
      setIsTimerRunning(false);
    }
  };

  const handleToggleMic = () => {
    if (story.pdfUrl) {
      if (isRecordingAudio) {
        onPauseAudio?.();
        setIsTimerRunning(false);
      } else {
        onStartAudio?.();
        setIsTimerRunning(true);
      }
      return;
    }

    if (isListening) {
      stopListening();
      setShowPronunciation(false);
      onPauseAudio?.();
      setIsTimerRunning(false);
    } else {
      resetTranscript();
      startListening();
      setShowPronunciation(true);
      onStartAudio?.();
      setIsTimerRunning(true);
    }
  };

  const displaySeconds = Math.max(
    timerSeconds,
    storyTimer ? Math.floor((storyTimer.time || 0) / 10) : 0
  );

  const isHindiStory =
    story.language?.toLowerCase().includes('hindi') || story.category?.includes('Hindi');

  const ReadingContent = (
    <div className="flex-1 overflow-y-auto px-5 py-6 lg:px-10 lg:py-8">
      <div className="reading-prose mx-auto space-y-6">
        {textLoading && <p className="text-[16px] text-muted text-center py-12">Loading story...</p>}
        {textError && <p className="text-[16px] text-danger text-center py-12">Couldn&apos;t load story.</p>}
        {!textLoading &&
          !textError &&
          parsedText.map((lineObj) => {
            const { line, wordObjects, lineIdx } = lineObj;
            const lineResults = showPronunciation ? compareToTarget(line) : [];
            return (
              <div
                key={lineIdx}
                lang={isHindiStory ? 'hi' : undefined}
                ref={(el) => {
                  if (el) paragraphRefs.current[lineIdx] = el;
                  else delete paragraphRefs.current[lineIdx];
                }}
                className="text-[20px] lg:text-[24px] leading-[1.9] text-text flex flex-wrap gap-x-1 gap-y-1"
              >
                {!showPronunciation
                  ? wordObjects.map((w, i) => {
                      const isActive = activeWordIndex === w.globalWordIdx;
                      const isPast = activeWordIndex > w.globalWordIdx;
                      return (
                        <SmoothWord
                          key={i}
                          wordObj={w}
                          isActive={isActive}
                          isPast={isPast && isGuidedReading}
                          onClick={(idx) => {
                            setActiveWordIndex(idx);
                            if (!isGuidedReading) {
                              setIsGuidedReading(true);
                              setIsTimerRunning(true);
                            }
                          }}
                        />
                      );
                    })
                  : lineResults.map((result, i) => (
                      <span
                        key={i}
                        className={`px-1 rounded transition-colors ${
                          result.isCorrect ? 'bg-success-soft text-success font-medium' : 'text-text'
                        }`}
                      >
                        {result.word}
                      </span>
                    ))}
              </div>
            );
          })}
        {!textLoading && !textError && parsedText.length === 0 && (
          <p className="text-[16px] text-muted text-center py-12">
            {story.pdfUrl ? 'Extracting readable text for this page...' : 'No text available.'}
          </p>
        )}
      </div>
    </div>
  );

  const PdfContent = (
    <div ref={containerRef} className="flex-1 flex flex-col overflow-hidden bg-surface-soft/50">
      <div className="flex-1 overflow-y-auto flex justify-center p-3 lg:p-5">
        {pdfLoading && <p className="text-[15px] text-muted py-12">Loading PDF...</p>}
        {pdfError && (
          <div className="text-center py-12 space-y-3">
            <p className="text-[15px] text-danger">Couldn&apos;t load PDF.</p>
            <Button variant="secondary" onClick={() => window.open(story.pdfUrl, '_blank')}>
              Open PDF in new tab
            </Button>
          </div>
        )}
        <Document
          file={story.pdfUrl}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={onDocumentLoadError}
          loading=""
        >
          <Page
            pageNumber={currentPage}
            width={Math.min(containerWidth, containerHeight / pdfAspectRatio)}
            renderTextLayer={true}
            renderAnnotationLayer={false}
            onLoadSuccess={onPageLoadSuccess}
          />
        </Document>
      </div>

      {/* Simple Page Controls */}
      <div className="h-12 px-4 border-t border-border bg-surface flex items-center justify-center gap-4 shrink-0">
        <button
          type="button"
          aria-label="Previous page"
          disabled={currentPage <= 1}
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          className="w-10 h-10 rounded-control flex items-center justify-center text-text hover:bg-surface-soft disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="text-[14px] font-medium text-text tabular-nums">
          {currentPage} / {numPages || '--'}
        </span>
        <button
          type="button"
          aria-label="Next page"
          disabled={Boolean(numPages && currentPage >= numPages)}
          onClick={() => setCurrentPage((p) => Math.min(numPages || p, p + 1))}
          className="w-10 h-10 rounded-control flex items-center justify-center text-text hover:bg-surface-soft disabled:opacity-40 cursor-pointer"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={story.title}
      className="fixed inset-0 z-[100] bg-bg text-text flex flex-col"
    >
      {/* 56px Top Bar */}
      <header className="h-14 px-3 sm:px-5 bg-surface border-b border-border flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reader"
            className="w-11 h-11 rounded-control flex items-center justify-center text-muted hover:text-text hover:bg-surface-soft transition cursor-pointer shrink-0"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
          <h1 className="text-[17px] sm:text-[18px] font-semibold font-display text-text truncate">
            {story.title}
          </h1>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onToggleBookmark && (
            <button
              type="button"
              onClick={onToggleBookmark}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark story'}
              aria-pressed={isBookmarked}
              className={`w-11 h-11 rounded-control flex items-center justify-center transition cursor-pointer ${
                isBookmarked ? 'bg-primary-soft text-primary-text' : 'text-muted hover:bg-surface-soft'
              }`}
            >
              <Bookmark size={18} className={isBookmarked ? 'fill-current' : ''} />
            </button>
          )}

          {story.pdfUrl && (
            <button
              type="button"
              onClick={() => setShowPdfView((v) => !v)}
              className={`hidden lg:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-control text-[14px] font-semibold transition cursor-pointer ${
                showPdfView ? 'bg-primary-soft text-primary-text' : 'bg-surface-soft text-muted hover:text-text'
              }`}
            >
              <FileText size={16} />
              <span>PDF</span>
            </button>
          )}

          {onNextStory && (
            <Button variant="soft" onClick={onNextStory} className="!min-h-10 !px-3.5 text-[14px]">
              Next
            </Button>
          )}
        </div>
      </header>

      {/* Mobile Text | PDF Tabs (no cramped split screen) */}
      {story.pdfUrl && (
        <div className="lg:hidden px-4 py-2 bg-surface border-b border-border flex justify-center shrink-0">
          <Tabs
            value={mobileTab}
            onChange={setMobileTab}
            ariaLabel="Reader view"
            items={[
              { value: 'text', label: 'Text' },
              { value: 'pdf', label: 'PDF' },
            ]}
          />
        </div>
      )}

      {/* Main Content Body */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {story.pdfUrl ? (
          <>
            {/* Mobile single tab view */}
            <div className="lg:hidden flex-1 flex flex-col min-h-0">
              {mobileTab === 'pdf' ? PdfContent : ReadingContent}
            </div>

            {/* Desktop split or full text */}
            {showPdfView && (
              <div className="hidden lg:flex lg:w-1/2 border-r border-border min-h-0">
                {PdfContent}
              </div>
            )}
            <div className={`hidden lg:flex flex-col min-h-0 ${showPdfView ? 'lg:w-1/2' : 'lg:w-full'}`}>
              {ReadingContent}
            </div>
          </>
        ) : (
          ReadingContent
        )}
      </div>

      {/* ONE 72px Bottom Control Bar */}
      <footer className="h-[72px] px-4 lg:px-6 bg-surface border-t border-border flex items-center justify-between gap-3 shrink-0">
        {/* Left: Timer + VoiceLine */}
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-[18px] font-medium tabular-nums text-text">
            {formatTimerTime(displaySeconds)}
          </span>
          <div className="hidden sm:block">
            <VoiceLine
              state={isListening || isRecordingAudio ? 'recording' : isGuidedReading ? 'ready' : 'idle'}
              analyser={analyser}
              level={0.5}
              width={110}
              height={28}
            />
          </div>
        </div>

        {/* Center: Play/Pause Guide + Desktop WPM Slider */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleToggleGuide}
            disabled={story.pdfUrl && !pdfPageText.trim()}
            aria-label={isGuidedReading ? 'Pause guided reading' : 'Start guided reading'}
            className="w-12 h-12 rounded-full bg-primary text-white hover:bg-primary-hover disabled:opacity-40 flex items-center justify-center transition cursor-pointer"
          >
            {isGuidedReading ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
          </button>

          <div className="hidden lg:flex items-center gap-2.5">
            <span className="text-[14px] font-semibold text-text tabular-nums w-16">
              {targetWPM} WPM
            </span>
            <input
              type="range"
              aria-label="Reading speed in words per minute"
              min="20"
              max="150"
              step="1"
              value={targetWPM}
              onChange={(e) => setTargetWPM(parseInt(e.target.value, 10) || recommendedWPM)}
              className="w-32 cursor-pointer"
            />
          </div>
        </div>

        {/* Right: Mic, Save (when time > 0), and Mobile Speed Sheet */}
        <div className="flex items-center gap-2">
          {(supported || story.pdfUrl) && (
            <button
              type="button"
              onClick={handleToggleMic}
              aria-label={isListening || isRecordingAudio ? 'Stop microphone' : 'Practice reading aloud'}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition cursor-pointer ${
                isListening || isRecordingAudio
                  ? 'bg-danger text-white'
                  : 'bg-primary-soft text-primary-text hover:opacity-90'
              }`}
            >
              {isListening || isRecordingAudio ? <Square size={16} /> : <Mic size={18} />}
            </button>
          )}

          {storyTimer?.time > 0 && onSaveSession && (
            <Button
              variant="soft"
              onClick={onSaveSession}
              aria-label="Save reading session"
              className="!min-h-11 !px-3.5 text-[14px]"
            >
              <Check size={16} />
              <span className="hidden sm:inline">Save session</span>
            </Button>
          )}

          <button
            type="button"
            onClick={() => setSpeedSheetOpen(true)}
            aria-label="Reading speed settings"
            className="lg:hidden w-11 h-11 rounded-control bg-surface-soft text-text flex items-center justify-center cursor-pointer"
          >
            <SlidersHorizontal size={18} strokeWidth={1.75} />
          </button>
        </div>
      </footer>

      {/* Mobile Speed Settings Bottom Sheet */}
      <Modal
        open={speedSheetOpen}
        onClose={() => setSpeedSheetOpen(false)}
        title="Reading speed"
      >
        <div className="space-y-5 py-2">
          <div className="flex items-baseline justify-between">
            <span className="text-[15px] text-muted">Target pace</span>
            <span className="text-[28px] font-bold font-display text-primary-text tabular-nums">
              {targetWPM} WPM
            </span>
          </div>
          <input
            type="range"
            aria-label="Reading speed in words per minute"
            min="20"
            max="150"
            step="5"
            value={targetWPM}
            onChange={(e) => setTargetWPM(parseInt(e.target.value, 10) || recommendedWPM)}
            className="w-full cursor-pointer"
          />
          <div className="flex justify-between text-[13px] text-muted">
            <span>20 WPM</span>
            <span>85 WPM</span>
            <span>150 WPM</span>
          </div>
          <Button onClick={() => setSpeedSheetOpen(false)} className="w-full">
            Done
          </Button>
        </div>
      </Modal>
    </div>
  );
};

StoryDisplayModal.propTypes = {
  story: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    title: PropTypes.string.isRequired,
    content: PropTypes.string,
    dataUrl: PropTypes.string,
    pdfUrl: PropTypes.string,
    author: PropTypes.string,
    difficulty: PropTypes.string,
    duration: PropTypes.string,
    wordCount: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    category: PropTypes.string,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
  onNextStory: PropTypes.func,
  onToggleBookmark: PropTypes.func,
  isBookmarked: PropTypes.bool,
  lineBookmarks: PropTypes.arrayOf(
    PropTypes.oneOfType([PropTypes.number, PropTypes.string])
  ).isRequired,
  onToggleLineBookmark: PropTypes.func.isRequired,
};

export default StoryDisplayModal;
