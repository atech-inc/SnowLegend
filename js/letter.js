/* =========================================================
   LETTER: shown after the quest and card screens.
   Step 0: Santa's sleigh flies over and drops a present.
   Step 1: the sender's chibi pops up where it landed (tap it).
   Step 2: the letter types itself out, then a scratch-off line appears.

   Reads:
     recipient.message = {
         teaser, title, body, closing, from, ps,
         scratch      // hidden last line, revealed by rubbing off the snow
     }
     recipient.character.letterPoses = [img, img, img, img]
     recipient.character.sender      = optional per-person image of you
     SENDER.image                    = your chibi holding a present
   ========================================================= */
const Letter = (() => {
    'use strict';

    const $ = id => document.getElementById(id);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const POSE_SLOTS = 4;

    // typewriter
    const TYPE_MS = 22;          // time per letter
    const GAP_MS = 520;          // pause between paragraphs
    const START_DELAY = 1100;    // wait for the letter to rise into place

    // scratch-off
    const BRUSH = 34;            // size of your finger, in px
    const CLEAR_AT = 0.55;       // how much to rub off before it clears itself

    const GIFT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="1"/><rect x="3" y="7" width="18" height="3" rx="1"/><path d="M12 7v13M12 7C9 3 6 5 8.5 7M12 7c3-4 6-2 3.5 0"/></svg>';

    function paragraphs(body, name) {
        let list = Array.isArray(body) ? body : String(body || '').split(/\n\s*\n/);
        list = list
            .map(p => String(p).replace(/[ \t]*\n[ \t]*/g, '\n').trim())
            .filter(Boolean);
        if (!list.length) {
            list = [`Merry Christmas, ${name}! You found your way through the maze, and I'm so glad you're in my life.`];
        }
        return list;
    }

    /* ---------- step 1: the sender ---------- */
    function fillSender(recipient) {
        const art = $('senderArt');
        art.innerHTML = '';
        art.classList.remove('placeholder');

        const src =
            (recipient.character && recipient.character.sender) ||
            (typeof SENDER !== 'undefined' && SENDER.image) ||
            '';

        if (src) {
            const img = document.createElement('img');
            img.src = src;
            img.alt = '';
            art.appendChild(img);
        } else {
            art.classList.add('placeholder');
            art.innerHTML = GIFT_ICON + '<span>your chibi<br>holding a present</span>';
        }
    }

       function burst() {
        if (window.Sound) Sound.sparkle();
        const box = $('burst');
        box.innerHTML = '';
        if (reduceMotion) return;
        const n = 14;
        for (let i = 0; i < n; i++) {
            const s = document.createElement('i');
            s.className = 'spark';
            const a = (Math.PI * 2 * i) / n + Math.random() * 0.4;
            const r = 90 + Math.random() * 90;
            s.style.setProperty('--dx', Math.cos(a) * r + 'px');
            s.style.setProperty('--dy', Math.sin(a) * r + 'px');
            s.style.setProperty('--s',  (5 + Math.random() * 6) + 'px');
            box.appendChild(s);
        }
        setTimeout(() => { box.innerHTML = ''; }, 1200);
    }

    /* ---------- step 0: the sleigh drops a present ---------- */
    // flies the sleigh across the sky, drops a gift on `target`, then calls done()
    function sleighDrop(target, done) {
        const layer = $('dropLayer');
        layer.innerHTML = '';
               layer.hidden = false;
        if (window.Sound) Sound.sleigh();
        const vw = window.innerWidth;
        const tr = target.getBoundingClientRect();
        const tx = tr.left + tr.width / 2;           // where the present lands
        const ty = tr.bottom - 26;
        const FLY_MS = 3300, FALL_MS = 950;

        const wrap = document.createElement('div');
        wrap.className = 'drop-sleigh';
        const src = (document.querySelector('.sleigh') || {}).src;      // same artwork as the sky scene
        let sleighImg = null;
        if (src) {
            sleighImg = document.createElement('img');
            sleighImg.src = src;
            sleighImg.alt = '';
            wrap.appendChild(sleighImg);
        }
        layer.appendChild(wrap);

        const gift = document.createElement('div');
        gift.className = 'drop-gift';
        gift.innerHTML = GIFT_ICON;
        gift.style.opacity = '0';
        layer.appendChild(gift);

        const stage = $('letterStage');
        let revealed = false, flown = false, finished = false;
        let dropTimer = null, flyAnim = null, fallAnim = null;

        const cleanup = () => {
            if (!(revealed && flown)) return;
            layer.hidden = true;
            layer.innerHTML = '';
        };
        const reveal = () => {
            if (revealed) return;
            revealed = true;
            stage.onclick = null;
            done();
            cleanup();
        };
        const skip = () => {
            if (finished) return;
            finished = true;
            clearTimeout(dropTimer);
            if (flyAnim)  flyAnim.cancel();
            if (fallAnim) fallAnim.cancel();
            flown = true;
            reveal();
        };
        stage.onclick = skip;                          // tap anywhere to skip

        const ready = (!sleighImg || sleighImg.complete)
            ? Promise.resolve()
            : new Promise(r => { sleighImg.onload = r; sleighImg.onerror = r; });

        ready.then(() => {
            if (finished) return;
            const box = wrap.getBoundingClientRect();
            const w = box.width || 140;
            const h = box.height || 90;

                      flyAnim = wrap.animate(
                [{ transform: `translateX(${-w}px)` }, { transform: `translateX(${vw}px)` }],
                { duration: FLY_MS, easing: 'linear', fill: 'forwards' }
            );
            flyAnim.onfinish = () => { flown = true; cleanup(); };      // unchanged

            // drop the gift when the sleigh passes over the landing spot
            const tDrop = FLY_MS * ((tx + w / 2) / (vw + w));
            dropTimer = setTimeout(() => {
                const x0 = tx - 23, y0 = box.top + h * 0.7;
                const yEnd = ty - 46;
                gift.style.opacity = '1';
                fallAnim = gift.animate([
                    { transform: `translate(${x0}px, ${y0}px) rotate(-12deg)` },
                    { transform: `translate(${x0 + 14}px, ${(y0 + yEnd) / 2}px) rotate(14deg)`, offset: 0.55 },
                    { transform: `translate(${tx - 23}px, ${yEnd}px) rotate(0deg)` }
                ], { duration: FALL_MS, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'forwards' });
                fallAnim.onfinish = () => {
                    if (window.Sound) Sound.thud();                      // the new line
                    gift.animate(
                        [{ opacity: 1, scale: 1 }, { opacity: 0, scale: 1.9 }],
                        { duration: 300, fill: 'forwards' }
                    );
                    reveal();
                };
            }, tDrop);
        });
    }

    /* =====================================================
       Step 2a: the typewriter
       ===================================================== */
    let twTimer = null;
    let typing = null;                 // { cleanup } while a letter is being typed

    // fills an element with an invisible copy of the full text, so the card is final-sized from the start
    function prepTw(el, text) {
        el.hidden = false;
        el.textContent = '';
        const typed = document.createElement('span');
        typed.className = 'tw-typed';
        const caret = document.createElement('span');
        caret.className = 'tw-caret';
        caret.setAttribute('aria-hidden', 'true');
        const rest = document.createElement('span');
        rest.className = 'tw-rest';
        rest.textContent = text;                      // textContent: safe, no HTML
        el.append(typed, caret, rest);
        el._tw = { text, typed, caret, rest };
    }

    function fillLetter(recipient) {
        const m = recipient.message || {};
        const items = [];

        const title = $('letterTitle');
        prepTw(title, m.title || `Dear ${recipient.displayName},`);
        items.push(title);

        const body = $('letterBody');
        body.innerHTML = '';
        paragraphs(m.body, recipient.displayName).forEach(text => {
            const p = document.createElement('p');
            p.className = 'tw';
            prepTw(p, text);
            body.appendChild(p);
            items.push(p);
        });

        const closing = $('letterClosing');
        prepTw(closing, m.closing || 'With love,');
        items.push(closing);

        [['letterFrom', m.from], ['letterPs', m.ps]].forEach(([id, text]) => {
            const el = $(id);
            if (text) { prepTw(el, text); items.push(el); }
            else { el.textContent = ''; el.hidden = true; }
        });

        return items;
    }

    function stopTyping() {
        clearTimeout(twTimer);
        if (typing) { typing.cleanup(); typing = null; }
    }

    function startTyping(items, done) {
        const stage = $('letterStage');
        const card  = $('letter');
        const hint  = $('skipHint');
        let idx = 0, pos = 0, finished = false;

        const put = (it, n) => {
            const t = it._tw;
            t.typed.textContent = t.text.slice(0, n);
            t.rest.textContent = t.text.slice(n);
        };
        const keepInView = el => {
            const r = el.getBoundingClientRect();
            const limit = window.innerHeight - 100;
            if (r.bottom > limit) stage.scrollTop += r.bottom - limit;
        };

        function onKey(e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); end(); }
        }
        function cleanup() {
            card.removeEventListener('click', end);
            card.removeEventListener('keydown', onKey);
        }
        function end() {
            if (finished) return;
            finished = true;
            clearTimeout(twTimer);
            items.forEach(it => { put(it, it._tw.text.length); it._tw.caret.classList.remove('on'); });
            hint.hidden = true;
            cleanup();
            typing = null;
            done();
        }

        function next() {
            if (idx >= items.length) return end();
            items[idx]._tw.caret.classList.add('on');
            pos = 0;
            tick();
        }
        function tick() {
            const it = items[idx], t = it._tw;
            pos++;
            put(it, pos);
            keepInView(t.caret);
            const ch = t.text[pos - 1];
            if (pos >= t.text.length) {
                t.caret.classList.remove('on');
                idx++;
                twTimer = setTimeout(next, GAP_MS);
            } else {
                twTimer = setTimeout(tick,
                    /[.!?]/.test(ch) ? 240 : ch === ',' ? 110 : ch === '\n' ? 220 : TYPE_MS);
            }
        }

        typing = { cleanup };
        if (reduceMotion) { end(); return; }

        hint.hidden = false;
        card.addEventListener('click', end);          // tap the letter to show it all
        card.addEventListener('keydown', onKey);
        twTimer = setTimeout(next, START_DELAY);
    }

    /* =====================================================
       Step 2b: the scratch-off line
       ===================================================== */
    let scratchObs = null;

    function resetScratch() {
        if (scratchObs) { scratchObs.disconnect(); scratchObs = null; }
        $('scratch').hidden = true;
        $('scratch').classList.remove('done');
    }

    function showScratch(text) {
        if (!text) return;

        const wrap = $('scratch');
        const box = $('scratchBox');
        const canvas = $('scratchCanvas');
        const hint = $('scratchHint');
        const g = canvas.getContext('2d', { willReadFrequently: true });

        $('scratchText').textContent = text;
        wrap.hidden = false;
        wrap.classList.remove('done');
        canvas.hidden = false;
        canvas.classList.remove('gone');
        hint.classList.remove('gone');

        let cleared = false, drawing = false, last = null, lastCheck = 0;
        let w = 1, h = 1, dpr = 1;

        // paint the snow layer
        function paint() {
            const r = box.getBoundingClientRect();
            w = Math.max(1, Math.round(r.width));
            h = Math.max(1, Math.round(r.height));
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            g.globalCompositeOperation = 'source-over';

            const grad = g.createLinearGradient(0, 0, 0, h);
            grad.addColorStop(0, '#f4f9ff');
            grad.addColorStop(1, '#c9dcf3');
            g.fillStyle = grad;
            g.fillRect(0, 0, w, h);

            const n = Math.round((w * h) / 70);
            for (let i = 0; i < n; i++) {
                g.globalAlpha = 0.15 + Math.random() * 0.6;
                g.fillStyle = Math.random() < 0.7 ? '#ffffff' : '#a9c4e6';
                g.beginPath();
                g.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 2, 0, Math.PI * 2);
                g.fill();
            }
            g.globalAlpha = 1;
        }

        function erase(a, b) {
            g.globalCompositeOperation = 'destination-out';
            g.lineWidth = BRUSH;
            g.lineCap = 'round';
            g.lineJoin = 'round';
            g.beginPath();
            g.moveTo(a.x, a.y);
            g.lineTo(b.x, b.y);
            g.stroke();
            g.beginPath();
            g.arc(b.x, b.y, BRUSH / 2, 0, Math.PI * 2);
            g.fill();
            g.globalCompositeOperation = 'source-over';
        }

        // how much of the snow has been rubbed off (0 to 1)
        function progress() {
            const data = g.getImageData(0, 0, canvas.width, canvas.height).data;
            const stepPx = Math.max(4, Math.round(8 * dpr));
            let clear = 0, total = 0;
            for (let y = 0; y < canvas.height; y += stepPx) {
                for (let x = 0; x < canvas.width; x += stepPx) {
                    total++;
                    if (data[(y * canvas.width + x) * 4 + 3] < 40) clear++;
                }
            }
            return total ? clear / total : 0;
        }

        function reveal() {
            if (cleared) return;
            cleared = true;
            canvas.classList.add('gone');
            hint.classList.add('gone');
            wrap.classList.add('done');
            setTimeout(() => { canvas.hidden = true; }, 1000);
            if (scratchObs) { scratchObs.disconnect(); scratchObs = null; }
        }

        const pos = e => {
            const r = canvas.getBoundingClientRect();
            return { x: e.clientX - r.left, y: e.clientY - r.top };
        };

        canvas.onpointerdown = e => {
            if (cleared) return;
            e.preventDefault();
            drawing = true;
            try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
            last = pos(e);
            erase(last, last);
            hint.classList.add('gone');
        };
        canvas.onpointermove = e => {
            if (!drawing || cleared) return;
            const p = pos(e);
            erase(last, p);
            last = p;
            const now = performance.now();
            if (now - lastCheck > 160) {
                lastCheck = now;
                if (progress() >= CLEAR_AT) reveal();
            }
        };
        const stop = () => {
            if (!drawing) return;
            drawing = false;
            if (!cleared && progress() >= CLEAR_AT) reveal();
        };
        canvas.onpointerup = stop;
        canvas.onpointercancel = stop;
        canvas.onkeydown = e => {                      // keyboard users can reveal it directly
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); }
        };

        paint();

        // if the card resizes (rotating a phone, say), repaint the snow
        if ('ResizeObserver' in window) {
            let first = true;
            scratchObs = new ResizeObserver(() => {
                if (first) { first = false; return; }
                if (!cleared && !drawing) paint();
            });
            scratchObs.observe(box);
        }
    }

    /* =====================================================
       Step 2c: the poses around the letter
       ===================================================== */
    function fillPoses(recipient) {
        const scene = $('letterScene');
        scene.querySelectorAll('.pose').forEach(p => p.remove());

        const list = (recipient.character && recipient.character.letterPoses) || [];
        for (let i = 0; i < POSE_SLOTS; i++) {
            const pose = document.createElement('div');
            pose.className = `pose pose-${i + 1}`;
            pose.style.setProperty('--i', i);
            pose.setAttribute('aria-hidden', 'true');

            if (list[i]) {
                const img = document.createElement('img');
                img.src = list[i];
                img.alt = '';
                pose.appendChild(img);
            } else {
                const ph = document.createElement('span');
                ph.className = 'pose-ph';
                ph.textContent = `pose ${i + 1}`;
                pose.appendChild(ph);
            }
            scene.appendChild(pose);
        }
    }

    /* ---------- show ---------- */
    function show(recipient) {
        const stage = $('letterStage');
        const step  = $('giftStep');
        const btn   = $('senderBtn');
        const hint  = $('tapHint');
        const wrap  = $('senderWrap');
        const speech = $('giftSpeech');
        const scene = $('letterScene');
        const card  = $('letter');
        const m     = recipient.message || {};
        const held  = [wrap, speech, hint];

        /* reset, so it also works if shown again */
        stopTyping();
        resetScratch();
        $('skipHint').hidden = true;
        $('replayBtn').hidden = true;
        step.hidden = false;
        step.classList.remove('leaving');
        btn.disabled = false;
        btn.classList.remove('hop');
        hint.classList.remove('gone');
        wrap.classList.remove('pop-in');
        held.forEach(e => e.classList.remove('pre-drop'));
        $('dropLayer').hidden = true;
        scene.hidden = true;
        stage.scrollTop = 0;

        speech.textContent =
            m.teaser || `Psst, ${recipient.displayName}! I have something for you.`;

        fillSender(recipient);
        const items = fillLetter(recipient);
        fillPoses(recipient);

        $('replayBtn').onclick = () => location.reload();

        btn.onclick = () => {
            btn.disabled = true;
            hint.classList.add('gone');
            btn.classList.add('hop');
            burst();

            setTimeout(() => {
                step.classList.add('leaving');
                setTimeout(() => {
                    step.hidden = true;
                    scene.hidden = false;           // the letter animates in
                    stage.scrollTop = 0;
                    card.focus({ preventScroll: true });

                    // type the letter, then reveal the scratch-off line
                    startTyping(items, () => {
                        showScratch(m.scratch);
                        $('replayBtn').hidden = false;
                    });
                }, reduceMotion ? 0 : 600);
            }, reduceMotion ? 0 : 650);
        };

        /* the sleigh flies over, the present lands, your chibi pops up */
        const reveal = () => {
            held.forEach(e => e.classList.remove('pre-drop'));
            wrap.classList.remove('pop-in');
            void wrap.offsetWidth;
            wrap.classList.add('pop-in');
            btn.disabled = false;
            burst();
            setTimeout(() => btn.focus({ preventScroll: true }), 400);
        };

        if (reduceMotion) {
            reveal();
        } else {
            held.forEach(e => e.classList.add('pre-drop'));
            btn.disabled = true;
            requestAnimationFrame(() => sleighDrop(wrap, reveal));
        }
    }

    return { show };
})();