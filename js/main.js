const starBox = document.getElementById('stars');
const rand = (min, max) => Math.random() * (max - min) + min;

const count = window.innerWidth < 600 ? 60 : 130;

for (let i = 0; i < count; i++) {
    const star = document.createElement('i');
    star.className = 'star';

    // mostly tiny, a few larger
    const size = Math.random() < 0.12 ? rand(2.5, 3.5) : rand(1, 2.2);
    if (size > 2.5) star.classList.add('glow');

    star.style.left   = rand(0, 100) + '%';
    star.style.top    = rand(0, 100) + '%';
    star.style.width  = size + 'px';
    star.style.height = size + 'px';
    star.style.setProperty('--dur',   rand(3, 7) + 's');
    star.style.setProperty('--delay', rand(0, 6) + 's');
    star.style.setProperty('--max',   rand(0.5, 1));   // some stars are dimmer

    starBox.appendChild(star);
}

/* ---------- falling snow ---------- */
(() => {
    const canvas = document.getElementById('snow');
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rand = (min, max) => Math.random() * (max - min) + min;

    let w, h, flakes = [], raf = null, t = 0;

    function makeFlake(startAnywhere) {
        const depth = Math.random();          // 0 = far, 1 = close
        return {
            x: rand(0, w),
            y: startAnywhere ? rand(0, h) : -10,
            r: 0.8 + depth * 2.8,             // size
            vy: 0.3 + depth * 1.1,            // fall speed
            sway: rand(0.4, 1.2),
            phase: rand(0, Math.PI * 2),
            a: 0.35 + depth * 0.55            // opacity
        };
    }

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth;
        h = window.innerHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = Math.round(Math.min(220, Math.max(60, (w * h) / 9000)));
        flakes = Array.from({ length: count }, () => makeFlake(true));
        if (reduceMotion) draw();             // still picture only
    }

    function draw() {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#fff';
        for (const f of flakes) {
            ctx.globalAlpha = f.a;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    function tick() {
        t += 0.01;
        const wind = Math.sin(t * 0.6) * 0.35;      // slow breeze
        for (let i = 0; i < flakes.length; i++) {
            const f = flakes[i];
            f.y += f.vy;
            f.x += Math.sin(t * f.sway + f.phase) * 0.45 * (f.r / 2) + wind * (f.r / 3);
            if (f.y > h + 10 || f.x < -20 || f.x > w + 20) {
                flakes[i] = makeFlake(false);
            }
        }
        draw();
        raf = requestAnimationFrame(tick);
    }

    function start() { if (!raf && !reduceMotion) raf = requestAnimationFrame(tick); }
    function stop()  { if (raf) { cancelAnimationFrame(raf); raf = null; } }

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());

    resize();
    start();
})();


/* ---------- stage control ---------- */
(() => {
    const welcome = document.querySelector('.welcome');
    const stats   = document.getElementById('statsStage');
    const intro   = document.getElementById('introStage');
    const puzzle  = document.getElementById('puzzle');
    const quest   = document.getElementById('questStage');
    const card    = document.getElementById('cardStage');
    const letter  = document.getElementById('letterStage');

    // how long the revealed maze stays on screen after the win
    const REVEAL_DELAY = 3000;

    // fade one stage out, then show the next
    function swap(from, to, after) {
        from.classList.add('is-hidden');
        setTimeout(() => {
            from.hidden = true;
            to.hidden = false;
            if (after) after();
        }, 600);
    }

    // 1. code accepted → character stats screen
    document.addEventListener('recipient:unlocked', e => {
        const recipient = e.detail;
        setTimeout(() => {
            swap(welcome, stats, () => {
                Chapter.show('hero');
                // 2. button pressed → the story scene + lantern colour
                Profile.show(recipient, () => {
                    swap(stats, intro, () => {
                        Chapter.show('woods');
                        // 3. colour picked → the maze
                        Intro.show(recipient, () => {
                            swap(intro, puzzle, () => {
                                Chapter.show('maze');
                                Challenges.show(recipient);
                            });
                        });
                    });
                });
            });
        }, 1400);
    });

    // 4. maze solved → quest complete → collectible card → sleigh drop → letter
    document.addEventListener('puzzle:solved', e => {
        const { recipient, result } = e.detail;
        setTimeout(() => {
            swap(puzzle, quest, () => {
                Chapter.show('reward');
                Reward.showQuest(recipient, result, () => {
                    swap(quest, card, () => {
                        Reward.showCard(recipient, result, () => {
                            swap(card, letter, () => {
                                Chapter.show('letter');
                                Letter.show(recipient);
                            });
                        });
                    });
                });
            });
        }, REVEAL_DELAY);
    });

    // the first caption, shortly after the page loads
    setTimeout(() => Chapter.show('code'), 800);
})();