    const FOOTSTEP_VOL = 1;                // footsteps only: 0 = silent, 1 = loud, try 0.5 for very subtle

/* =========================================================
   SOUND
   Everything is generated in the browser (Web Audio), so there
   are no audio files to host. Music starts on the first tap
   or keypress, because browsers block sound before that.

   Sound.step()  Sound.slide()  Sound.chime(n, total)  Sound.unlock()
   Sound.locked()  Sound.win()  Sound.sleigh()  Sound.thud()
   Sound.sparkle()  Sound.card()  Sound.tap()  Sound.mood('calm'|'maze')
   ========================================================= */
window.Sound = (() => {
    'use strict';

    // Optional: point this at a real track (hosted, not file://) to use it instead of the built-in melody
    const MUSIC_FILE = '';                   // e.g. 'assets/audio/snow.mp3'

    const KEY    = 'xmasSoundMuted';
    const MASTER = 0.85;
    const LEVELS = { calm: 0.55, maze: 0.34 };    // music volume per mood

    const BPM    = 64;
    const EIGHTH = 60 / BPM / 2;
    const BAR    = EIGHTH * 8;

    /* ---------- the melody: chords, as MIDI note numbers ---------- */
    const CH = {
        Cmaj7: { bass: 48, pad: [60, 64, 67, 71], arp: [72, 76, 79, 83] },
        Am7:   { bass: 45, pad: [57, 60, 64, 67], arp: [72, 76, 79, 81] },
        Fmaj7: { bass: 41, pad: [57, 60, 64, 65], arp: [72, 76, 77, 81] },
        G:     { bass: 43, pad: [55, 59, 62, 64], arp: [74, 76, 79, 83] },
        Em7:   { bass: 40, pad: [52, 55, 59, 62], arp: [71, 74, 76, 79] }
    };
    const PROGRESSION = ['Cmaj7', 'Am7', 'Fmaj7', 'G', 'Cmaj7', 'Em7', 'Fmaj7', 'G'];
    const PENTA = [76, 79, 81, 84, 86];                       // sparse high notes
    const PATTERNS = [
        [0, 1, 2, 3, 2, 1, 2, 1],
        [0, 2, 1, 3, 1, 2, 3, 2],
        [3, 2, 1, 0, 1, 2, 1, 2]
    ];

    let ctx = null, master, musicBus, sfxBus, revM, revS, noiseBuf;
    let muted = false;
    let started = false;
    let level = LEVELS.calm;
    let musicTimer = null, nextBarTime = 0, barIndex = 0, fileEl = null;
    let lastStep = 0, lastSlide = 0;

    try { muted = localStorage.getItem(KEY) === '1'; } catch (e) { /* private mode */ }

    const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
    const rnd  = (a, b) => a + Math.random() * (b - a);
    const ok   = () => ctx && !muted && ctx.state === 'running';

    /* =====================================================
       Audio graph
       ===================================================== */
    function impulse(sec, decay) {
        const len = Math.floor(ctx.sampleRate * sec);
        const buf = ctx.createBuffer(2, len, ctx.sampleRate);
        for (let c = 0; c < 2; c++) {
            const d = buf.getChannelData(c);
            for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
        }
        return buf;
    }

    function setup() {
        if (ctx) return true;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        try { ctx = new AC(); } catch (e) { return false; }

        // iOS: play through the speaker even when the ring switch is on silent
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* fine */ }

        master = ctx.createGain();
        master.gain.value = muted ? 0 : MASTER;
        master.connect(ctx.destination);

        musicBus = ctx.createGain();
        musicBus.gain.value = 0;
        musicBus.connect(master);

        sfxBus = ctx.createGain();
        sfxBus.gain.value = 0.9;
        sfxBus.connect(master);

        const ir = impulse(2.8, 2.4);
        revM = ctx.createConvolver(); revM.buffer = ir; revM.connect(musicBus);
        revS = ctx.createConvolver(); revS.buffer = ir; revS.connect(sfxBus);

        noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const nd = noiseBuf.getChannelData(0);
        for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
        return true;
    }

    // connect a node to a bus, with an optional pan and a reverb send
    function route(node, which, wet, pan) {
        let tail = node;
        if (pan && ctx.createStereoPanner) {
            const p = ctx.createStereoPanner();
            p.pan.value = pan;
            node.connect(p);
            tail = p;
        }
        tail.connect(which === 'music' ? musicBus : sfxBus);
        if (wet > 0) {
            const s = ctx.createGain();
            s.gain.value = wet;
            tail.connect(s);
            s.connect(which === 'music' ? revM : revS);
        }
    }

    /* =====================================================
       Building blocks
       ===================================================== */
    function tone({ freq, freqEnd, t, dur, peak = 0.1, attack = 0.01, type = 'sine', which = 'sfx', wet = 0.3, pan = 0, detune = 0 }) {
        if (freq > 16000) return;
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.setValueAtTime(freq, t);
        if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
        o.detune.value = detune;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(peak, t + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g);
        route(g, which, wet, pan);
        o.start(t);
        o.stop(t + dur + 0.05);
    }

    function noise({ t, dur, type = 'bandpass', freq = 2000, freqEnd, q = 1, peak = 0.1, rate = 1, attack = 0.004, which = 'sfx', wet = 0 }) {
        const s = ctx.createBufferSource();
        s.buffer = noiseBuf;
        s.loop = true;
        s.playbackRate.value = rate;
        const f = ctx.createBiquadFilter();
        f.type = type;
        f.frequency.setValueAtTime(freq, t);
        if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
        f.Q.value = q;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(peak, t + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        s.connect(f);
        f.connect(g);
        route(g, which, wet, 0);
        s.start(t, Math.random() * 0.8);
        s.stop(t + dur + 0.05);
    }

    // soft sustained note (the warm background)
    function pad(freq, t, dur, peak, pan) {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = freq;
        o.detune.value = rnd(-5, 5);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(peak, t + 1.3);
        g.gain.setValueAtTime(peak, t + dur);
        g.gain.linearRampToValueAtTime(0.0001, t + dur + 1.6);
        o.connect(g);
        route(g, 'music', 0.5, pan);
        o.start(t);
        o.stop(t + dur + 1.8);
    }

    // music-box note
    function bell(freq, t, { peak = 0.04, dur = 2, wet = 0.55, pan = 0 } = {}) {
        tone({ freq, t, dur, peak, attack: 0.004, which: 'music', wet, pan });
        tone({ freq: freq * 2.005, t, dur: dur * 0.45, peak: peak * 0.28, attack: 0.004, which: 'music', wet, pan });
    }

    // glockenspiel-style chime for sound effects
    function glock(freq, t, { peak = 0.1, dur = 1.6, wet = 0.5, pan = 0 } = {}) {
        [[1, 1, 1], [2.76, 0.32, 0.55], [5.4, 0.14, 0.3], [8.93, 0.06, 0.18]].forEach(([r, a, d]) =>
            tone({ freq: freq * r, t, dur: dur * d, peak: peak * a, attack: 0.002, which: 'sfx', wet, pan }));
    }

    /* =====================================================
       Music
       ===================================================== */
    function scheduleBar(t, idx) {
        const ch = CH[PROGRESSION[idx % PROGRESSION.length]];

        tone({ freq: mtof(ch.bass), t, dur: BAR * 0.95, peak: 0.075, attack: 0.05, which: 'music', wet: 0.25 });
        ch.pad.forEach((m, i) => pad(mtof(m), t, BAR, 0.02, (i - 1.5) * 0.3));

        const pat = PATTERNS[(Math.random() * PATTERNS.length) | 0];
        for (let s = 0; s < 8; s++) {
            if (Math.random() < 0.78) {
                bell(mtof(ch.arp[pat[s]]), t + s * EIGHTH + Math.random() * 0.012, {
                    peak: 0.038 + (s % 4 === 0 ? 0.012 : 0),
                    pan: rnd(-0.3, 0.3)
                });
            }
        }

        if (Math.random() < 0.6) {
            const s = [0, 2, 4, 6][(Math.random() * 4) | 0];
            bell(mtof(PENTA[(Math.random() * PENTA.length) | 0]), t + s * EIGHTH, { peak: 0.045, dur: 3, wet: 0.7, pan: rnd(-0.4, 0.4) });
        }
    }

    function musicTick() {
        if (!ctx) return;
        while (nextBarTime < ctx.currentTime + 1.2) {
            scheduleBar(nextBarTime, barIndex++);
            nextBarTime += BAR;
        }
    }

    function rampMusic(to, secs) {
        const t = ctx.currentTime;
        musicBus.gain.cancelScheduledValues(t);
        musicBus.gain.setValueAtTime(musicBus.gain.value, t);
        musicBus.gain.linearRampToValueAtTime(to, t + secs);
    }

    function startMusic() {
        rampMusic(level, 4);
        if (MUSIC_FILE) {
            fileEl = new Audio(MUSIC_FILE);
            fileEl.loop = true;
            fileEl.crossOrigin = 'anonymous';
            try { ctx.createMediaElementSource(fileEl).connect(musicBus); } catch (e) { /* fine */ }
            fileEl.play().catch(() => {});
            return;
        }
        nextBarTime = ctx.currentTime + 0.2;
        barIndex = 0;
        musicTimer = setInterval(musicTick, 250);
        musicTick();
    }

    function ensureStarted() {
        if (!setup()) return;
        ctx.resume();
        if (!started) { started = true; startMusic(); }
    }

    /* =====================================================
       Sound effects
       ===================================================== */
            function step() {
        if (!ok()) return;
        const t = ctx.currentTime;
        if (t - lastStep < 0.05) return;
        lastStep = t;

        const v = FOOTSTEP_VOL * rnd(0.85, 1.1);

        // the soft "pff": muffled noise that swells in gently and dies away
        noise({
            t, dur: 0.14, type: 'lowpass',
            freq: rnd(420, 560), freqEnd: 240, q: 0.4,
            peak: 0.1 * v, attack: 0.02,
            rate: rnd(0.8, 1.0)
        });

        // a faint low layer underneath, so it feels padded rather than papery
        noise({
            t: t + 0.01, dur: 0.1, type: 'lowpass',
            freq: 170, q: 0.3,
            peak: 0.07 * v, attack: 0.015,
            rate: 0.6
        });
    }

    function slide() {
        if (!ok()) return;
        const t = ctx.currentTime;
        if (t - lastSlide < 0.3) return;
        lastSlide = t;
        noise({ t, dur: 0.45, freq: 2600, freqEnd: 6200, q: 1.4, peak: 0.07, attack: 0.04, wet: 0.3 });
        [100, 103, 107].forEach((m, i) => tone({ freq: mtof(m), t: t + i * 0.07, dur: 0.6, peak: 0.018, attack: 0.005, wet: 0.5 }));
    }

    function chime(n = 1, total = 3) {
        if (!ok()) return;
        const t = ctx.currentTime;
        const ladder = [76, 79, 81, 84, 86, 88];
        const m = ladder[Math.min(Math.max(n, 1) - 1, ladder.length - 1)];
        glock(mtof(m), t, { peak: 0.12, dur: 1.8 });
        glock(mtof(m + 7), t + 0.09, { peak: 0.05, dur: 1.2 });
    }

    function unlock() {
        if (!ok()) return;
        const t = ctx.currentTime + 0.45;                                    // after the star chime
        noise({ t, dur: 0.03, type: 'highpass', freq: 4000, peak: 0.12 });   // lock click
        noise({ t: t + 0.03, dur: 0.05, freq: 900, q: 2, peak: 0.08 });
        [72, 76, 79, 84, 88].forEach((m, i) => glock(mtof(m), t + 0.15 + i * 0.09, { peak: 0.09, dur: 1.4 }));
    }

    function locked() {
        if (!ok()) return;
        const t = ctx.currentTime;
        tone({ freq: 170, freqEnd: 85, t, dur: 0.18, peak: 0.13, attack: 0.005, wet: 0 });
        noise({ t, dur: 0.1, type: 'lowpass', freq: 420, peak: 0.08 });
    }

    function sparkle() {
        if (!ok()) return;
        const t = ctx.currentTime;
        [84, 88, 91, 96, 100, 103].forEach((m, i) => glock(mtof(m), t + i * 0.05, { peak: 0.05, dur: 1.0, pan: rnd(-0.4, 0.4) }));
    }

    function win() {
        if (!ok()) return;
        const t = ctx.currentTime;
        [72, 76, 79, 84, 88, 91, 96].forEach((m, i) => glock(mtof(m), t + i * 0.11, { peak: 0.1, dur: 1.8 }));
        [60, 64, 67, 72].forEach((m, i) => {                                  // warm chord under it
            const o = ctx.createOscillator();
            o.type = 'sine';
            o.frequency.value = mtof(m);
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.0001, t + 0.7);
            g.gain.linearRampToValueAtTime(0.045, t + 1.2);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
            o.connect(g);
            route(g, 'sfx', 0.5, (i - 1.5) * 0.3);
            o.start(t + 0.7);
            o.stop(t + 3.7);
        });
        sleighBells(t + 0.5, 12);
    }

    function sleighBells(t, count) {
        for (let i = 0; i < count; i++) {
            const t0 = t + i * rnd(0.07, 0.12);
            const f = rnd(2600, 4000);
            const p = 0.035 * (1 - i / (count + 4));
            tone({ freq: f,       t: t0, dur: 0.35, peak: p,       attack: 0.003, wet: 0.4, pan: rnd(-0.5, 0.5) });
            tone({ freq: f * 1.5, t: t0, dur: 0.25, peak: p * 0.6, attack: 0.003, wet: 0.4 });
        }
    }

    function sleigh() {
        if (!ok()) return;
        sleighBells(ctx.currentTime, 22);
    }

    function thud() {
        if (!ok()) return;
        const t = ctx.currentTime;
        tone({ freq: 130, freqEnd: 70, t, dur: 0.22, peak: 0.14, attack: 0.004, wet: 0.1 });
        noise({ t, dur: 0.14, type: 'lowpass', freq: 600, peak: 0.1 });
        sparkle();
    }

    function card() {
        if (!ok()) return;
        const t = ctx.currentTime;
        noise({ t, dur: 0.9, freq: 1200, freqEnd: 5000, q: 1.2, peak: 0.08, attack: 0.12, wet: 0.4 });
        setTimeout(sparkle, 220);
    }

    function tap() {
        if (!ok()) return;
        const t = ctx.currentTime;
        tone({ freq: 1200, freqEnd: 900, t, dur: 0.08, peak: 0.05, attack: 0.003, wet: 0.2 });
    }

    function mood(name) {
        level = LEVELS[name] != null ? LEVELS[name] : LEVELS.calm;
        if (ctx && started && !muted) rampMusic(level, 1.5);
    }

    /* =====================================================
       Mute button + browser rules
       ===================================================== */
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sound-btn';
    btn.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true">' +
        '<path class="spk" d="M4 9v6h4l5 4V5L8 9H4z"/>' +
        '<path class="wave" d="M16 8.5a5 5 0 0 1 0 7"/>' +
        '<path class="wave" d="M18.5 6a8.5 8.5 0 0 1 0 12"/>' +
        '<path class="slash" d="M4 4l16 16"/>' +
        '</svg>';
    document.body.appendChild(btn);

    function updateBtn() {
        btn.classList.toggle('muted', muted);
        btn.setAttribute('aria-pressed', String(muted));
        btn.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off');
        btn.title = muted ? 'Sound off' : 'Sound on';
    }

    function setMuted(m) {
        muted = m;
        try { localStorage.setItem(KEY, m ? '1' : '0'); } catch (e) { /* fine */ }
        updateBtn();

        if (!ctx) { if (!m) ensureStarted(); return; }

        const t = ctx.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(master.gain.value, t);
        master.gain.linearRampToValueAtTime(m ? 0 : MASTER, t + 0.15);

        if (m) {
            setTimeout(() => { if (muted && ctx.state === 'running') ctx.suspend(); }, 300);
        } else {
            ensureStarted();
        }
    }

    btn.addEventListener('click', () => setMuted(!muted));
    updateBtn();

    // start on the first tap or keypress (browsers don't allow sound before that)
    (() => {
        const evs = ['pointerdown', 'keydown', 'touchend'];
        const off = () => evs.forEach(e => document.removeEventListener(e, go, true));
        function go(e) {
            if (muted) return;
            if (e && e.target && e.target.closest && e.target.closest('.sound-btn')) return;
            ensureStarted();
            if (ctx) ctx.resume().then(() => { if (ctx.state === 'running') off(); });
        }
        evs.forEach(e => document.addEventListener(e, go, true));
    })();

    // pause when the tab is hidden
    document.addEventListener('visibilitychange', () => {
        if (!ctx) return;
        if (document.hidden) ctx.suspend();
        else if (!muted) ctx.resume();
    });

    // a soft tick on buttons
    document.addEventListener('click', e => {
        if (e.target.closest && e.target.closest('.btn, .swatch, .hint-btn, .replay-btn, .bubble')) tap();
    }, true);

    return { step, slide, chime, unlock, locked, win, sleigh, thud, sparkle, card, tap, mood, toggle: () => setMuted(!muted) };
})();