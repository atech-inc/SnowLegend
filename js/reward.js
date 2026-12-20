/* =========================================================
   REWARD: the screens after the maze.
     showQuest()  results card + badge + memory jar
     showCard()   collectible trading card (can be saved as a PNG)
   `result` comes from the maze: { seconds, steps, stars, totalStars,
   hints, par, memories: [...] }
   ========================================================= */
const Reward = (() => {
    'use strict';

    const $ = id => document.getElementById(id);
    const NS = 'http://www.w3.org/2000/svg';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- helpers ---------- */
    function fmtTime(s) {
        const m = Math.floor(s / 60), r = s % 60;
        return m ? `${m}:${String(r).padStart(2, '0')}` : `${r}s`;
    }

    function badgeFor(r) {
        const fast  = r.seconds <= r.par;
        const clean = r.hints === 0;
        if (clean && fast) return { name: 'Snow Legend',   note: 'No hints, and lightning fast.' };
        if (clean)         return { name: 'Snow Explorer', note: 'Found the way all by yourself.' };
        if (fast)          return { name: 'Frosty Flash',  note: 'Quick on your feet.' };
        return                    { name: 'Cosy Wanderer', note: 'Took the scenic route, the best kind.' };
    }

    const traitsOf  = p => ((p && p.stats) || []).map(s => typeof s === 'string' ? s : s.label).filter(Boolean);
    const artOf     = r => { const c = r.character || {}; return c.full || c.welcome || ''; };
    const cardNo    = r => {
        if (typeof RECIPIENTS === 'undefined') return '';
        const i = RECIPIENTS.findIndex(x => x.id === r.id);
        return i < 0 ? '' : `No. ${String(i + 1).padStart(2, '0')}`;
    };
    const footText  = () => `Christmas Quest ${new Date().getFullYear()}`;

    /* =====================================================
       Quest complete
       ===================================================== */
    function buildJar(notes) {
        const jar = $('memoryJar');
        jar.hidden = !notes.length;
        if (!notes.length) return;

        const stars = $('jarStars');
        stars.innerHTML = '';
        notes.forEach((_, i) => {
            const col = i % 3, row = Math.floor(i / 3);
            const cx = 44 + col * 16 + (row % 2 ? 8 : 0);
            const cy = 118 - row * 17;

            const g = document.createElementNS(NS, 'g');
            g.setAttribute('class', 'jar-star');
            g.setAttribute('transform', `translate(${cx} ${cy})`);
            g.style.setProperty('--i', i);

            const p = document.createElementNS(NS, 'polygon');
            p.setAttribute('points', '0,-7 2,-2.3 7,-1.9 3.1,1.6 4.3,6.7 0,4 -4.3,6.7 -3.1,1.6 -7,-1.9 -2,-2.3');
            g.appendChild(p);
            stars.appendChild(g);
        });

        const list = $('jarNotes');
        list.innerHTML = '';
        notes.forEach((text, i) => {
            const li = document.createElement('li');
            li.style.setProperty('--i', i);
            const n = document.createElement('b');
            n.textContent = i + 1;
            const t = document.createElement('span');
            t.textContent = text;                       // textContent: safe
            li.append(n, t);
            list.appendChild(li);
        });
    }

    function showQuest(recipient, result, onNext) {
        const r = Object.assign({ seconds: 0, steps: 0, stars: 0, totalStars: 0, hints: 0, par: 90, memories: [] }, result);
        r.badge = r.badge || badgeFor(r);
        if (result) result.badge = r.badge;

        $('badgeName').textContent = r.badge.name;
        $('badgeNote').textContent = r.badge.note;
        $('qTime').textContent  = fmtTime(r.seconds);
        $('qSteps').textContent = r.steps;
        $('qStars').textContent = r.totalStars ? `${r.stars} / ${r.totalStars}` : 'n/a';
        $('qHints').textContent = r.hints;
        buildJar(r.memories || []);

        const card = $('questCard');
        card.classList.remove('go');
        void card.offsetWidth;                         // restart the animations
        card.classList.add('go');

        const btn = $('questNextBtn');
        btn.disabled = false;
        btn.onclick = () => { btn.disabled = true; onNext && onNext(); };
    }

    /* =====================================================
       Collectible card
       ===================================================== */
      function showCard(recipient, result, onNext) {
        if (window.Sound) Sound.card();
        const p = recipient.profile || {};
        const badge = (result && result.badge) || badgeFor(Object.assign({ seconds: 0, hints: 0, par: 90 }, result));

        $('tcRarity').textContent = badge.name;
        $('tcNo').textContent = cardNo(recipient);
        $('tcName').textContent = recipient.displayName;
        $('tcTitle').textContent = p.title || '';
        $('tcFoot').textContent = footText();

        const art = $('tcArt');
        art.innerHTML = '';
        art.classList.remove('placeholder');
        const src = artOf(recipient);
        if (src) {
            const img = document.createElement('img');
            img.src = src;
            img.alt = '';
            art.appendChild(img);
        } else {
            art.classList.add('placeholder');
            art.textContent = 'your chibi';
        }

                const pet = recipient.animal;
        if (pet && (pet.emoji || pet.image)) {
            const badge = document.createElement('div');
            badge.className = 'tc-pet';
            const ic = document.createElement('span');
            ic.className = 'tc-pet-icon';
            if (pet.image) {
                const im = document.createElement('img');
                im.src = pet.image;
                im.alt = '';
                ic.appendChild(im);
            } else {
                ic.textContent = pet.emoji;
            }
            const nm = document.createElement('span');
            nm.className = 'tc-pet-name';
            nm.textContent = pet.name || '';
            badge.append(ic, nm);
            art.appendChild(badge);
        }

        const list = $('tcTraits');
        list.innerHTML = '';
        traitsOf(p).slice(0, 6).forEach(t => {
            const li = document.createElement('li');
            li.textContent = t;
            list.appendChild(li);
        });

        /* tilt + sheen that follow the finger or mouse */
        const card = $('tradeCard');
        const reset = () => {
            card.style.setProperty('--rx', '0deg');
            card.style.setProperty('--ry', '0deg');
            card.style.setProperty('--mx', '50%');
            card.style.setProperty('--my', '50%');
        };
        reset();
        if (!reduceMotion) {
            card.onpointermove = e => {
                const b = card.getBoundingClientRect();
                const px = (e.clientX - b.left) / b.width;
                const py = (e.clientY - b.top) / b.height;
                card.style.setProperty('--rx', ((0.5 - py) * 14).toFixed(1) + 'deg');
                card.style.setProperty('--ry', ((px - 0.5) * 16).toFixed(1) + 'deg');
                card.style.setProperty('--mx', (px * 100).toFixed(0) + '%');
                card.style.setProperty('--my', (py * 100).toFixed(0) + '%');
            };
            card.onpointerleave = reset;
        }

        /* buttons */
        const note = $('cardNote');
        const save = $('cardSaveBtn');
        const next = $('cardNextBtn');
        note.textContent = '';
        save.disabled = false;
        next.disabled = false;

        save.onclick = async () => {
            save.disabled = true;
            note.textContent = 'Making your card...';
            try {
                const canvas = await renderCardCanvas(recipient, badge);
                const blob = await new Promise((res, rej) => {
                    try { canvas.toBlob(b => b ? res(b) : rej(new Error('no image')), 'image/png'); }
                    catch (err) { rej(err); }
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${recipient.displayName}-snow-quest-card.png`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 4000);
                note.textContent = 'Saved! Check your downloads.';
            } catch (err) {
                console.warn('Card save failed:', err);
                note.textContent = "Couldn't save it automatically. Take a screenshot instead!";
            }
            save.disabled = false;
        };

        next.onclick = () => { next.disabled = true; onNext && onNext(); };
    }

    /* ---------- draw the card to a canvas so it can be saved ---------- */
    function loadImage(src) {
        return new Promise(res => {
            if (!src) return res(null);
            const i = new Image();
            i.onload = () => res(i);
            i.onerror = () => res(null);
            i.src = src;
        });
    }

    function roundRect(g, x, y, w, h, r) {
        g.beginPath();
        g.moveTo(x + r, y);
        g.arcTo(x + w, y,     x + w, y + h, r);
        g.arcTo(x + w, y + h, x,     y + h, r);
        g.arcTo(x,     y + h, x,     y,     r);
        g.arcTo(x,     y,     x + w, y,     r);
        g.closePath();
    }

    function starPath(g, cx, cy, r) {
        g.beginPath();
        for (let i = 0; i < 10; i++) {
            const a = -Math.PI / 2 + i * Math.PI / 5;
            const rad = i % 2 ? r * 0.45 : r;
            const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
            i ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.closePath();
    }

    async function renderCardCanvas(recipient, badge) {
        const W = 800, H = 1200;
        const FONT = 'Urbanist, system-ui, sans-serif';
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        const g = c.getContext('2d');

        try {
            await Promise.all([
                document.fonts.load(`700 72px ${FONT}`),
                document.fonts.load(`500 30px ${FONT}`)
            ]);
        } catch (e) { /* fall back to the system font */ }

        const spacing = px => { if ('letterSpacing' in g) g.letterSpacing = px + 'px'; };

        /* background */
        const bg = g.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#16254f');
        bg.addColorStop(0.6, '#0a1230');
        bg.addColorStop(1, '#060c1e');
        roundRect(g, 0, 0, W, H, 48);
        g.fillStyle = bg;
        g.fill();

        /* tiny stars */
        let seed = 7;
        const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        g.fillStyle = '#fff';
        for (let i = 0; i < 70; i++) {
            g.globalAlpha = 0.15 + rnd() * 0.5;
            g.beginPath();
            g.arc(rnd() * W, rnd() * H * 0.8, 0.8 + rnd() * 1.8, 0, Math.PI * 2);
            g.fill();
        }
        g.globalAlpha = 1;

        /* border */
        const br = g.createLinearGradient(0, 0, W, H);
        br.addColorStop(0, '#ffe9a8');
        br.addColorStop(0.5, '#ffffff');
        br.addColorStop(1, '#9fd0ff');
        g.lineWidth = 8;
        g.strokeStyle = br;
        roundRect(g, 14, 14, W - 28, H - 28, 38);
        g.stroke();

        /* glow behind the character */
        const rg = g.createRadialGradient(W / 2, 470, 40, W / 2, 470, 380);
        rg.addColorStop(0, 'rgba(190,215,255,.35)');
        rg.addColorStop(1, 'rgba(190,215,255,0)');
        g.fillStyle = rg;
        g.fillRect(0, 100, W, 760);

        /* top labels */
        g.fillStyle = '#ffe9a8';
        g.font = `600 28px ${FONT}`;
        spacing(5);
        g.textAlign = 'left';
        g.fillText(badge.name.toUpperCase(), 66, 96);
        g.textAlign = 'right';
        g.fillText(cardNo(recipient).toUpperCase(), W - 66, 96);

        /* character */
        const img = await loadImage(artOf(recipient));
        const bx = 110, by = 130, bw = 580, bh = 640;
        if (img) {
            const s = Math.min(bw / img.width, bh / img.height);
            const w = img.width * s, h = img.height * s;
            g.shadowColor = 'rgba(200,220,255,.5)';
            g.shadowBlur = 30;
            g.drawImage(img, bx + (bw - w) / 2, by + (bh - h), w, h);
            g.shadowBlur = 0;
        } else {
            g.setLineDash([12, 12]);
            g.lineWidth = 3;
            g.strokeStyle = 'rgba(255,255,255,.45)';
            roundRect(g, bx, by + 40, bw, bh - 40, 36);
            g.stroke();
            g.setLineDash([]);
            g.fillStyle = 'rgba(255,255,255,.6)';
            g.font = `500 32px ${FONT}`;
            spacing(2);
            g.textAlign = 'center';
            g.fillText('your chibi', W / 2, by + bh / 2 + 20);
        }

                /* spirit animal badge */
        const pet = recipient.animal;
        if (pet && (pet.emoji || pet.image)) {
            const cx = 612, cy = 690, r = 62;
            g.beginPath();
            g.arc(cx, cy, r, 0, Math.PI * 2);
            g.fillStyle = 'rgba(8,14,36,.9)';
            g.fill();
            g.lineWidth = 4;
            g.strokeStyle = '#ffe9a8';
            g.stroke();

            const pimg = await loadImage(pet.image);
            if (pimg) {
                const s = Math.min(84 / pimg.width, 84 / pimg.height);
                g.drawImage(pimg, cx - pimg.width * s / 2, cy - pimg.height * s / 2, pimg.width * s, pimg.height * s);
            } else {
                g.font = '64px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
                g.textAlign = 'center';
                g.textBaseline = 'middle';
                g.fillStyle = '#fff';
                g.fillText(pet.emoji, cx, cy + 4);
                g.textBaseline = 'alphabetic';
            }

            g.fillStyle = '#ffe9a8';
            g.font = `600 20px ${FONT}`;
            spacing(4);
            g.textAlign = 'center';
            g.fillText((pet.name || '').toUpperCase(), cx, cy + r + 30);
        }

        /* name (shrinks to fit) */
        spacing(1);
        g.textAlign = 'center';
        g.fillStyle = '#fff';
        let size = 76;
        g.font = `700 ${size}px ${FONT}`;
        while (g.measureText(recipient.displayName).width > 620 && size > 36) {
            size -= 4;
            g.font = `700 ${size}px ${FONT}`;
        }
        g.fillText(recipient.displayName, W / 2, 865);

        /* title */
        g.fillStyle = 'rgba(255,255,255,.75)';
        g.font = `500 28px ${FONT}`;
        spacing(6);
        g.fillText(((recipient.profile && recipient.profile.title) || '').toUpperCase(), W / 2, 918);

        /* dashed divider */
        g.setLineDash([10, 12]);
        g.lineWidth = 3;
        g.strokeStyle = 'rgba(255,255,255,.55)';
        g.beginPath();
        g.moveTo(110, 958);
        g.lineTo(690, 958);
        g.stroke();
        g.setLineDash([]);

        /* traits, two columns */
        g.font = `500 32px ${FONT}`;
        spacing(2);
        g.textAlign = 'left';
        traitsOf(recipient.profile).slice(0, 6).forEach((t, i) => {
            const col = i % 2, row = Math.floor(i / 2);
            const x = col ? 430 : 130;
            const y = 1020 + row * 52;
            g.fillStyle = '#ffe9a8';
            starPath(g, x, y - 11, 9);
            g.fill();
            g.fillStyle = '#fff';
            g.fillText(t, x + 26, y);
        });

        /* footer */
        g.fillStyle = 'rgba(255,255,255,.5)';
        g.font = `500 22px ${FONT}`;
        spacing(5);
        g.textAlign = 'center';
        g.fillText(footText().toUpperCase(), W / 2, 1160);
        spacing(0);

        return c;
    }

    return { showQuest, showCard };
})();