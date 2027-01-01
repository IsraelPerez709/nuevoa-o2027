/* =========================================================
   MOTOR DE AUDIO AMBIENTAL · PARA CLARIBEL
   Usa tu MP3 si lo configuraste en config.js; de lo contrario,
   genera una melodía ambiental suave con Web Audio API.
   ========================================================= */

(function () {
  class RomanticAudio {
    constructor(audioFile) {
      this.audioFile = (audioFile || "").trim();
      this.audioEl = document.getElementById("bgAudio");
      this.ctx = null;
      this.masterGain = null;
      this.isPlaying = false;
      this.synthTimer = null;
      this.usingMp3 = false;
      this.step = 0;
    }

    initSynth() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
    }

    playPianoNote(freq, startOffset, duration, volume) {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime + startOffset;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc1.type = "triangle";
      osc2.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1600, now);
      filter.frequency.exponentialRampToValueAtTime(520, now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.05);
      osc2.stop(now + duration + 0.05);
    }

    playPadChord(freqs, duration) {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      freqs.forEach((f) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(620, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.055, now + 1.1);
        gain.gain.linearRampToValueAtTime(0.032, now + duration - 1.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + duration + 0.1);
      });
    }

    scheduleLoop() {
      const chords = [
        // Cmaj9 -> G/B -> Am9 -> Fmaj7
        { pad: [130.81, 196.0, 246.94, 293.66], arp: [523.25, 659.25, 783.99, 987.77, 783.99, 659.25] },
        { pad: [123.47, 196.0, 246.94, 293.66], arp: [493.88, 587.33, 783.99, 987.77, 783.99, 587.33] },
        { pad: [110.0, 164.81, 220.0, 246.94], arp: [440.0, 523.25, 659.25, 880.0, 659.25, 523.25] },
        { pad: [174.61, 220.0, 261.63, 329.63], arp: [349.23, 523.25, 659.25, 783.99, 659.25, 523.25] }
      ];

      const playBar = () => {
        if (!this.isPlaying || this.usingMp3) return;
        const bar = chords[this.step % chords.length];
        this.playPadChord(bar.pad, 4.4);
        bar.arp.forEach((note, idx) => {
          this.playPianoNote(note, idx * 0.65, 2.2, 0.085);
        });
        this.step += 1;
      };

      playBar();
      this.synthTimer = setInterval(playBar, 4000);
    }

    async play() {
      if (this.isPlaying) return true;

      if (this.audioFile && this.audioEl) {
        try {
          if (!this.audioEl.src || !this.audioEl.src.includes(this.audioFile)) {
            this.audioEl.src = this.audioFile;
          }
          this.audioEl.volume = 0.7;
          await this.audioEl.play();
          this.usingMp3 = true;
          this.isPlaying = true;
          return true;
        } catch (err) {
          this.usingMp3 = false;
        }
      }

      try {
        this.initSynth();
        if (!this.ctx) return false;
        if (this.ctx.state === "suspended") {
          await this.ctx.resume();
        }
        this.isPlaying = true;
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.setTargetAtTime(0.6, this.ctx.currentTime, 0.45);
        if (!this.synthTimer) {
          this.scheduleLoop();
        }
        return true;
      } catch (err) {
        return false;
      }
    }

    pause() {
      this.isPlaying = false;
      if (this.usingMp3 && this.audioEl) {
        this.audioEl.pause();
      }
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
      }
      if (this.synthTimer) {
        clearInterval(this.synthTimer);
        this.synthTimer = null;
      }
    }

    async toggle() {
      if (this.isPlaying) {
        this.pause();
        return false;
      }
      return this.play();
    }
  }

  window.RomanticAudio = RomanticAudio;
})();
