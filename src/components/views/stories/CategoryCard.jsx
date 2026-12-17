import React from 'react';
import PropTypes from 'prop-types';
import { Crown, Feather, MessageCircle, Folder } from 'lucide-react';
import harryPotterImg from '../../../assets/hp.jpg';

const getCategoryStyle = (category) => {
  switch (category) {
    case 'Harry Potter':
      return {
        bg: 'bg-[#E8E1FF] dark:bg-[#6246D9]/20',
        accent: 'text-[#6246D9] dark:text-[#A994FF]',
        coverImg: harryPotterImg,
      };
    case 'Hindi Classics':
    case 'Hindi Folktales':
      return {
        bg: 'bg-[#FCEBD5] dark:bg-[#A8520A]/20',
        accent: 'text-[#A8520A] dark:text-[#FDBA74]',
        Icon: Crown,
      };
    case 'Classic Literature':
      return {
        bg: 'bg-[#DDF2E8] dark:bg-[#1D7A55]/20',
        accent: 'text-[#1D7A55] dark:text-[#5FCB9C]',
        Icon: Feather,
      };
    case 'Speech Therapy Standard':
      return {
        bg: 'bg-[#FBE1EE] dark:bg-[#B12F72]/20',
        accent: 'text-[#B12F72] dark:text-[#F48FB1]',
        Icon: MessageCircle,
      };
    default:
      return {
        bg: 'bg-surface-soft',
        accent: 'text-muted',
        Icon: Folder,
      };
  }
};

const CategoryCard = ({ category, count, onSelect }) => {
  const { bg, accent, coverImg, Icon } = getCategoryStyle(category);

  return (
    <button
      type="button"
      onClick={() => onSelect(category)}
      className="group relative aspect-[3/4] w-full rounded-card bg-surface border border-border hover:border-primary/40 hover:shadow-raised transition p-4 sm:p-5 flex flex-col justify-between text-left overflow-hidden cursor-pointer active:scale-[0.99]"
    >
      {/* Top Book Cover Artwork Area */}
      <div className={`w-full flex-1 rounded-tile ${bg} flex items-center justify-center overflow-hidden mb-4`}>
        {coverImg ? (
          <img
            src={coverImg}
            alt={category}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <Icon size={40} strokeWidth={1.6} className={accent} />
        )}
      </div>

      {/* Bottom Label */}
      <div className="space-y-0.5 shrink-0">
        <h3 className="text-[17px] sm:text-[18px] font-semibold font-display text-text leading-snug line-clamp-2">
          {category}
        </h3>
        <p className="text-[13px] font-medium text-muted tabular-nums">
          {count} {count === 1 ? 'story' : 'stories'}
        </p>
      </div>
    </button>
  );
};

CategoryCard.propTypes = {
  category: PropTypes.string.isRequired,
  count: PropTypes.number.isRequired,
  onSelect: PropTypes.func.isRequired,
};

export default CategoryCard;
