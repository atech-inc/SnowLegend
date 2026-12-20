/* =========================================================
   EXTRAS
   Chapter: the small caption shown at the start of each stage
   Secrets: hidden taps on the first screen (the moon or a star)
            that reveal a private message for one person.
   Needs recipients.js to be loaded first.
   ========================================================= */
const Chapter = (() => {
    'use strict';

    const CHAPTERS = {
        code:   { n: 1, title: 'The Secret Code' },
        hero:   { n: 2, title: 'Your Character' },
        woods:  { n: 3, title: 'The Snowy Woods' },
        maze:   { n: 4, title: 'The Maze' },
        reward: { n: 5, title: 'The Reward' },
        letter: { n: 6, title: 'The Letter' }
    };

    let el = null;

    function show(key) {
        const c = CHAPTERS[key];
              if (!c) return;
        if (window.Sound) Sound.mood(key === 'maze' ? 'maze' : 'calm');
        if (!el) {
            el = document.createElement('div');
            el.className = 'chapter';
            el.setAttribute('role', 'status');
            document.body.appendChild(el);
        }
        el.innerHTML = '';
        const n = document.createElement('span');
        n.textContent = `Chapter ${c.n}`;
        const t = document.createElement('b');
        t.textContent = c.title;
        el.append(n, t);

        el.classList.remove('show');
        void el.offsetWidth;                 // restart the animation
        el.classList.add('show');
    }

    return { show };
})();

/* ---------------------------------------------------------
   Hidden secrets
   --------------------------------------------------------- */
(() => {
    'use strict';

    const $ = id => document.getElementById(id);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // where each secret star sits in the sky: [left %, top %]
    const SPOTS = {
        s1:  [8, 12],
        s2:  [21, 5],
        s3:  [34, 18],
        s4:  [47, 8],
        s5:  [60, 20],
        s6:  [14, 32],
        s7:  [28, 40],
        s8:  [72, 34],
        s9:  [40, 32],
        s10: [5, 26]
    };

    const overlay = $('secretOverlay');
    const starBox = $('stars');
    if (!overlay || !starBox || typeof RECIPIENTS === 'undefined') return;

    /* which secret belongs to which spot */
    const bySpot = {};
    RECIPIENTS.forEach(r => {
        const s = r.secret;
        if (!s || !s.spot || !s.text) return;
        if (bySpot[s.spot]) { console.warn(`Two secrets use the spot "${s.spot}" (${r.id}). Give each person their own.`); return; }
        if (s.spot !== 'moon' && !SPOTS[s.spot]) { console.warn(`Unknown secret spot "${s.spot}" for ${r.id}`); return; }
        bySpot[s.spot] = s;
    });

    /* ----- open / close ----- */
    const card  = $('secretCard');
    const close = $('secretClose');

    function shoot() {
        const star = $('shootingStar');
        if (!star || reduceMotion) return;
        star.classList.remove('go');
        void star.offsetWidth;
        star.classList.add('go');
    }

    function open(secret) {
        $('secretTitle').textContent = secret.title || 'You found a secret';
        $('secretText').textContent = secret.text;          // textContent: safe, no HTML
               overlay.hidden = false;
        if (window.Sound) Sound.sparkle();
        shoot();
        close.focus({ preventScroll: true });
    }

    function shut() {
        if (overlay.hidden) return;
        overlay.hidden = true;
        const boxes = [...document.querySelectorAll('#codeRow input')];
        const target = boxes.find(b => !b.value && !b.disabled) || boxes[0];
        if (target && !target.disabled) target.focus({ preventScroll: true });
    }

    close.addEventListener('click', shut);
    overlay.addEventListener('click', e => { if (e.target === overlay) shut(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });

    /* ----- the secret stars ----- */
    Object.keys(bySpot).forEach(spot => {
        if (spot === 'moon') return;
        const [x, y] = SPOTS[spot];
        const star = document.createElement('i');
        star.className = 'star glow secret-star';
        star.setAttribute('aria-hidden', 'true');
        star.style.left = x + '%';
        star.style.top = y + '%';
        star.style.width = star.style.height = '5px';
        star.style.setProperty('--dur', '4s');
        star.style.setProperty('--delay', '0s');
        star.style.setProperty('--max', '1');
        star.addEventListener('click', () => open(bySpot[spot]));
        starBox.appendChild(star);
    });

    /* ----- the moon ----- */
    const moon = document.querySelector('.moon');
    if (moon && bySpot.moon) {
        moon.classList.add('secret-moon');
        moon.addEventListener('click', () => open(bySpot.moon));
    }
})();