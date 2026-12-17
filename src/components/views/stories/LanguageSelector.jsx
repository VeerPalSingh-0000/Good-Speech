import React, { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import Card from '../../ui/Card';
import Button from '../../ui/Button';

const LanguageSelector = ({ onSelectLanguage, isLoading = false }) => {
  const [selectedLang, setSelectedLang] = useState('');

  const handleSelect = async (langCode) => {
    if (isLoading) return;
    setSelectedLang(langCode);
    await onSelectLanguage(langCode);
  };

  return (
    <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-tile bg-[#FCEBD5] text-[#A8520A] dark:bg-[#A8520A]/20 dark:text-[#FDBA74] flex items-center justify-center shrink-0">
          <Sparkles size={18} strokeWidth={1.75} />
        </div>
        <div>
          <h2 className="text-[18px] font-semibold font-display text-text">Surprise me</h2>
          <p className="text-[13px] text-muted">Open a random 15-minute story to read calmly</p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <Button
          variant="secondary"
          onClick={() => handleSelect('en')}
          disabled={isLoading}
        >
          {isLoading && selectedLang === 'en' && <Loader2 size={16} className="animate-spin" />}
          <span>English</span>
        </Button>
        <Button
          variant="soft"
          lang="hi"
          onClick={() => handleSelect('hi')}
          disabled={isLoading}
        >
          {isLoading && selectedLang === 'hi' && <Loader2 size={16} className="animate-spin" />}
          <span>हिंदी</span>
        </Button>
      </div>
    </Card>
  );
};

export default LanguageSelector;
