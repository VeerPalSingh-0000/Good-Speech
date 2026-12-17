import React, { useState } from 'react';
import html2canvas from 'html2canvas';
import { Share2, Download, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from './Button';

const ShareProgress = ({ targetRef, title = 'Progress Report', fileName = 'speechgood-progress' }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const generateImage = async () => {
    if (!targetRef?.current) return null;

    try {
      setIsGenerating(true);

      const isDark = document.documentElement.classList.contains('dark');
      const bgColor = isDark ? '#14101F' : '#F7F5FC';

      const canvas = await html2canvas(targetRef.current, {
        scale: 2,
        backgroundColor: bgColor,
        logging: false,
        useCORS: true,
      });

      return new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0);
      });
    } catch (error) {
      console.error('Error generating image:', error);
      toast.error("Couldn't prepare image. Please try again.");
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async (preGeneratedBlob) => {
    const blob = preGeneratedBlob || (await generateImage());
    if (!blob) return;

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${fileName}.png`;
    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Progress image saved.');
  };

  const handleShare = async () => {
    const blob = await generateImage();
    if (!blob) return;

    const file = new File([blob], `${fileName}.png`, { type: 'image/png' });

    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: 'My SpeechGood Progress',
          text: `My SpeechGood progress: ${title}`,
          files: [file],
        });
        toast.success('Shared successfully.');
      } catch (error) {
        if (error.name !== 'AbortError') {
          toast.error('Could not share. Downloading instead.');
          handleDownload(blob);
        }
      }
    } else {
      handleDownload(blob);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="soft"
        onClick={handleShare}
        disabled={isGenerating}
        aria-label="Share progress image"
      >
        {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Share2 size={18} strokeWidth={1.75} />}
        <span>Share</span>
      </Button>

      {!navigator.share && (
        <Button
          variant="secondary"
          onClick={() => handleDownload()}
          disabled={isGenerating}
          aria-label="Download progress image"
          className="!min-h-11 !px-3.5"
        >
          {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} strokeWidth={1.75} />}
        </Button>
      )}
    </div>
  );
};

export default ShareProgress;
