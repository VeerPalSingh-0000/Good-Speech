import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export const SmoothWord = ({ wordObj, isActive, isPast, onClick }) => {
  const wordRef = useRef(null);

  useEffect(() => {
    if (isActive && wordRef.current) {
      wordRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [isActive]);

  const displayWord = wordObj.word;

  return (
    <button
      type="button"
      ref={wordRef}
      onClick={() => onClick(wordObj.globalWordIdx)}
      className={`relative inline-block cursor-pointer px-1.5 py-0.5 rounded-lg transition-colors duration-200 text-left ${
        isActive ? 'text-primary-text font-semibold' : isPast ? 'text-text' : 'text-muted'
      }`}
    >
      {isActive && (
        <motion.span
          layoutId="guidedReadingHighlight"
          className="absolute inset-0 bg-primary-soft rounded-lg -z-10"
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        />
      )}
      <span className="relative z-10">{displayWord}</span>
    </button>
  );
};

const SmoothReader = ({ parsedText, readerState }) => {
  const { activeWordIndex, jumpToWord, getWordDuration } = readerState;

  return (
    <div className="w-full reading-prose mx-auto px-4 py-6">
      {parsedText.map((lineObj) => (
        <div key={lineObj.lineIdx} className="flex flex-wrap items-baseline gap-x-1 gap-y-2 mb-6">
          {lineObj.wordObjects.map((w) => {
            const isActive = activeWordIndex === w.globalWordIdx;
            const isPast = activeWordIndex > w.globalWordIdx;
            const duration = isActive ? getWordDuration(w.word) : 0;

            return (
              <SmoothWord
                key={w.globalWordIdx}
                wordObj={w}
                isActive={isActive}
                isPast={isPast}
                duration={duration}
                onClick={jumpToWord}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default SmoothReader;
