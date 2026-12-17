// src/components/views/MirrorView.jsx

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, VideoOff, Camera, Square, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import BackButton from '../ui/BackButton';
import Card from '../ui/Card';
import Button from '../ui/Button';
import VoiceLine from '../ui/VoiceLine';
import { useAuth } from '../../contexts/AuthContext';
import { uploadToGoogleDrive } from '../../lib/googleDrive';

const getSupportedVideoMimeType = () => {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidateTypes = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4',
  ];
  for (const type of candidateTypes) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
};

export default function MirrorView() {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [hasPermission, setHasPermission] = useState(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [error, setError] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const { getGoogleDriveToken, driveUserEmail } = useAuth();

  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const mediaStreamRef = useRef(null);
  const timerIntervalRef = useRef(null);

  const stopCamera = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  }, []);

  const handleBack = useCallback(() => {
    stopCamera();
    if (window.history.length > 1) navigate(-1);
    else navigate('/');
  }, [stopCamera, navigate]);

  const startCamera = useCallback(async () => {
    try {
      stopCamera();

      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: true,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      }

      mediaStreamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;

      const mimeType = getSupportedVideoMimeType();
      const recorderOptions = mimeType ? { mimeType } : undefined;
      mediaRecorderRef.current = new MediaRecorder(stream, recorderOptions);

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) recordedChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const videoMime = mimeType || 'video/webm';
        const videoBlob = new Blob(recordedChunksRef.current, { type: videoMime });
        recordedChunksRef.current = [];
        stopCamera();

        try {
          const cachedExpiry = localStorage.getItem('driveTokenExpiry');
          const isTokenFresh = cachedExpiry && Date.now() < parseInt(cachedExpiry, 10);
          toast.loading(
            isTokenFresh ? 'Uploading video to Google Drive...' : 'Connecting to Google Drive...',
            { id: 'driveUpload' }
          );

          let token = await getGoogleDriveToken(false);
          toast.loading('Uploading video to Google Drive...', { id: 'driveUpload' });

          const ext = videoMime.includes('mp4') ? 'mp4' : 'webm';
          const fileName = `Mirror_Practice_${new Date().toISOString().slice(0, 10)}_${Date.now()}.${ext}`;
          try {
            await uploadToGoogleDrive(videoBlob, fileName, token);
          } catch {
            localStorage.removeItem('driveToken');
            localStorage.removeItem('driveTokenExpiry');
            token = await getGoogleDriveToken(false);
            await uploadToGoogleDrive(videoBlob, fileName, token);
          }

          toast.success('Practice video saved to Google Drive.', { id: 'driveUpload' });
        } catch (err) {
          if (err.code === 'auth/popup-closed-by-user') {
            toast.error('Drive upload cancelled.', { id: 'driveUpload' });
          } else {
            toast.error(err.message || "Couldn't upload video to Google Drive.", { id: 'driveUpload' });
          }
        }
      };

      setHasPermission(true);
      setIsCameraActive(true);
      setError('');
    } catch {
      setHasPermission(false);
      setIsCameraActive(false);
      setError('Could not access camera or microphone. Please check browser permissions.');
    }
  }, [getGoogleDriveToken, stopCamera]);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [startCamera, stopCamera]);

  useEffect(() => {
    if (isRecording) {
      setRecordSeconds(0);
      timerIntervalRef.current = setInterval(() => {
        setRecordSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      setRecordSeconds(0);
    }
  }, [isRecording]);

  const handleToggleRecording = async () => {
    if (isRecording) {
      if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
    } else {
      const savedEmail = localStorage.getItem('driveUserEmail') || driveUserEmail;
      const cachedExpiry = localStorage.getItem('driveTokenExpiry');
      const isExpired = !cachedExpiry || Date.now() >= parseInt(cachedExpiry, 10);

      if (savedEmail && isExpired) {
        try {
          await getGoogleDriveToken(false);
        } catch {
          // Proceed anyway
        }
      }

      if (!isCameraActive) {
        await startCamera();
      }
      recordedChunksRef.current = [];
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.start();
        setIsRecording(true);
      }
    }
  };

  const formatTimer = (sec) => {
    const mins = Math.floor(sec / 60).toString().padStart(2, '0');
    const secs = (sec % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const tips = [
    { num: '1', title: 'Eyes up', desc: 'Meet your own eyes gently while speaking.' },
    { num: '2', title: 'Soft jaw', desc: 'Notice any lip or neck tension and let it drop.' },
    { num: '3', title: 'Slow pace', desc: 'Take one calm breath before each sentence.' },
  ];

  return (
    <div className="max-w-[1040px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BackButton onClick={handleBack} />
          <div>
            <h1 className="text-[26px] lg:text-[34px] font-bold font-display text-text leading-[1.25]">
              Mirror
            </h1>
            <p className="text-[14px] text-muted">
              Practice eye contact and relaxed expression.
            </p>
          </div>
        </div>

        {isCameraActive && (
          <Button variant="secondary" onClick={stopCamera}>
            <VideoOff size={18} strokeWidth={1.75} />
            <span className="hidden sm:inline">Turn off camera</span>
          </Button>
        )}
      </div>

      {/* 70% / 30% Desktop Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 items-start">
        {/* Camera Frame */}
        <div className="space-y-3">
          <div className="relative bg-[#14101F] rounded-card overflow-hidden border border-border aspect-[3/4] sm:aspect-video flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
                isCameraActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
              style={{ transform: 'scaleX(-1)' }}
            />

            {/* Live Badge */}
            {isCameraActive && (
              <div className="absolute top-4 left-4 z-20 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 text-white text-[13px] font-medium">
                <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                <span>Live</span>
              </div>
            )}

            {/* Requesting Permission */}
            {hasPermission === null && (
              <div className="relative z-10 text-center p-6 space-y-3 text-white">
                <Camera size={32} strokeWidth={1.75} className="mx-auto text-primary-text" />
                <p className="text-[16px] font-semibold">Starting camera...</p>
                <p className="text-[13px] text-white/70">Allow camera and mic access when asked.</p>
              </div>
            )}

            {/* Permission Denied */}
            {hasPermission === false && (
              <div className="relative z-10 text-center p-6 space-y-4 text-white max-w-sm">
                <VideoOff size={32} strokeWidth={1.75} className="mx-auto text-danger" />
                <div>
                  <p className="text-[18px] font-semibold font-display">Camera access needed</p>
                  <p className="text-[14px] text-white/75 mt-1">{error}</p>
                </div>
                <Button onClick={startCamera}>
                  <RotateCcw size={16} />
                  <span>Try again</span>
                </Button>
              </div>
            )}

            {/* Camera Off / Standby */}
            {hasPermission === true && !isCameraActive && (
              <div className="relative z-10 text-center p-6 space-y-4 text-white max-w-sm">
                <VideoOff size={32} strokeWidth={1.75} className="mx-auto text-white/70" />
                <div>
                  <p className="text-[20px] font-semibold font-display">Camera is off</p>
                  <p className="text-[14px] text-white/75 mt-1">
                    Turn on your camera whenever you feel ready to practice.
                  </p>
                </div>
                <Button onClick={startCamera}>
                  <Video size={18} />
                  <span>Turn on camera</span>
                </Button>
              </div>
            )}

            {/* Floating Bottom Center Record Control */}
            {isCameraActive && (
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2">
                {isRecording && (
                  <div className="px-3 py-1 rounded-full bg-black/70 text-white text-[13px] font-medium tabular-nums flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-danger animate-pulse" />
                    <span>{formatTimer(recordSeconds)}</span>
                  </div>
                )}

                <Button
                  variant={isRecording ? 'dangerSolid' : 'record'}
                  onClick={handleToggleRecording}
                  aria-label={isRecording ? 'Stop and save recording to Google Drive' : 'Start practice recording'}
                  className={isRecording ? '!rounded-full !px-6' : ''}
                >
                  {isRecording ? (
                    <>
                      <Square size={16} />
                      <span>Stop &amp; save</span>
                    </>
                  ) : (
                    <span className="w-5 h-5 rounded-full bg-white" />
                  )}
                </Button>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 px-1">
            <p className="text-[13px] text-muted">
              Video uploads to your linked Google Drive when you press Stop.
            </p>
            <VoiceLine state={isRecording ? 'recording' : isCameraActive ? 'ready' : 'idle'} width={100} height={24} />
          </div>
        </div>

        {/* Tips Panel (vertical on desktop, horizontal swipe row on mobile) */}
        <Card className="space-y-4">
          <h2 className="text-[18px] font-semibold font-display text-text">
            While you practice
          </h2>
          <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 hide-scrollbar">
            {tips.map((tip) => (
              <div
                key={tip.num}
                className="shrink-0 w-52 lg:w-full p-3.5 rounded-tile bg-surface-soft space-y-1"
              >
                <p className="text-[15px] font-semibold text-text">
                  {tip.num}. {tip.title}
                </p>
                <p className="text-[13px] text-muted">{tip.desc}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
