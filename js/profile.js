/* =========================================================
   PROFILE: the "character unlocked" screen.
   Character in the centre, traits on both sides as plain
   text. White dashed lines grow out of the character, leave
   at 45 degrees, then run flat to each trait.
   Reads recipient.profile = { title, stats: ['Kindness', ...] }
   ========================================================= */
const Profile = (() => {
    'use strict';

    const $ = id => document.getElementById(id);
    const NS = 'http://www.w3.org/2000/svg';
    const el = (name, attrs = {}) => {
        const n = document.createElementNS(NS, name);
        for (const k in attrs) n.setAttribute(k, attrs[k]);
        return n;
    };

    // where the lines start on the character (fractions of its box)
    const ANCHOR_X_RIGHT = 0.68;
    const ANCHOR_X_LEFT  = 0.32;
    const ANCHOR_TOP     = 0.25;
    const ANCHOR_BOTTOM  = 0.80;

    const MIN_FLAT = 18;      // shortest flat piece at the end of a line (px)
    const GAP      = 10;      // space between line end and text (px)

    const statDelay = i => 350 + i * 160;

    function show(recipient, onContinue) {
        const p = recipient.profile || {};

        /* character */
        const slot = $('statsCharacter');
        slot.innerHTML = '';
        slot.classList.remove('placeholder');
        const src = recipient.character && (recipient.character.full || recipient.character.welcome);
        let img = null;
        if (src) {
            img = document.createElement('img');
            img.alt = '';
            img.src = src;
            slot.appendChild(img);
        } else {
            slot.textContent = 'character';
            slot.classList.add('placeholder');
        }

        /* name + title */
        $('statsName').textContent = recipient.displayName;
        $('statsTitle').textContent = p.title || '';

                /* spirit animal */
        const animal = recipient.animal;
        const spirit = $('spirit');
        if (animal && animal.name) {
            const icon = $('spiritIcon');
            icon.innerHTML = '';
            if (animal.image) {
                const im = document.createElement('img');
                im.src = animal.image;
                im.alt = '';
                icon.appendChild(im);
            } else {
                icon.textContent = animal.emoji || '✦';
            }
            $('spiritName').textContent = animal.name;
            $('spiritWhy').textContent = animal.why || '';
            spirit.hidden = false;
        } else {
            spirit.hidden = true;
        }

        /* traits: right, left, right, left... */
        const left  = $('statsLeft');
        const right = $('statsRight');
        left.innerHTML = '';
        right.innerHTML = '';
        (p.stats || []).forEach((stat, i) => {
            const li = document.createElement('li');
            li.className = 'stat';
            li.textContent = typeof stat === 'string' ? stat : stat.label;
            // the text appears just after its line has grown to it
            li.style.setProperty('--d', (statDelay(i) + 450) + 'ms');
            li._index = i;
            (i % 2 === 0 ? right : left).appendChild(li);
        });

        /* lines: wait for the artwork so the layout is final, then grow them */
        const lines = $('statsLines');
        lines.classList.remove('on');
        const start = () => {
            drawLines();
            requestAnimationFrame(() => requestAnimationFrame(() => lines.classList.add('on')));
        };
        if (img && !img.complete) {
            img.addEventListener('load', start, { once: true });
            img.addEventListener('error', start, { once: true });
        } else {
            start();
        }

        /* button */
        const btn = $('startChallengeBtn');
        btn.disabled = false;
        btn.onclick = () => {
            btn.disabled = true;
            onContinue && onContinue(recipient);
        };
        setTimeout(() => btn.focus({ preventScroll: true }), 600);
    }

    /* ---------- connector lines ---------- */
    function drawLines() {
        const svg = $('statsLines');
        svg.innerHTML = '';

        const d = $('statsDiagram').getBoundingClientRect();
        const f = $('statsCharacter').getBoundingClientRect();
        if (!f.width) return;                       // stage not visible yet

        const defs = el('defs');
        svg.appendChild(defs);

        const sides = [
            { items: [...$('statsRight').children], anchorX: ANCHOR_X_RIGHT, dir:  1 },
            { items: [...$('statsLeft').children],  anchorX: ANCHOR_X_LEFT,  dir: -1 }
        ];

        sides.forEach(({ items, anchorX, dir }) => {
            const n = items.length;

            items.forEach((li, j) => {
                // measure the text itself, not the full-width list item
                const range = document.createRange();
                range.selectNodeContents(li);
                const r = range.getBoundingClientRect();

                // end: just beside the text
                const ex = (dir === 1 ? r.left - GAP : r.right + GAP) - d.left;
                const ey = r.top - d.top + r.height / 2;

                // start: a point on the character, spread top to bottom
                const t   = n === 1 ? 0.5 : j / (n - 1);
                const sx  = f.left - d.left + f.width * anchorX;
                const sy0 = f.top  - d.top  + f.height * (ANCHOR_TOP + (ANCHOR_BOTTOM - ANCHOR_TOP) * t);

                // 45 degree piece: as long as the height difference, but never
                // longer than the room we have before the flat end piece
                const room = Math.max(0, dir * (ex - sx) - MIN_FLAT);
                const L    = Math.min(Math.abs(ey - sy0), room);
                const sy   = ey - Math.sign(ey - sy0) * L;   // slide start toward the label if needed
                const bx   = sx + dir * L;                   // the elbow

                const dAttr = L === 0
                    ? `M ${sx} ${ey} L ${ex} ${ey}`
                    : `M ${sx} ${sy} L ${bx} ${ey} L ${ex} ${ey}`;
                const sy2 = L === 0 ? ey : sy;

                const delay = statDelay(li._index) + 'ms';
                const id = `lnmask-${dir === 1 ? 'r' : 'l'}${j}`;

                // mask: a solid copy of the path that "draws on", revealing the dashes
                const mask = el('mask', {
                    id,
                    maskUnits: 'userSpaceOnUse',
                    x: -60, y: -60,
                    width: d.width + 120,
                    height: d.height + 120
                });
                const grow = el('path', { d: dAttr, class: 'grow' });
                grow.style.setProperty('--d', delay);
                mask.appendChild(grow);
                defs.appendChild(mask);

                const g = el('g');
                g.style.setProperty('--d', delay);

                const dash = el('path', { d: dAttr, class: 'dash', mask: `url(#${id})` });
                const dotA = el('circle', { cx: sx, cy: sy2, r: 3, class: 'dot-start' });
                const dotB = el('circle', { cx: ex, cy: ey,  r: 3, class: 'dot-end' });

                g.append(dash, dotA, dotB);
                svg.appendChild(g);

                // set the draw-on start state (CSS .on sets the offset back to 0)
                const len = grow.getTotalLength();
                grow.style.strokeDasharray  = len;
                grow.style.strokeDashoffset = len;
            });
        });
    }

    // keep the lines attached on resize (no re-animation, they just redraw in place)
    window.addEventListener('resize', () => {
        if ($('statsStage').hidden) return;
        const lines = $('statsLines');
        const wasOn = lines.classList.contains('on');
        lines.classList.remove('on');
        drawLines();
        if (wasOn) {
            // jump straight to the finished state
            lines.querySelectorAll('.grow').forEach(g => g.style.transition = 'none');
            lines.querySelectorAll('circle').forEach(c => c.style.transition = 'none');
            lines.classList.add('on');
        }
    });

    return { show };
})();