// src/utilities/speechTTS.js
// Plays saved static Sarvam AI (bulbul:v3, speaker: "simran") MP3 files first so
// everyone can replay sounds unlimited times with zero API cost, persists dynamic
// Sarvam AI clips in the browser Cache API, and falls back to single-female Web Speech.

import { AUDIO_MANIFEST } from '../data/audioManifest';

const SARVAM_ENDPOINT = 'https://api.sarvam.ai/text-to-speech';
const SARVAM_SPEAKER = 'simran';
const SARVAM_MODEL = 'bulbul:v3';
const CACHE_STORAGE_NAME = 'speechgood-sarvam-tts-v1';

const HINDI_CHAR_SPEECH_MAP = {
  'ऋ': 'ऋ',
  'अः': 'अहः',
};

const FEMALE_HINTS = [
  'swara',
  'google हिन्दी',
  'google hindi',
  'kalpana',
  'lekha',
  'aditi',
  'kajal',
  'neerja',
  'heera',
  'veena',
  'aria',
  'jenny',
  'samantha',
  'zira',
  'google us english',
  'google uk english female',
  'female1',
  'female3',
  'female',
  'woman',
];

const REJECT_HINTS = [
  'fast_test',
  'demonic',
  'robosoft',
  'half-life',
  'whisper',
  'klatt',
  'madhur',
  'hemant',
  'prabhat',
  'rishi',
  'ravi',
  'david',
  'mark',
  'guy',
  'daniel',
  'alex',
  'victor',
  'benjamin',
  'michael',
  'quincy',
  'mike',
  'mario',
  'miguel',
  'iven',
  'reed',
  'robert',
  'shelby',
  'mr_serious',
  'kaukovalta',
  'rob',
];

const NATURAL_HINTS = ['online', 'natural', 'neural', 'google', 'enhanced', 'premium'];

let activeAudio = null;
let activeRequestController = null;
let cachedVoices = [];
const memoryBlobCache = new Map();

export const isSarvamConfigured = () => {
  const key = import.meta.env.VITE_SARVAM_API_KEY;
  return Boolean(key && key.trim().length > 0);
};

const loadVoices = () => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length > 0) cachedVoices = voices;
  return cachedVoices;
};

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

const getBestFemaleVoice = (targetLang = 'hi-IN') => {
  const voices = loadVoices();
  if (!voices.length) return null;

  const shortTarget = targetLang.toLowerCase().split('-')[0];
  let best = null;
  let bestScore = -999;

  for (const voice of voices) {
    const name = (voice.name || '').toLowerCase();
    const lang = (voice.lang || '').toLowerCase();
    if (!lang.startsWith(shortTarget)) continue;
    if (REJECT_HINTS.some((bad) => name.includes(bad))) continue;

    let score = lang === targetLang.toLowerCase() ? 40 : 15;
    const femaleIdx = FEMALE_HINTS.findIndex((h) => name.includes(h));
    if (femaleIdx !== -1) score += 120 - femaleIdx;
    if (NATURAL_HINTS.some((h) => name.includes(h))) score += 80;

    if (score > bestScore) {
      bestScore = score;
      best = voice;
    }
  }

  return best;
};

export const stopSpeaking = () => {
  if (activeRequestController) {
    activeRequestController.abort();
    activeRequestController = null;
  }
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore
    }
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
};

const playAudioUrl = (url, { onStart, onEnd, onError } = {}) => {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore
    }
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }

  const audio = new Audio(url);
  activeAudio = audio;
  audio.onplay = () => onStart?.();
  audio.onended = () => {
    if (activeAudio === audio) activeAudio = null;
    onEnd?.();
  };
  audio.onerror = () => {
    if (activeAudio === audio) activeAudio = null;
    onError?.();
  };
  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(() => onError?.());
  }
};

const base64ToBlob = (base64, mimeType = 'audio/mpeg') => {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
};

const buildPersistentCacheRequest = (cacheKey) =>
  new Request(`https://speechgood.local/tts/${encodeURIComponent(cacheKey)}`);

const readPersistentAudioBlobUrl = async (cacheKey) => {
  if (memoryBlobCache.has(cacheKey)) {
    return memoryBlobCache.get(cacheKey);
  }
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    const cache = await window.caches.open(CACHE_STORAGE_NAME);
    const matched = await cache.match(buildPersistentCacheRequest(cacheKey));
    if (!matched) return null;
    const blob = await matched.blob();
    const blobUrl = URL.createObjectURL(blob);
    memoryBlobCache.set(cacheKey, blobUrl);
    return blobUrl;
  } catch {
    return null;
  }
};

const writePersistentAudioBlob = async (cacheKey, blob) => {
  const blobUrl = URL.createObjectURL(blob);
  memoryBlobCache.set(cacheKey, blobUrl);
  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cache = await window.caches.open(CACHE_STORAGE_NAME);
      await cache.put(
        buildPersistentCacheRequest(cacheKey),
        new Response(blob, { headers: { 'Content-Type': 'audio/mpeg' } })
      );
    } catch {
      // Ignore quota or private-mode cache errors
    }
  }
  return blobUrl;
};

