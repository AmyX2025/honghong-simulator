import type { ParentRole } from './types';

// TTS interface - replace with Coze TTS SDK when deploying
// This is the abstraction layer that Coze will swap out

export interface TTSOptions {
  text: string;
  role: ParentRole;
  moodScore: number;
}

const TTS_API_URL = import.meta.env.VITE_TTS_API_URL || '';
const TTS_API_KEY = import.meta.env.VITE_TTS_API_KEY || '';

// Use Web Speech API as fallback for MVP
function useBrowserTTS(text: string, role: ParentRole, moodScore: number): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!('speechSynthesis' in window)) {
      resolve();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';

    // Adjust speech based on mood
    if (moodScore < 40) {
      utterance.rate = 1.2;   // Speak faster when angry
      utterance.pitch = 1.1;
      utterance.volume = 1.0;
    } else if (moodScore < 60) {
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 0.9;
    } else {
      utterance.rate = 0.9;   // Speak slower when calmed down
      utterance.pitch = 0.95;
      utterance.volume = 0.8;
    }

    // Try to select a voice matching the role
    const voices = window.speechSynthesis.getVoices();
    const zhVoices = voices.filter(v => v.lang.startsWith('zh'));
    if (zhVoices.length > 0) {
      utterance.voice = zhVoices[0];
    }

    utterance.onend = () => resolve();
    utterance.onerror = () => reject(new Error('TTS failed'));
    window.speechSynthesis.speak(utterance);
  });
}

// Coze TTS placeholder - replace this function body when integrating with Coze
async function useCozeAPI(text: string, role: ParentRole, moodScore: number): Promise<string> {
  // TODO: Replace with Coze TTS SDK call
  // Expected to return an audio URL
  const voiceId = role === 'mom'
    ? 'saturn_zh_female_keainvsheng_tob'
    : 'saturn_zh_male_wennuannansheng_tob';

  const speechRate = moodScore < 40 ? 20 : moodScore < 60 ? 10 : 0;
  const loudnessRate = moodScore < 40 ? 15 : 0;

  const response = await fetch(TTS_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${TTS_API_KEY}`,
    },
    body: JSON.stringify({
      text,
      voice_id: voiceId,
      speech_rate: speechRate,
      loudness_rate: loudnessRate,
    }),
  });

  const data = await response.json();
  return data.audio_url || '';
}

let isMuted = false;

export function setMuted(muted: boolean) {
  isMuted = muted;
  if (muted && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function getMuted(): boolean {
  return isMuted;
}

export async function speak(options: TTSOptions): Promise<void> {
  if (isMuted) return;

  const { text, role, moodScore } = options;

  // If Coze TTS API is configured, use it
  if (TTS_API_URL) {
    try {
      const audioUrl = await useCozeAPI(text, role, moodScore);
      if (audioUrl) {
        const audio = new Audio(audioUrl);
        await audio.play();
        return;
      }
    } catch (error) {
      console.warn('Coze TTS failed, falling back to browser TTS:', error);
    }
  }

  // Fallback to browser TTS
  try {
    await useBrowserTTS(text, role, moodScore);
  } catch (error) {
    console.warn('Browser TTS failed:', error);
  }
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
