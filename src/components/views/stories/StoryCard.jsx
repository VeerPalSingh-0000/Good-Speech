import React from 'react';
import PropTypes from 'prop-types';
import { Bookmark, Clock, BookOpen } from 'lucide-react';

const StoryCard = ({ story, onSelect, onToggleStoryBookmark, isBookmarked }) => {
  const difficultyBadge =
    story.difficulty === 'Easy'
      ? 'bg-success-soft text-success'
      : story.difficulty === 'Medium'
        ? 'bg-primary-soft text-primary-text'
        : 'bg-surface-soft text-text';

  return (
    <div className="relative rounded-card bg-surface border border-border hover:border-primary/40 hover:shadow-raised transition flex flex-col justify-between p-5">
      {/* Main Clickable Area */}
      <button
        type="button"
        onClick={() => onSelect(story)}
        className="text-left flex-1 flex flex-col gap-3 cursor-pointer"
      >
        <div className="flex items-start justify-between gap-2 pr-9">
          <h3 className="text-[18px] font-semibold font-display text-text leading-snug line-clamp-2">
            {story.title}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className={`px-2.5 py-0.5 rounded-full text-[12px] font-semibold ${difficultyBadge}`}>
            {story.difficulty}
          </span>
          {story.category && (
            <span className="px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-surface-soft text-muted">
              {story.category}
            </span>
          )}
        </div>

        <p className="text-[14px] text-muted leading-relaxed line-clamp-3">
          {story.content?.substring(0, 140) || story.excerpt || 'Open to start reading.'}
        </p>

        <div className="mt-auto pt-3 flex items-center gap-4 text-[13px] text-muted">
          {story.wordCount && (
            <span className="inline-flex items-center gap-1">
              <BookOpen size={14} strokeWidth={1.75} />
              {story.wordCount} words
            </span>
          )}
          {story.duration && (
            <span className="inline-flex items-center gap-1">
              <Clock size={14} strokeWidth={1.75} />
              {story.duration}
            </span>
          )}
        </div>
      </button>

      {/* Independent Bookmark Button */}
      <button
        type="button"
        onClick={() => onToggleStoryBookmark(story.id)}
        aria-label={isBookmarked ? `Remove bookmark for ${story.title}` : `Bookmark ${story.title}`}
        aria-pressed={isBookmarked}
        className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition cursor-pointer ${
          isBookmarked
            ? 'bg-primary-soft text-primary-text'
            : 'text-muted hover:bg-surface-soft hover:text-text'
        }`}
      >
        <Bookmark
          size={18}
          strokeWidth={1.75}
          className={isBookmarked ? 'fill-current' : ''}
        />
      </button>
    </div>
  );
};

StoryCard.propTypes = {
  story: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    title: PropTypes.string.isRequired,
    difficulty: PropTypes.oneOf(['Easy', 'Medium', 'Hard']).isRequired,
    excerpt: PropTypes.string,
    content: PropTypes.string,
    category: PropTypes.string,
    author: PropTypes.string,
    wordCount: PropTypes.number,
    duration: PropTypes.string,
  }).isRequired,
  onSelect: PropTypes.func.isRequired,
  onToggleStoryBookmark: PropTypes.func.isRequired,
  isBookmarked: PropTypes.bool.isRequired,
};

export default StoryCard;