const fetchSarvamAudioUrl = async (text, { lang = 'hi-IN', pace = 0.9, signal } = {}) => {
  const targetLanguageCode = lang.toLowerCase().startsWith('hi') ? 'hi-IN' : 'en-IN';
  const clampedPace = Math.min(1.5, Math.max(0.65, pace));
  const cacheKey = `${SARVAM_MODEL}:${SARVAM_SPEAKER}:${targetLanguageCode}:${clampedPace.toFixed(2)}:${text}`;

  const cachedUrl = await readPersistentAudioBlobUrl(cacheKey);
  if (cachedUrl) return cachedUrl;

  const apiKey = import.meta.env.VITE_SARVAM_API_KEY?.trim();
  if (!apiKey) return null;

  const response = await fetch(SARVAM_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-subscription-key': apiKey,
    },
    body: JSON.stringify({
      text,
      target_language_code: targetLanguageCode,
      model: SARVAM_MODEL,
      speaker: SARVAM_SPEAKER,
      pace: clampedPace,
      speech_sample_rate: 22050,
      output_audio_codec: 'mp3',
    }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Sarvam TTS failed (${response.status})`);
  }

  const data = await response.json();
  const base64Audio = data?.audios?.[0];
  if (!base64Audio) {
    throw new Error('Sarvam TTS returned no audio');
  }

  const blob = base64ToBlob(base64Audio, 'audio/mpeg');
  return writePersistentAudioBlob(cacheKey, blob);
};

const findStaticAudioPath = (text, { lang, audioPath, isSingleHindiChar }) => {
  if (audioPath) return audioPath;
  if (isSingleHindiChar && AUDIO_MANIFEST.varnmala?.[text]) {
    return AUDIO_MANIFEST.varnmala[text];
  }
  const targetLang = lang.toLowerCase().startsWith('hi') ? 'hi-IN' : 'en-IN';
  const trimmed = (text || '').trim();
  if (!trimmed) return null;

  return (
    AUDIO_MANIFEST.text?.[`${targetLang}:${trimmed}`] ||
    AUDIO_MANIFEST.text?.[`${targetLang}:${trimmed.toLowerCase()}`] ||
    null
  );
};

const speakWithSpeechSynthesis = (
  text,
  { lang = 'hi-IN', rate = 0.88, pitch = 1.05, onStart, onEnd, onError } = {}
) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
    onError?.();
    return;
  }

  stopSpeaking();
  const synth = window.speechSynthesis;
  if (synth.paused) synth.resume();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.volume = 1.0;

  const chosenVoice = getBestFemaleVoice(lang);
  if (chosenVoice) {
    utterance.voice = chosenVoice;
    utterance.lang = chosenVoice.lang || lang;
  }

  utterance.pitch = pitch;
  utterance.rate = rate;

  if (onStart) utterance.onstart = onStart;
  if (onEnd) utterance.onend = onEnd;
  if (onError) utterance.onerror = onError;

  setTimeout(() => {
    try {
      synth.speak(utterance);
    } catch {
      onError?.();
    }
  }, 20);
};

/**
 * Speak text using:
 * 1. Saved static Sarvam AI MP3s (zero API cost, unlimited replays)
 * 2. Browser Cache API + Sarvam AI API (bulbul:v3, speaker: simran) for dynamic text
 * 3. Single-female Web Speech fallback
 */
export const speakClearFemale = async (
  text,
  {
    lang = 'hi-IN',
    rate = 0.88,
    pitch = 1.05,
    audioPath = null,
    isSingleHindiChar = false,
    onStart,
    onEnd,
    onError,
  } = {}
) => {
  if (!text && !audioPath) {
    onError?.();
    return;
  }

  stopSpeaking();

  const spokenText = isSingleHindiChar ? HINDI_CHAR_SPEECH_MAP[text] || text : text;
  const staticUrl = findStaticAudioPath(text, { lang, audioPath, isSingleHindiChar });

  // 1. Saved static Sarvam MP3s first (instant, reusable forever, zero API cost)
  if (staticUrl) {
    playAudioUrl(staticUrl, {
      onStart,
      onEnd,
      onError: () =>
        speakWithSpeechSynthesis(spokenText, { lang, rate, pitch, onStart, onEnd, onError }),
    });
    return;
  }

  // 2. Persistent Cache API / Sarvam AI API for dynamic or unmapped phrases
  if (spokenText) {
    const controller = new AbortController();
    activeRequestController = controller;
    onStart?.();

    try {
      const blobUrl = await fetchSarvamAudioUrl(spokenText, {
        lang,
        pace: rate,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      activeRequestController = null;
      if (blobUrl) {
        playAudioUrl(blobUrl, { onStart, onEnd, onError });
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
      console.warn('Sarvam TTS error, using fallback:', err?.message || err);
    } finally {
      if (activeRequestController === controller) {
        activeRequestController = null;
      }
    }
  }

  // 3. Fallback to single-female Web Speech
  speakWithSpeechSynthesis(spokenText, { lang, rate, pitch, onStart, onEnd, onError });
};
