// Web Audio API and HTML5 Audio Management

class AudioManager {
  private audioCtx: AudioContext | null = null;
  private backgroundAudio: HTMLAudioElement | null = null;
  private currentAudioType: string = 'none';

  // Lazy initialize AudioContext on user interaction
  private getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  // Synthesize a beautiful, clean temple bell sound using Web Audio API
  playTempleBell(pitch = 880) {
    try {
      const ctx = this.getAudioContext();
      const now = ctx.currentTime;

      // Create oscillators for fundamental frequency and harmonics (bell sound)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();
      
      const gainNode = ctx.createGain();

      // Fundamental frequency (e.g. A5 = 880Hz)
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(pitch, now);

      // Harmonious overtones (giving the metallic bell character)
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(pitch * 1.5, now); // Fifth (E6)

      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(pitch * 2.0, now); // Octave (A6)

      // Bell decay envelope (exponential decay)
      gainNode.gain.setValueAtTime(0.0, now);
      gainNode.gain.linearRampToValueAtTime(0.25, now + 0.02); // Quick attack
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 2.0); // Smooth ring-out decay

      // Connect nodes
      osc1.connect(gainNode);
      osc2.connect(gainNode);
      osc3.connect(gainNode);
      gainNode.connect(ctx.destination);

      // Start and stop
      osc1.start(now);
      osc2.start(now);
      osc3.start(now);

      osc1.stop(now + 2.0);
      osc2.stop(now + 2.0);
      osc3.stop(now + 2.0);
    } catch (e) {
      console.warn('Web Audio API not supported or blocked:', e);
    }
  }

  // Synthesize a speech synthesizer text voice ("Radha")
  playVoiceFeedback(lang: string = 'hi') {
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel(); // Cancel current speaking
        
        const utterance = new SpeechSynthesisUtterance('राधा');
        utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-US';
        utterance.rate = 1.2;
        utterance.pitch = 1.1;
        utterance.volume = 0.8;
        
        // Find a matching voice if possible
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v => v.lang.startsWith(lang));
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }

        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.warn('Speech synthesis not working:', e);
    }
  }

  // Play and control ambient background soundtracks using the workspace MP3 files
  setBackgroundAudio(type: string, volumePercent: number) {
    if (this.currentAudioType === type) {
      if (this.backgroundAudio) {
        this.backgroundAudio.volume = volumePercent / 100;
      }
      return;
    }

    // Stop current audio if playing
    this.stopBackgroundAudio();
    this.currentAudioType = type;

    if (type === 'none') return;

    // Map audio types to the local MP3 files preserved in the workspace
    let fileSrc = '';
    switch (type) {
      case 'flute':
        fileSrc = '/2478-190c-46d1-9878-59bb8ecd6b67.mp3'; // Sourced from user workspace
        break;
      case 'bells':
        fileSrc = '/finalaud.mp3';
        break;
      case 'yamuna':
        fileSrc = '/finaltheaud.mp3';
        break;
      case 'mantra':
        fileSrc = '/harshnew.mp3';
        break;
      case 'birds':
        fileSrc = '/new.mp3';
        break;
      default:
        return;
    }

    try {
      const audio = new Audio(fileSrc);
      audio.loop = true;
      audio.volume = volumePercent / 100;
      
      // Auto play might fail due to browser policies until user interacts
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('Audio auto-play blocked. Waiting for user interaction.', err);
        });
      }

      this.backgroundAudio = audio;
    } catch (e) {
      console.error('Failed to play background audio:', e);
    }
  }

  stopBackgroundAudio() {
    if (this.backgroundAudio) {
      this.backgroundAudio.pause();
      this.backgroundAudio.currentTime = 0;
      this.backgroundAudio.src = '';
      this.backgroundAudio = null;
    }
    this.currentAudioType = 'none';
  }
}

export const audioManager = new AudioManager();
export default audioManager;
