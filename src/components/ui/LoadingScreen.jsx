import React from 'react';
import { MessageCircle } from 'lucide-react';
import VoiceLine from './VoiceLine';

const LoadingScreen = () => {
  return (
    <div className="fixed inset-0 bg-bg text-text flex flex-col items-center justify-center gap-4 z-[100]">
      <div className="w-12 h-12 rounded-tile bg-primary text-white flex items-center justify-center">
        <MessageCircle size={24} strokeWidth={2} />
      </div>
      <span className="text-[28px] font-bold font-display text-text leading-none">
        SpeechGood
      </span>
      <VoiceLine state="ready" width={120} height={28} />
    </div>
  );
};

export default LoadingScreen;
