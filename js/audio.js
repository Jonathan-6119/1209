// Original Procedural Web Audio Synthesizer & Speech Helper
// Zero external audio assets required.

window.GameAudio = (function () {
  let ctx = null;
  let masterGain = null;
  let musicEnabled = true;
  let sfxEnabled = true;
  let currentTheme = null;
  let loopTimer = null;
  let stepIndex = 0;

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.25;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  // Note frequencies (pentatonic & supporting tones)
  const NOTE = {
    D3: 146.83, E3: 164.81, F3s: 185.00, G3: 196.00, A3: 220.00, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, F4s: 369.99, G4: 392.00,
    A4: 440.00, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5s: 739.99, A5: 880.00
  };

  // Original pentatonic compositions
  const THEMES = {
    map: {
      tempoMs: 420,
      melody: [
        'D4', 'E4', 'F4s', 'A4', null, 'B4', 'A4', 'F4s',
        'E4', 'F4s', 'A4', 'D5', null, 'B4', 'A4', null,
        'F4s', 'A4', 'B4', 'D5', 'E5', 'D5', 'B4', 'A4',
        'F4s', 'E4', 'D4', null, 'E4', 'F4s', 'D4', null
      ],
      bass: [
        'D3', null, 'A3', null, 'D3', null, 'A3', null,
        'E3', null, 'B3', null, 'D3', null, 'A3', null,
        'F3s', null, 'D3', null, 'G3', null, 'D3', null,
        'A3', null, 'D3', null, 'A3', null, 'D3', null
      ]
    },
    battle: {
      tempoMs: 260,
      melody: [
        'D4', 'D4', 'F4', 'A4', 'G4', 'F4', 'D4', 'C4',
        'D4', 'F4', 'A4', 'C5', 'D5', null, 'A4', null,
        'C5', 'A4', 'G4', 'F4', 'G4', 'A4', 'F4', 'D4',
        'E4', 'F4', 'G4', 'E4', 'D4', null, 'D4', null
      ],
      bass: [
        'D3', null, 'D3', 'D3', 'A3', null, 'D3', null,
        'D3', null, 'F3s', null, 'A3', null, 'A3', null,
        'G3', null, 'D3', null, 'C4', null, 'A3', null,
        'A3', null, 'A3', null, 'D3', 'D3', 'D3', null
      ],
      drum: [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1]
    }
  };

  function playTone(freq, duration, type, volume, delay = 0) {
    const ac = ensureCtx();
    if (!ac || !freq) return;
    const t = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const filter = ac.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(type === 'triangle' ? 1800 : 1200, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  function playDrum(delay = 0) {
    const ac = ensureCtx();
    if (!ac) return;
    const t = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(t);
    osc.stop(t + 0.16);
  }

  function tickMusic() {
    if (!musicEnabled || !currentTheme || !THEMES[currentTheme]) return;
    if (!ctx || ctx.state !== 'running') return;
    const theme = THEMES[currentTheme];
    const idx = stepIndex % theme.melody.length;
    const mNote = theme.melody[idx];
    const bNote = theme.bass[idx];
    if (mNote) {
      playTone(NOTE[mNote], (theme.tempoMs / 1000) * 1.15, 'triangle', 0.14);
    }
    if (bNote) {
      playTone(NOTE[bNote], (theme.tempoMs / 1000) * 1.4, 'sine', 0.10);
    }
    if (theme.drum && theme.drum[idx % theme.drum.length]) {
      playDrum();
    }
    stepIndex++;
  }

  function setTheme(name) {
    if (currentTheme === name && loopTimer) return;
    currentTheme = name;
    stepIndex = 0;
    if (loopTimer) {
      clearInterval(loopTimer);
      loopTimer = null;
    }
    if (musicEnabled && THEMES[name]) {
      loopTimer = setInterval(tickMusic, THEMES[name].tempoMs);
    }
  }

  function toggleMusic() {
    musicEnabled = !musicEnabled;
    if (musicEnabled) {
      ensureCtx();
      if (currentTheme && THEMES[currentTheme] && !loopTimer) {
        loopTimer = setInterval(tickMusic, THEMES[currentTheme].tempoMs);
      }
    } else if (loopTimer) {
      clearInterval(loopTimer);
      loopTimer = null;
    }
    return musicEnabled;
  }

  function toggleSfx() {
    sfxEnabled = !sfxEnabled;
    return sfxEnabled;
  }

  function playSfx(kind) {
    if (!sfxEnabled) return;
    const ac = ensureCtx();
    if (!ac) return;
    switch (kind) {
      case 'click':
        playTone(620, 0.06, 'triangle', 0.12);
        break;
      case 'coin':
        playTone(880, 0.09, 'sine', 0.16, 0);
        playTone(1174.66, 0.18, 'sine', 0.16, 0.07);
        break;
      case 'wrong':
        playTone(220, 0.14, 'sawtooth', 0.08, 0);
        playTone(185, 0.22, 'sawtooth', 0.08, 0.11);
        break;
      case 'slash':
        playTone(460, 0.07, 'sawtooth', 0.12, 0);
        playTone(210, 0.12, 'triangle', 0.14, 0.04);
        playDrum(0.02);
        break;
      case 'fire':
        playTone(320, 0.14, 'sawtooth', 0.10, 0);
        playTone(480, 0.18, 'triangle', 0.12, 0.06);
        playTone(660, 0.22, 'sine', 0.10, 0.12);
        break;
      case 'horn':
        playTone(293.66, 0.18, 'sawtooth', 0.08, 0);
        playTone(440.00, 0.28, 'triangle', 0.14, 0.14);
        playTone(587.33, 0.42, 'triangle', 0.16, 0.30);
        break;
      case 'victory':
        [587.33, 659.25, 739.99, 880.00, 1174.66].forEach((f, i) => {
          playTone(f, 0.28, 'triangle', 0.16, i * 0.11);
        });
        break;
    }
  }

  function unlock() {
    ensureCtx();
  }

  let cachedJaVoice = null;

  function findJapaneseVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    return voices.find(v => v.lang && v.lang.toLowerCase() === 'ja-jp')
      || voices.find(v => v.lang && v.lang.toLowerCase().startsWith('ja'))
      || null;
  }

  if ('speechSynthesis' in window && typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      cachedJaVoice = findJapaneseVoice();
    });
  }

  function speakJapanese(text) {
    if (!text) return false;
    if (!('speechSynthesis' in window)) {
      playSfx('click');
      return false;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ja-JP';
      if (!cachedJaVoice) cachedJaVoice = findJapaneseVoice();
      if (cachedJaVoice) utter.voice = cachedJaVoice;
      utter.rate = 0.88;
      window.speechSynthesis.speak(utter);
      return true;
    } catch (e) {
      return false;
    }
  }

  function triggerSpeakEl(el) {
    const text = el.getAttribute('data-speak');
    if (!text) return;
    el.classList.add('speaking');
    setTimeout(() => el.classList.remove('speaking'), 700);
    const fn = (window.GameAudio && window.GameAudio.speakJapanese) || speakJapanese;
    fn(text);
  }

  // Capture-phase delegation so speaker icons inside buttons don't trigger parent button actions
  document.addEventListener('click', (e) => {
    const spk = e.target && e.target.closest ? e.target.closest('.spk-btn') : null;
    if (!spk) return;
    e.preventDefault();
    e.stopPropagation();
    triggerSpeakEl(spk);
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const spk = e.target && e.target.closest ? e.target.closest('.spk-btn') : null;
    if (!spk) return;
    e.preventDefault();
    e.stopPropagation();
    triggerSpeakEl(spk);
  }, true);

  window.jpTerm = function (kanji, kana, speakOverride) {
    const speakText = (speakOverride || kana).replace(/"/g, '&quot;');
    return `<span class="jp-term"><ruby>${kanji}<rt>${kana}</rt></ruby><span role="button" tabindex="0" class="spk-btn" data-speak="${speakText}" title="朗讀日語：${speakText}" aria-label="朗讀日語 ${speakText}">🔊</span></span>`;
  };

  window.spkIcon = function (speakText, titlePrefix = '朗讀日語') {
    const safe = String(speakText || '').replace(/"/g, '&quot;');
    return `<span role="button" tabindex="0" class="spk-btn" data-speak="${safe}" title="${titlePrefix}：${safe}" aria-label="${titlePrefix} ${safe}">🔊</span>`;
  };

  window.stripRubyHtml = function (html) {
    return String(html || '')
      .replace(/<rt>.*?<\/rt>/gi, '')
      .replace(/<[^>]+>/g, '')
      .trim();
  };

  return {
    unlock,
    setTheme,
    toggleMusic,
    toggleSfx,
    playSfx,
    speakJapanese,
    isMusicOn: () => musicEnabled,
    isSfxOn: () => sfxEnabled
  };
})();
