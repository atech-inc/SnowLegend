/* =========================================================
   INTRO: the story scene before the maze.
   Your chibi talks in a speech bubble (typed out), then the
   player picks a lantern colour and enters the maze.

   Reads (all optional):
     recipient.story = ['line one', 'line two {name}', ...]
         {name} is replaced with the recipient's display name
     SENDER.intro or SENDER.image = your chibi artwork
   Calls onDone({ id, name, rgb }) when they press the button.
   ========================================================= */
const Intro = (() => {
    'use strict';

    const $ = id => document.getElementById(id);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const LANTERNS = [
        { id: 'gold',   name: 'Golden',   rgb: '255,226,160' },
        { id: 'ice',    name: 'Ice blue', rgb: '160,215,255' },
        { id: 'rose',   name: 'Rose',     rgb: '255,176,205' },
        { id: 'mint',   name: 'Mint',     rgb: '160,255,205' },
        { id: 'violet', name: 'Violet',   rgb: '205,175,255' }
    ];

    const THINGS = { gift: 'your gift', star: 'your star', heart: 'your heart' };

    let timer = null;          // typing timer
    let startTimer = null;     // delay before the first line

    /* ---------- the lines ---------- */
    function buildLines(recipient) {
        const name = recipient.displayName;

        if (Array.isArray(recipient.story) && recipient.story.length) {
            return recipient.story.map(l => String(l).replace(/\{name\}/g, name));
        }

        const c = recipient.challenge || {};
        const layout = (c.layout || []).join('');
        const thing = THINGS[c.goal] || THINGS.gift;

        const lines = [`Hi ${name}! I hid ${thing} somewhere in the snowy woods.`];

        if (layout.includes('*')) {
            let l = 'Collect every star you find, because it only unlocks once you have them all.';
            if (layout.includes('~')) l += ' And watch out for the ice, it is slippery!';
            lines.push(l);
        } else if (layout.includes('~')) {
            lines.push('Watch out for the ice, it is slippery!');
        }

        lines.push("It's dark out there, so take a lantern. Pick the colour you like best!");
        return lines;
    }

    /* ---------- the chibi ---------- */
    function fillSender() {
        const slot = $('introSender');
        slot.innerHTML = '';
        slot.classList.remove('placeholder');

        const src = (typeof SENDER !== 'undefined') ? (SENDER.intro || SENDER.image) : '';
        if (src) {
            const img = document.createElement('img');
            img.src = src;
            img.alt = '';
            slot.appendChild(img);
        } else {
            slot.textContent = 'your chibi';
            slot.classList.add('placeholder');
        }
    }

    /* ---------- show ---------- */
    function show(recipient, onDone) {
        clearTimeout(timer);
        clearTimeout(startTimer);

        const bubble   = $('bubble');
        const typedEl  = $('bubbleTyped');
        const restEl   = $('bubbleRest');
        const nextEl   = $('bubbleNext');
        const pick     = $('lanternPick');
        const swatches = $('swatches');
        const nameEl   = $('swatchName');
        const goBtn    = $('introGoBtn');

        const lines = buildLines(recipient);
        let i = 0, full = '', typing = false;
        let chosen = LANTERNS[0];

        fillSender();

        /* ----- lantern colour ----- */
        function choose(l) {
            chosen = l;
            document.documentElement.style.setProperty('--lantern', l.rgb);
            nameEl.textContent = l.name;
            swatches.querySelectorAll('.swatch').forEach(s => {
                const on = s.dataset.id === l.id;
                s.setAttribute('aria-checked', on);
                s.tabIndex = on ? 0 : -1;
            });
        }

        swatches.innerHTML = '';
        LANTERNS.forEach((l, idx) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'swatch';
            b.dataset.id = l.id;
            b.setAttribute('role', 'radio');
            b.setAttribute('aria-label', l.name);
            b.style.setProperty('--c', l.rgb);
            b.addEventListener('click', () => choose(l));
            b.addEventListener('keydown', e => {
                const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1
                           : e.key === 'ArrowLeft'  || e.key === 'ArrowUp'   ? -1 : 0;
                if (!step) return;
                e.preventDefault();
                const next = LANTERNS[(idx + step + LANTERNS.length) % LANTERNS.length];
                choose(next);
                swatches.querySelector(`[data-id="${next.id}"]`).focus();
            });
            swatches.appendChild(b);
        });
        choose(LANTERNS[0]);

        pick.hidden = true;
        goBtn.disabled = false;
        nextEl.classList.remove('on');

        /* ----- typing ----- */
        const render = n => {
            typedEl.textContent = full.slice(0, n);
            restEl.textContent  = full.slice(n);
        };

        function finish() {
            clearTimeout(timer);
            render(full.length);
            typing = false;
            if (i === lines.length - 1) {
                nextEl.classList.remove('on');
                pick.hidden = false;
            } else {
                nextEl.classList.add('on');
            }
        }

        function startLine() {
            full = lines[i];
            typing = true;
            nextEl.classList.remove('on');
            bubble.setAttribute('aria-label', full);

            if (reduceMotion) { finish(); return; }

            let n = 0;
            (function tick() {
                n++;
                render(n);
                if (n >= full.length) return finish();
                const ch = full[n - 1];
                const wait = /[.!?]/.test(ch) ? 260 : ch === ',' ? 120 : 28;
                timer = setTimeout(tick, wait);
            })();
        }

        function advance() {
            if (typing) { finish(); return; }                    // skip to the end of this line
            if (i < lines.length - 1) { i++; startLine(); }
        }

        bubble.onclick = advance;
        bubble.onkeydown = e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); advance(); }
        };

        goBtn.onclick = () => {
            goBtn.disabled = true;
            onDone && onDone(chosen);
        };

        startTimer = setTimeout(() => {
            startLine();
            bubble.focus({ preventScroll: true });
        }, reduceMotion ? 0 : 500);
    }

    return { show };
})();