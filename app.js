/**
 * Alfie Reads! — Core Application Logic
 * Native Web Speech API (SpeechRecognition + SpeechSynthesis),
 * Web Audio API sound effects, and Canvas confetti celebrations.
 */

(function () {
  "use strict";

  const {
    createSentenceDeck,
    getSpeakableWord,
    normalizeWord,
    wordsMatch,
    CELEBRATION_PHRASES,
    COACHING_PHRASES
  } = window.AlfieData;

  // --- DOM References ---
  const dom = {
    starBadge: document.getElementById("star-badge"),
    starCount: document.getElementById("star-count"),
    tipsBtn: document.getElementById("tips-btn"),
    tipsDialog: document.getElementById("tips-dialog"),
    tipsCloseBtn: document.getElementById("tips-close-btn"),
    tipsOkBtn: document.getElementById("tips-ok-btn"),

    alertBanner: document.getElementById("alert-banner"),
    alertTitle: document.getElementById("alert-title"),
    alertMessage: document.getElementById("alert-message"),
    alertDismiss: document.getElementById("alert-dismiss"),

    sentenceCard: document.getElementById("sentence-card"),
    emojiStage: document.getElementById("emoji-stage"),
    progressDots: document.getElementById("progress-dots"),
    sentenceWords: document.getElementById("sentence-words"),
    statusPanel: document.querySelector(".status-panel"),
    waveBars: document.getElementById("wave-bars"),
    statusText: document.getElementById("status-text"),
    heardPreview: document.getElementById("heard-preview"),

    micBtn: document.getElementById("mic-btn"),
    micBtnIcon: document.getElementById("mic-btn-icon"),
    micBtnLabel: document.getElementById("mic-btn-label"),
    manualStarBtn: document.getElementById("manual-star-btn"),
    helpBtn: document.getElementById("help-btn"),
    helpBtnIcon: document.getElementById("help-btn-icon"),
    helpBtnLabel: document.getElementById("help-btn-label"),
    nextBtn: document.getElementById("next-btn"),

    confettiCanvas: document.getElementById("confetti-canvas")
  };

  // --- Feature Detection ---
  const SpeechRecognitionCtor =
    window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const hasSpeechRecognition = Boolean(SpeechRecognitionCtor);
  const hasSpeechSynthesis =
    "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function";
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --- App State ---
  const deck = createSentenceDeck();
  const STAR_STORAGE_KEY = "alfie_reads_session_stars";

  const state = {
    currentSentence: null,
    words: [],
    wordButtons: [],
    dotEls: [],
    matchedCount: 0,
    isCompleted: false,

    isListening: false,
    userRequestedStop: false,
    recognition: null,
    sessionStartMatched: 0,
    hadUnmatchedSpeech: false,
    coachingTimer: null,
    restartTimer: null,
    coachingIndex: 0,
    celebrationIndex: 0,

    isReadingHelp: false,
    speechToken: 0,

    stars: loadSessionStars()
  };

  function loadSessionStars() {
    try {
      const saved = parseInt(sessionStorage.getItem(STAR_STORAGE_KEY) || "0", 10);
      return Number.isFinite(saved) && saved >= 0 ? saved : 0;
    } catch {
      return 0;
    }
  }

  function saveSessionStars(count) {
    try {
      sessionStorage.setItem(STAR_STORAGE_KEY, String(count));
    } catch {
      // Ignore storage errors in private browsing
    }
  }

  // =========================================================================
  // 1. Web Audio API Sound Effects (zero external files)
  // =========================================================================
  const SoundFX = (() => {
    let ctx = null;

    function getContext() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) {
        ctx = new AudioCtx();
      }
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function playTone(freq, startOffset, duration, type, peakGain) {
      const audioCtx = getContext();
      if (!audioCtx) return;
      const now = audioCtx.currentTime + startOffset;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    return {
      unlock() {
        getContext();
      },
      playTapTick() {
        playTone(520, 0, 0.09, "sine", 0.09);
      },
      playWordPop() {
        playTone(587.33, 0, 0.11, "triangle", 0.14); // D5
        playTone(880, 0.05, 0.14, "sine", 0.12); // A5
      },
      playGentleNudge() {
        playTone(440, 0, 0.18, "sine", 0.08); // A4
        playTone(392, 0.12, 0.22, "sine", 0.07); // G4
      },
      playCelebrationChime() {
        // Cheerful C-major fanfare arpeggio + sparkle chord
        playTone(523.25, 0.0, 0.22, "triangle", 0.18); // C5
        playTone(659.25, 0.1, 0.22, "triangle", 0.18); // E5
        playTone(783.99, 0.2, 0.24, "triangle", 0.18); // G5
        playTone(1046.5, 0.31, 0.55, "triangle", 0.22); // C6
        playTone(1318.5, 0.35, 0.45, "sine", 0.1); // E6 sparkle
      }
    };
  })();

  // =========================================================================
  // 2. Full-Screen Canvas Confetti Celebration
  // =========================================================================
  const Confetti = (() => {
    const canvas = dom.confettiCanvas;
    const ctx = canvas.getContext("2d");
    const COLORS = [
      "#ef4444",
      "#f59e0b",
      "#22c55e",
      "#3b82f6",
      "#8b5cf6",
      "#ec4899",
      "#14b8a6"
    ];

    let particles = [];
    let rafId = null;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener("resize", resize);
    resize();

    function drawStar(x, y, radius, rotation, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const outerAngle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const innerAngle = outerAngle + Math.PI / 5;
        const ox = Math.cos(outerAngle) * radius;
        const oy = Math.sin(outerAngle) * radius;
        const ix = Math.cos(innerAngle) * (radius * 0.46);
        const iy = Math.sin(innerAngle) * (radius * 0.46);
        if (i === 0) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
        ctx.lineTo(ix, iy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function tick() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.992;
        p.rotation += p.vRot;
        p.alpha -= p.fade;

        if (p.alpha <= 0 || p.y > window.innerHeight + 40) {
          particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, p.alpha);
        if (p.shape === "star") {
          drawStar(p.x, p.y, p.size * 0.72, p.rotation, p.color);
        } else if (p.shape === "circle") {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          ctx.restore();
        }
      }

      ctx.globalAlpha = 1;
      if (particles.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    return {
      burst() {
        if (prefersReducedMotion()) return;
        resize();
        const w = window.innerWidth;
        const h = window.innerHeight;
        const shapes = ["rect", "rect", "circle", "star"];

        for (let i = 0; i < 95; i++) {
          const fromLeft = i % 2 === 0;
          const originX = w * (0.2 + Math.random() * 0.6);
          const originY = h * (0.22 + Math.random() * 0.18);
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
          const speed = 5 + Math.random() * 9.5;

          particles.push({
            x: originX + (fromLeft ? -20 : 20),
            y: originY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2.5,
            gravity: 0.24 + Math.random() * 0.12,
            size: 8 + Math.random() * 8,
            color: COLORS[i % COLORS.length],
            shape: shapes[i % shapes.length],
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.24,
            alpha: 1,
            fade: 0.006 + Math.random() * 0.006
          });
        }

        if (!rafId) {
          rafId = requestAnimationFrame(tick);
        }
      },
      clear() {
        particles = [];
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };
  })();

  // =========================================================================
  // 3. SpeechSynthesis Coach (Single Word, Slow Sentence, Encouragement)
  // =========================================================================
  const VoiceCoach = (() => {
    let selectedVoice = null;

    function pickBestVoice() {
      if (!hasSpeechSynthesis) return null;
      const voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return null;

      const enUS = voices.filter((v) => /^en[-_]US/i.test(v.lang));
      const pool = enUS.length ? enUS : voices.filter((v) => /^en/i.test(v.lang));
      if (!pool.length) return voices[0];

      const preferredNames = [
        "Samantha",
        "Ava",
        "Google US English",
        "Allison",
        "Nicky",
        "Aaron",
        "Alex",
        "Karen"
      ];
      for (const name of preferredNames) {
        const match = pool.find((v) => v.name.includes(name));
        if (match) return match;
      }
      return pool.find((v) => v.localService) || pool[0];
    }

    if (hasSpeechSynthesis) {
      selectedVoice = pickBestVoice();
      if ("onvoiceschanged" in window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = () => {
          selectedVoice = pickBestVoice();
        };
      }
    }

    function cancelAll() {
      state.speechToken++;
      clearSpeakingHighlights();
      setHelpButtonActive(false);
      if (hasSpeechSynthesis) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore cancel errors
        }
      }
    }

    function speakUtterance(text, { rate = 0.85, pitch = 1.05 } = {}) {
      return new Promise((resolve) => {
        if (!hasSpeechSynthesis) {
          setTimeout(resolve, 450);
          return;
        }
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          clearTimeout(guardTimer);
          resolve();
        };

        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "en-US";
        utter.rate = rate;
        utter.pitch = pitch;
        if (!selectedVoice) selectedVoice = pickBestVoice();
        if (selectedVoice) utter.voice = selectedVoice;

        utter.onend = done;
        utter.onerror = done;

        // Safety fallback in case mobile browser misses onend
        const estMs = Math.max(1200, text.length * 160);
        const guardTimer = setTimeout(done, estMs);

        try {
          window.speechSynthesis.speak(utter);
        } catch {
          done();
        }
      });
    }

    async function speakWord(index) {
      const btn = state.wordButtons[index];
      const rawWord = state.words[index];
      if (!btn || !rawWord) return;

      // Stop mic listening first so TTS is not picked up by SpeechRecognition
      if (state.isListening) {
        stopListening(true);
      }
      cancelAll();
      SoundFX.playTapTick();

      const token = state.speechToken;
      btn.classList.remove("is-hint");
      btn.classList.add("is-speaking");

      const speakText = getSpeakableWord(rawWord, true);
      await speakUtterance(speakText, { rate: 0.7, pitch: 1.06 });

      if (token === state.speechToken) {
        btn.classList.remove("is-speaking");
      }
    }

    async function readSentenceSlowly() {
      if (state.isReadingHelp) {
        cancelAll();
        if (!state.isCompleted) {
          setStatus(
            hasSpeechRecognition
              ? "Tap any word to hear it, or press Read Out Loud!"
              : "Tap any word to hear it, or press Help Me!",
            "default"
          );
        }
        return;
      }

      if (state.isListening) {
        stopListening(true);
      }
      cancelAll();

      const token = state.speechToken;
      setHelpButtonActive(true);
      setStatus("Listen closely! Watch each word light up.", "default");

      for (let i = 0; i < state.words.length; i++) {
        if (token !== state.speechToken) return;

        clearSpeakingHighlights();
        const btn = state.wordButtons[i];
        if (btn) {
          btn.classList.remove("is-hint");
          btn.classList.add("is-speaking");
        }

        const speakText = getSpeakableWord(state.words[i], false);
        await speakUtterance(speakText, { rate: 0.74, pitch: 1.06 });

        if (token !== state.speechToken) return;
        await new Promise((r) => setTimeout(r, 95));
      }

      if (token === state.speechToken) {
        clearSpeakingHighlights();
        setHelpButtonActive(false);
        if (!state.isCompleted) {
          setStatus("Now you try! Press Read Out Loud!", "default");
        }
      }
    }

    async function speakFeedback(text, opts) {
      cancelAll();
      await speakUtterance(text, opts);
    }

    return {
      cancelAll,
      speakWord,
      readSentenceSlowly,
      speakFeedback
    };
  })();

  // =========================================================================
  // 4. UI Helpers
  // =========================================================================
  function clearSpeakingHighlights() {
    for (const btn of state.wordButtons) {
      btn.classList.remove("is-speaking");
    }
  }

  function clearHintHighlights() {
    for (const btn of state.wordButtons) {
      btn.classList.remove("is-hint");
    }
  }

  function setStatus(message, mode = "default") {
    dom.statusText.textContent = message;
    dom.statusPanel.classList.remove("is-listening", "is-celebrating", "is-coaching");
    if (mode === "listening") dom.statusPanel.classList.add("is-listening");
    if (mode === "celebrating") dom.statusPanel.classList.add("is-celebrating");
    if (mode === "coaching") dom.statusPanel.classList.add("is-coaching");
    dom.waveBars.hidden = mode !== "listening";
  }

  function setHelpButtonActive(active) {
    state.isReadingHelp = active;
    dom.helpBtn.setAttribute("aria-pressed", String(active));
    dom.helpBtn.setAttribute("aria-label", active ? "Stop reading sentence" : "Help Me");
    dom.helpBtn.classList.toggle("is-active", active);
    dom.helpBtnIcon.textContent = active ? "⏹️" : "🔊";
    dom.helpBtnLabel.textContent = active ? "Stop" : "Help Me";
  }

  function showAlert(title, message) {
    dom.alertTitle.textContent = title;
    dom.alertMessage.textContent = message;
    dom.alertBanner.hidden = false;
  }

  function hideAlert() {
    dom.alertBanner.hidden = true;
  }

  function updateStarDisplay(animate) {
    dom.starCount.textContent = String(state.stars);
    dom.starBadge.setAttribute(
      "aria-label",
      `${state.stars} ${state.stars === 1 ? "star" : "stars"} earned this session`
    );
    if (animate) {
      dom.starBadge.classList.remove("is-bouncing");
      void dom.starBadge.offsetWidth; // trigger reflow
      dom.starBadge.classList.add("is-bouncing");
    }
  }

  function updateWordVisuals() {
    for (let i = 0; i < state.wordButtons.length; i++) {
      const btn = state.wordButtons[i];
      const dot = state.dotEls[i];
      const matched = i < state.matchedCount;
      const isNext = state.isListening && i === state.matchedCount;

      btn.classList.toggle("is-matched", matched);
      btn.classList.toggle("is-next", isNext);
      if (matched) {
        btn.classList.remove("is-hint");
      }

      if (dot) {
        dot.classList.toggle("is-done", matched);
        dot.classList.toggle("is-current", isNext);
      }
    }
  }

  function updateHeroButton() {
    dom.micBtn.classList.remove("btn-primary", "btn-listening", "btn-success");
    dom.sentenceCard.classList.remove("is-listening", "is-celebrating");

    if (state.isCompleted) {
      dom.micBtn.hidden = false;
      dom.manualStarBtn.hidden = true;
      dom.micBtn.classList.add("btn-success");
      dom.micBtn.setAttribute("aria-pressed", "false");
      dom.micBtn.setAttribute("aria-label", "Next Sentence");
      dom.micBtnIcon.textContent = "➡️";
      dom.micBtnLabel.textContent = "Next Sentence!";
      dom.sentenceCard.classList.add("is-celebrating");
      return;
    }

    if (!hasSpeechRecognition) {
      dom.micBtn.hidden = true;
      dom.manualStarBtn.hidden = false;
      return;
    }

    dom.micBtn.hidden = false;
    if (state.isListening) {
      dom.micBtn.classList.add("btn-listening");
      dom.micBtn.setAttribute("aria-pressed", "true");
      dom.micBtn.setAttribute("aria-label", "Listening. Tap to Stop");
      dom.micBtnIcon.textContent = "🛑";
      dom.micBtnLabel.textContent = "Listening... Tap to Stop";
      dom.sentenceCard.classList.add("is-listening");
    } else {
      dom.micBtn.classList.add("btn-primary");
      dom.micBtn.setAttribute("aria-pressed", "false");
      dom.micBtn.setAttribute("aria-label", "Read Out Loud");
      dom.micBtnIcon.textContent = "🎤";
      dom.micBtnLabel.textContent = "Read Out Loud";
    }
  }

  // =========================================================================
  // 5. Sentence Rendering & Celebration Flow
  // =========================================================================
  function loadNextSentence() {
    stopListening(true);
    VoiceCoach.cancelAll();
    Confetti.clear();

    const item = deck.next();
    state.currentSentence = item;
    state.words = item.text.trim().split(/\s+/);
    state.matchedCount = 0;
    state.isCompleted = false;
    state.hadUnmatchedSpeech = false;

    dom.emojiStage.textContent = item.emojis || "📖";
    dom.heardPreview.textContent = "";
    dom.heardPreview.hidden = true;

    // Render tappable word tiles
    dom.sentenceWords.innerHTML = "";
    dom.progressDots.innerHTML = "";
    state.wordButtons = [];
    state.dotEls = [];

    state.words.forEach((word, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "word-tile";
      btn.textContent = word;
      btn.setAttribute("aria-label", `Hear the word ${word.replace(/[^a-zA-Z]/g, "")}`);
      btn.addEventListener("click", () => {
        SoundFX.unlock();
        VoiceCoach.speakWord(index);
      });
      dom.sentenceWords.appendChild(btn);
      state.wordButtons.push(btn);

      const dot = document.createElement("span");
      dot.className = "progress-dot";
      dom.progressDots.appendChild(dot);
      state.dotEls.push(dot);
    });

    updateWordVisuals();
    updateHeroButton();

    if (hasSpeechRecognition) {
      setStatus("Tap any word to hear it, or press Read Out Loud!", "default");
    } else {
      setStatus("Tap any word to hear it, or press Help Me!", "default");
    }
  }

  function celebrateSuccess() {
    if (state.isCompleted) return;
    state.isCompleted = true;
    state.matchedCount = state.words.length;

    stopListening(true);
    clearHintHighlights();
    updateWordVisuals();

    state.stars += 1;
    saveSessionStars(state.stars);
    updateStarDisplay(true);
    updateHeroButton();

    const phrase =
      CELEBRATION_PHRASES[state.celebrationIndex % CELEBRATION_PHRASES.length];
    state.celebrationIndex += 1;

    setStatus(`🎉 ${phrase}`, "celebrating");
    SoundFX.playCelebrationChime();
    Confetti.burst();

    // Speak cheerful congratulatory message right after the chime starts
    setTimeout(() => {
      if (state.isCompleted) {
        VoiceCoach.speakFeedback(phrase, { rate: 0.96, pitch: 1.08 });
      }
    }, 320);
  }

  // =========================================================================
  // 6. SpeechRecognition Listening, Real-Time Matching & Gentle Coaching
  // =========================================================================
  function clearTimers() {
    if (state.coachingTimer) {
      clearTimeout(state.coachingTimer);
      state.coachingTimer = null;
    }
    if (state.restartTimer) {
      clearTimeout(state.restartTimer);
      state.restartTimer = null;
    }
  }

  function scheduleCoachingTimer(delayMs) {
    if (state.coachingTimer) {
      clearTimeout(state.coachingTimer);
    }
    if (!state.isListening || state.isCompleted) return;

    state.coachingTimer = setTimeout(() => {
      if (!state.isListening || state.isCompleted) return;
      triggerGentleCoaching();
    }, delayMs);
  }

  function triggerGentleCoaching() {
    stopListening(true);

    const trickyIndex = Math.min(state.matchedCount, state.words.length - 1);
    const trickyBtn = state.wordButtons[trickyIndex];
    if (trickyBtn) {
      trickyBtn.classList.remove("is-hint");
      void trickyBtn.offsetWidth;
      trickyBtn.classList.add("is-hint");
    }

    const phrase = COACHING_PHRASES[state.coachingIndex % COACHING_PHRASES.length];
    state.coachingIndex += 1;

    setStatus(`💛 ${phrase}`, "coaching");
    SoundFX.playGentleNudge();
    VoiceCoach.speakFeedback(phrase, { rate: 0.92, pitch: 1.05 });
  }

  /**
   * Aligns a spoken transcript against remaining target words starting from
   * sessionStartMatched, returning the furthest matched word index achieved.
   */
  function matchTranscriptToTarget(transcript, startIndex) {
    const rawTokens = String(transcript || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    let cursor = startIndex;

    for (let t = 0; t < rawTokens.length && cursor < state.words.length; t++) {
      const target = state.words[cursor];
      const tok = rawTokens[t];
      const nextTok = t + 1 < rawTokens.length ? rawTokens[t + 1] : "";

      // Direct single-token match (with family-name & phonetic leniency)
      if (wordsMatch(target, tok)) {
        cursor++;
        continue;
      }

      // Two-token split match (e.g. ASR hears "al fee" for "Alfie" or "all over" for "Oliver")
      if (nextTok && wordsMatch(target, `${tok} ${nextTok}`)) {
        cursor++;
        t++;
        continue;
      }

      // Graceful skip when mobile ASR swallows the tiny article "a"
      // right before a clearly spoken next word (e.g. "sat on fat cat" -> "sat on a fat cat")
      if (
        normalizeWord(target) === "a" &&
        cursor + 1 < state.words.length &&
        wordsMatch(state.words[cursor + 1], tok)
      ) {
        cursor += 2;
        continue;
      }
    }

    return cursor;
  }

  function handleRecognitionResult(event) {
    if (!state.isListening || state.isCompleted) return;

    // Build full best transcript across results in this recognition session
    const segments = [];
    for (let i = 0; i < event.results.length; i++) {
      const res = event.results[i];
      if (res && res[0] && res[0].transcript) {
        segments.push(res[0].transcript.trim());
      }
    }

    const combinedBest = segments.join(" ").trim();
    if (!combinedBest) return;

    dom.heardPreview.textContent = `Heard: "${combinedBest}"`;
    dom.heardPreview.hidden = false;

    // Evaluate primary combined transcript AND up to 3 alternatives on the latest result
    let bestCursor = matchTranscriptToTarget(combinedBest, state.sessionStartMatched);

    const latestIndex = event.results.length - 1;
    const latestResult = event.results[latestIndex];
    if (latestResult && latestResult.length > 1) {
      const prefix = segments.slice(0, latestIndex).join(" ");
      for (let alt = 1; alt < latestResult.length; alt++) {
        const altText = latestResult[alt] && latestResult[alt].transcript;
        if (!altText) continue;
        const candidate = prefix ? `${prefix} ${altText}` : altText;
        const altCursor = matchTranscriptToTarget(candidate, state.sessionStartMatched);
        if (altCursor > bestCursor) {
          bestCursor = altCursor;
        }
      }
    }

    if (bestCursor > state.matchedCount) {
      state.matchedCount = bestCursor;
      state.hadUnmatchedSpeech = false;
      updateWordVisuals();

      if (state.matchedCount >= state.words.length) {
        celebrateSuccess();
      } else {
        SoundFX.playWordPop();
        setStatus("Great! Keep going!", "listening");
        // Give Alfie comfortable time for the next word
        scheduleCoachingTimer(6500);
      }
    } else {
      // Alfie spoke something that didn't match the next word yet
      if (!state.hadUnmatchedSpeech) {
        state.hadUnmatchedSpeech = true;
        scheduleCoachingTimer(4200);
      }
    }
  }

  function startRecognitionInstance() {
    if (!hasSpeechRecognition || !state.isListening || state.isCompleted) return;

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;

    state.recognition = recognition;
    state.sessionStartMatched = state.matchedCount;

    recognition.onresult = handleRecognitionResult;

    recognition.onerror = (event) => {
      const code = event && event.error;
      if (code === "aborted") return;

      if (code === "no-speech") {
        // Silence — let onend restart or coaching timer handle it gently
        return;
      }

      if (code === "not-allowed" || code === "service-not-allowed") {
        stopListening(true);
        const httpsNote = !window.isSecureContext
          ? " Make sure you open this page using a secure https:// link."
          : "";
        showAlert(
          "Microphone Access Needed",
          `Please allow microphone permission in your browser settings so I can hear Alfie read.${httpsNote} You can also use "I Read It Out Loud!" below.`
        );
        dom.manualStarBtn.hidden = false;
        setStatus("Microphone is turned off. Tap any word or press Help Me!", "default");
        return;
      }

      if (code === "audio-capture") {
        stopListening(true);
        showAlert(
          "No Microphone Found",
          "I couldn't find a microphone on this device. You can still tap any word to hear it!"
        );
        dom.manualStarBtn.hidden = false;
        setStatus("No microphone found — tap any word to practice!", "default");
        return;
      }

      if (code === "network") {
        stopListening(true);
        showAlert(
          "Connection Needed for Voice",
          "Speech recognition needs an internet connection on this browser. Check Wi-Fi and try again!"
        );
        setStatus("Check your connection and try again!", "default");
      }
    };

    recognition.onend = () => {
      // Mobile browsers (especially iOS Safari) often stop recognition after a short pause.
      // Automatically keep listening while the session is active and not yet completed.
      if (state.isListening && !state.userRequestedStop && !state.isCompleted) {
        state.restartTimer = setTimeout(() => {
          if (state.isListening && !state.userRequestedStop && !state.isCompleted) {
            startRecognitionInstance();
          }
        }, 160);
      }
    };

    try {
      recognition.start();
    } catch {
      // Handle rare InvalidStateError if already starting
      stopListening(true);
    }
  }

  function startListening() {
    if (!hasSpeechRecognition) {
      showAlert(
        "Browser Voice Not Supported",
        "Voice listening works best in Chrome on Android or Safari on iPhone/iPad. You can still tap any word or press Help Me!"
      );
      return;
    }

    SoundFX.unlock();
    VoiceCoach.cancelAll();
    clearHintHighlights();
    hideAlert();

    state.isListening = true;
    state.userRequestedStop = false;
    state.hadUnmatchedSpeech = false;

    updateHeroButton();
    updateWordVisuals();
    setStatus("I'm listening, Alfie! Read the words out loud.", "listening");

    startRecognitionInstance();
    // Gentle coaching prompt if stuck after 8 seconds with no progress
    scheduleCoachingTimer(8000);
  }

  function stopListening(silent = false) {
    clearTimers();
    state.userRequestedStop = true;
    state.isListening = false;

    if (state.recognition) {
      const rec = state.recognition;
      state.recognition = null;
      try {
        rec.onend = null;
        rec.onerror = null;
        rec.onresult = null;
        rec.stop();
      } catch {
        // Ignore stop errors
      }
    }

    updateHeroButton();
    updateWordVisuals();

    if (!silent && !state.isCompleted) {
      setStatus("Paused! Tap Read Out Loud whenever you're ready.", "default");
    }
  }

  // =========================================================================
  // 7. Event Wiring & Startup
  // =========================================================================
  dom.micBtn.addEventListener("click", () => {
    SoundFX.unlock();
    if (state.isCompleted) {
      loadNextSentence();
      return;
    }
    if (state.isListening) {
      stopListening(false);
    } else {
      startListening();
    }
  });

  dom.manualStarBtn.addEventListener("click", () => {
    SoundFX.unlock();
    celebrateSuccess();
  });

  dom.helpBtn.addEventListener("click", () => {
    SoundFX.unlock();
    VoiceCoach.readSentenceSlowly();
  });

  dom.nextBtn.addEventListener("click", () => {
    SoundFX.unlock();
    SoundFX.playTapTick();
    loadNextSentence();
  });

  dom.alertDismiss.addEventListener("click", hideAlert);

  // Parent Tips Native <dialog>
  dom.tipsBtn.addEventListener("click", () => {
    if (typeof dom.tipsDialog.showModal === "function") {
      dom.tipsDialog.showModal();
    }
  });

  dom.tipsCloseBtn.addEventListener("click", () => dom.tipsDialog.close());
  dom.tipsOkBtn.addEventListener("click", () => dom.tipsDialog.close());
  dom.tipsDialog.addEventListener("click", (e) => {
    // Light-dismiss when tapping backdrop outside dialog box
    if (e.target === dom.tipsDialog) {
      dom.tipsDialog.close();
    }
  });

  // Stop mic cleanly if tab goes into background on mobile
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state.isListening) {
      stopListening(false);
    }
  });

  // Initial Setup
  updateStarDisplay(false);

  if (!hasSpeechRecognition) {
    showAlert(
      "Voice Listening Unavailable Here",
      "This browser doesn't support voice listening. For the full experience, open Alfie Reads in Chrome on Android or Safari on iPhone/iPad! You can still tap any word or press Help Me."
    );
  } else if (!window.isSecureContext && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
    showAlert(
      "HTTPS Needed on Mobile",
      "Mobile browsers require a secure https:// link to use the microphone. Tapping words and Help Me still work anytime!"
    );
  }

  loadNextSentence();
})();
