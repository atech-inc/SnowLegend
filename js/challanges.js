/* =========================================================
   CHALLENGES
   Shows the unlocked recipient's puzzle.
   One renderer per puzzle type; add new types to `renderers`.
   ========================================================= */
const Challenges = (() => {
    'use strict';

    const $ = id => document.getElementById(id);

    const renderers = { maze: renderMaze };

    /* ---------- shared ---------- */
    function show(recipient) {
        const c = recipient.challenge;
        const render = c && renderers[c.type];

        if (!render) {
            console.warn(`No puzzle set up for ${recipient.id}`);
            $('puzzleSpeech').textContent = 'This puzzle is not ready yet.';
            $('puzzlePrompt').textContent = '';
            $('hintBtn').hidden = true;
            return;
        }

        resetStage();
        $('puzzleSpeech').textContent = c.intro || `Hi ${recipient.displayName}! Can you crack this one?`;
        $('puzzlePrompt').textContent = c.prompt || '';
        try {
            render(recipient, c);
        } catch (err) {
            console.error('Maze failed to render:', err);
            $('puzzleFeedback').textContent = 'Something went wrong loading the maze.';
        }
    }

    function resetStage() {
        $('mazeArea').hidden = true;
        $('mazeArea').innerHTML = '';
        $('hintBtn').hidden = false;
        $('puzzleFeedback').textContent = '';
        $('puzzleFeedback').className = 'puzzle-feedback';
        const toast = document.getElementById('memoryToast');
        if (toast) toast.classList.remove('show');
    }

    // chibi image for a pose, or null when the artwork doesn't exist yet
    function poseImage(recipient, pose) {
        const src = recipient.character && recipient.character[pose];
        if (!src) return null;
        const img = document.createElement('img');
        img.src = src;
        img.alt = '';
        return img;
    }

    /* ---------- memory notes (one per star) ---------- */
    function memoryNotes(recipient, total) {
        const given = Array.isArray(recipient.memories) ? recipient.memories : [];
        const stats = ((recipient.profile && recipient.profile.stats) || [])
            .map(s => typeof s === 'string' ? s : s.label);
        const out = [];
        for (let i = 0; i < total; i++) {
            if (given[i])      out.push(String(given[i]));
            else if (stats[i]) out.push(`A star for your ${String(stats[i]).toLowerCase()}.`);
            else               out.push('A little star, just for you.');
        }
        return out;
    }

    let toastTimer = null;
    function showMemoryToast(n, total, text) {
        let t = document.getElementById('memoryToast');
        if (!t) {
            t = document.createElement('div');
            t.id = 'memoryToast';
            t.className = 'memory-toast';
            t.setAttribute('role', 'status');
            t.setAttribute('aria-live', 'polite');
            t.addEventListener('click', () => t.classList.remove('show'));
            document.body.appendChild(t);
        }
        t.innerHTML = STAR_SVG + '<div><p class="mt-label"></p><p class="mt-text"></p></div>';
        t.querySelector('.mt-label').textContent = `Memory ${n} of ${total}`;
        t.querySelector('.mt-text').textContent = text;
        t.classList.remove('show');
        void t.offsetWidth;
        t.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => t.classList.remove('show'), 4200);
    }

    /* =====================================================
       Maze
       layout: array of equal-length strings
         '#' wall    '.' or ' ' path    'S' start    'G' goal
         '*' star (collectible)         '~' ice (you slide)
       The goal stays locked until every star is collected.
       Optional: challenge.fog = false turns the lantern off.
       ===================================================== */
    const GOAL_ICONS = {
        gift:  '<svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="10" rx="1"/><rect x="3" y="7" width="18" height="3" rx="1"/><path d="M12 7v13M12 7C9 3 6 5 8.5 7M12 7c3-4 6-2 3.5 0"/></svg>',
        star:  '<svg viewBox="0 0 24 24"><polygon points="12,3 14.6,9 21,9.6 16,13.9 17.6,20.2 12,16.8 6.4,20.2 8,13.9 3,9.6 9.4,9"/></svg>',
        heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>'
    };

    const STAR_SVG  = '<svg viewBox="0 0 24 24" class="star-icon"><polygon points="12,3 14.6,9 21,9.6 16,13.9 17.6,20.2 12,16.8 6.4,20.2 8,13.9 3,9.6 9.4,9"/></svg>';
    const LOCK_SVG  = '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
    // a boot print: heel + ball of the foot, toe pointing up
    const PRINT_SVG = '<svg viewBox="0 0 12 20"><ellipse cx="6" cy="6" rx="3.8" ry="5.6"/><ellipse cx="6" cy="15.6" rx="2.9" ry="3.8"/></svg>';

    const DIRS = {
        up:    [0, -1],
        down:  [0,  1],
        left:  [-1, 0],
        right: [1,  0]
    };
    const ANGLE = { up: 0, right: 90, down: 180, left: 270 };

    const SLIDE_MS   = 90;     // time per tile while sliding on ice
    const FOG_FULL   = 1.5;    // tiles within this distance are fully lit
    const FOG_EDGE   = 3.6;    // ...and fade to dark at this distance
    const SEEN_LEVEL = 0.32;   // how visible explored tiles stay

    function renderMaze(recipient, c) {
        const rows = c.layout;
        const H = rows.length;
        const W = rows[0].length;
        const goalName = c.goal || 'gift';
        const fogOn = c.fog !== false;

        const area = $('mazeArea');
        area.hidden = false;

        /* find start + goal, count stars, ice and open tiles */
        let px = 0, py = 0, gx = 0, gy = 0;
        let totalStars = 0, hasIce = false, openCells = 0;
        rows.forEach((r, y) => [...r].forEach((ch, x) => {
            if (ch === 'S') { px = x; py = y; }
            if (ch === 'G') { gx = x; gy = y; }
            if (ch === '*') totalStars++;
            if (ch === '~') hasIce = true;
            if (ch !== '#') openCells++;
        }));

        const notes = memoryNotes(recipient, totalStars);
        let locked = totalStars > 0;       // gift stays locked until all stars are found

        const isOpen = (x, y) => y >= 0 && y < H && x >= 0 && x < W && rows[y][x] !== '#';
        const isIce  = (x, y) => rows[y][x] === '~';
        const isLockedGoal = (x, y) => locked && x === gx && y === gy;
        const canEnter = (x, y) => isOpen(x, y) && !isLockedGoal(x, y);

        /* counter above the maze */
        let starCountEl = null;
        if (totalStars || hasIce) {
            const hud = document.createElement('div');
            hud.className = 'maze-hud';
            if (totalStars) {
                const s = document.createElement('span');
                s.className = 'hud-stars';
                s.innerHTML = STAR_SVG + '<b>0</b> / ' + totalStars;
                starCountEl = s.querySelector('b');
                hud.appendChild(s);
            }
            if (hasIce) {
                const i = document.createElement('span');
                i.className = 'hud-ice';
                i.textContent = 'Ice makes you slide';
                hud.appendChild(i);
            }
            area.appendChild(hud);
        }

        /* build the board */
        const maze = document.createElement('div');
        maze.className = 'maze' + (fogOn ? ' fog' : '');
        maze.style.setProperty('--cols', W);
        maze.style.setProperty('--rows', H);
        maze.setAttribute('role', 'img');
        maze.setAttribute('aria-label', 'Maze. Use the arrow keys or swipe to move. Collect every star to unlock the goal. Ice makes you slide.');

        const cells = [];
        for (let y = 0; y < H; y++) {
            for (let x = 0; x < W; x++) {
                const ch = rows[y][x];
                const cell = document.createElement('div');
                cell.className = 'cell' + (ch === '#' ? ' wall' : '') + (ch === '~' ? ' ice' : '');
                if (x === gx && y === gy) {
                    cell.classList.add('goal');
                    cell.innerHTML = GOAL_ICONS[c.goal] || GOAL_ICONS.gift;
                }
                if (ch === '*') {
                    cell.classList.add('has-star');
                    cell.innerHTML = STAR_SVG;
                }
                maze.appendChild(cell);
                cells.push(cell);
            }
        }

        /* padlock on the goal */
        const goalCell = cells[gy * W + gx];
        let lockEl = null;
        if (locked) {
            goalCell.classList.add('locked');
            lockEl = document.createElement('span');
            lockEl.className = 'lock';
            lockEl.innerHTML = LOCK_SVG;
            goalCell.appendChild(lockEl);
        }

        /* the player: the walking chibi, or a placeholder dot */
        const player = document.createElement('div');
        player.className = 'player';
        const walkImg = poseImage(recipient, 'walking');
        const successImg = poseImage(recipient, 'success');   // loads in the background, ready for the win
        if (walkImg) {
            walkImg.addEventListener('error', () => {
                console.warn(`Walking image not found: ${walkImg.getAttribute('src')}`);
                walkImg.remove();
                player.classList.add('placeholder');
            });
            player.appendChild(walkImg);
        } else {
            player.classList.add('placeholder');
        }
        maze.appendChild(player);

        area.appendChild(maze);
        area.appendChild(buildDpad());

                /* the spirit animal follows one tile behind */
        const animal = recipient.animal;
        let pet = null;
        if (animal && (animal.image || animal.emoji)) {
            pet = document.createElement('div');
            pet.className = 'pet';
            pet.setAttribute('aria-hidden', 'true');
            if (animal.image) {
                const im = document.createElement('img');
                im.src = animal.image;
                im.alt = '';
                im.addEventListener('error', () => { im.remove(); pet.textContent = animal.emoji || ''; });
                pet.appendChild(im);
            } else {
                pet.textContent = animal.emoji;
            }
            maze.appendChild(pet);
        }
        const placePet = (x, y) => {
            if (!pet) return;
            pet.style.setProperty('--px', x);
            pet.style.setProperty('--py', y);
        };
        placePet(px, py);

        const place = () => {
            player.style.setProperty('--x', px);
            player.style.setProperty('--y', py);
        };

        /* ---- lantern / fog of war ---- */
        const seen = new Array(W * H).fill(false);

        function updateFog() {
            if (!fogOn || finished) return;
            for (let y = 0; y < H; y++) {
                for (let x = 0; x < W; x++) {
                    const i = y * W + x;
                    const d = Math.hypot(x - px, y - py);
                    const light = Math.max(0, Math.min(1, 1 - (d - FOG_FULL) / (FOG_EDGE - FOG_FULL)));
                    if (light > 0.55) seen[i] = true;                 // remember it
                    const level = Math.max(light, seen[i] ? SEEN_LEVEL : 0);
                    cells[i].style.setProperty('--l', level.toFixed(2));
                }
            }
        }

        /* ---- state ---- */
        let finished = false;
        let sliding = false;
        let collected = 0;
        let msgTimer = null;
        let t0 = null;          // stopwatch starts on the first move
        let steps = 0;
        let hints = 0;

        place();
        updateFog();

        /* ---- feedback line ---- */
        function say(text, ok = false, ms = 2800) {
            const f = $('puzzleFeedback');
            f.textContent = text;
            f.className = 'puzzle-feedback' + (ok ? ' ok' : '');
            clearTimeout(msgTimer);
            if (ms) msgTimer = setTimeout(() => {
                if (finished) return;
                f.textContent = '';
                f.className = 'puzzle-feedback';
            }, ms);
        }

        /* ---- footprints ---- */
        let foot = 1;
        function leavePrint(x, y, dir) {
            const cell = cells[y * W + x];
            foot = -foot;                                       // alternate left / right
            const p = document.createElement('i');
            p.className = 'print';
            p.style.setProperty('--a', ANGLE[dir] + 'deg');
            p.style.setProperty('--o', foot * 85);              // sideways offset
            p.style.setProperty('--t', foot * 7 + 'deg');       // slight toe-out
            p.innerHTML = PRINT_SVG;
            cell.appendChild(p);
            const all = cell.querySelectorAll('.print');
            if (all.length > 3) all[0].remove();                // keep tiles tidy
        }

        /* ---- stars + unlocking the goal ---- */
        function collect(x, y) {
            const cell = cells[y * W + x];
            if (!cell.classList.contains('has-star')) return;
            cell.classList.remove('has-star');
            const icon = cell.querySelector('.star-icon');
            if (icon) {
                icon.classList.add('taken');
                setTimeout(() => icon.remove(), 500);
            }
            collected++;
            if (starCountEl) {
                const box = starCountEl.parentElement;
                starCountEl.textContent = collected;
                box.classList.remove('bump');
                void box.offsetWidth;                           // restart the animation
                box.classList.add('bump');
            }

                        if (window.Sound) Sound.chime(collected, totalStars);
            showMemoryToast(collected, totalStars, notes[collected - 1]);
            if (collected === totalStars) unlock();
        }

               function unlock() {
            if (window.Sound) Sound.unlock();
            locked = false;
            goalCell.classList.remove('locked');
            goalCell.classList.add('unlocked');
            if (lockEl) {
                lockEl.classList.add('open');
                setTimeout(() => lockEl && lockEl.remove(), 500);
            }
            if (starCountEl) starCountEl.parentElement.classList.add('done');
            seen[gy * W + gx] = true;                           // reveal the goal through the fog
            updateFog();
            say(`All stars found! The ${goalName} is unlocked.`, true, 3600);
        }

               function bumpLockedGoal() {
            if (window.Sound) Sound.locked();
            goalCell.classList.remove('nope');
            void goalCell.offsetWidth;
            goalCell.classList.add('nope');
            const left = totalStars - collected;
            say(`The ${goalName} is locked. Find ${left === 1 ? 'the last star' : `all ${left} remaining stars`} first!`);
        }

        /* ---- movement ---- */
        // move onto a tile: footprint, fog, stars, goal
        function arrive(x, y, dir) {
            if (t0 === null) t0 = performance.now();
            steps++;

            if (dir === 'left')  player.classList.add('face-left');
            if (dir === 'right') player.classList.remove('face-left');

            const isGoal = x === gx && y === gy;
                        if (!isIce(x, y) && !isGoal) {
                leavePrint(x, y, dir);
                if (window.Sound) Sound.step();
            }
            placePet(px, py);                  // the animal steps into the tile you just left
            px = x; py = y;
            place();
            updateFog();
            collect(px, py);
            if (isGoal) win();
        }

        // keep sliding in the same direction while on ice
                function slide(dx, dy, dir) {
            if (window.Sound) Sound.slide();
            sliding = true;
            maze.classList.add('sliding');
            const timer = setInterval(() => {
                const nx = px + dx, ny = py + dy;
                if (finished || !canEnter(nx, ny)) return stop();
                arrive(nx, ny, dir);
                if (finished || !isIce(px, py)) stop();
            }, SLIDE_MS);
            function stop() {
                clearInterval(timer);
                sliding = false;
                maze.classList.remove('sliding');
            }
        }

        function step(dir) {
            if (finished || sliding) return false;
            const [dx, dy] = DIRS[dir];
            const nx = px + dx, ny = py + dy;
            if (isOpen(nx, ny) && isLockedGoal(nx, ny)) { bumpLockedGoal(); return false; }
            if (!canEnter(nx, ny)) return false;
            arrive(nx, ny, dir);
            if (!finished && isIce(px, py)) slide(dx, dy, dir);
            return true;
        }

        // swipe = run until a junction, dead end or the goal
        function run(dir) {
            if (finished || sliding) return;
            let moved = false;
            const timer = setInterval(() => {
                if (sliding) return;                       // wait for the ice slide to end
                if (finished) { clearInterval(timer); return; }

                if (moved) {
                    const [dx, dy] = DIRS[dir];
                    let exits = 0;
                    Object.values(DIRS).forEach(([ex, ey]) => {
                        if (ex === -dx && ey === -dy) return;
                        if (canEnter(px + ex, py + ey)) exits++;
                    });
                    if (exits !== 1) { clearInterval(timer); return; }
                }

                moved = step(dir);
                if (!moved) clearInterval(timer);
            }, 70);
        }

        /* ---- keyboard ---- */
        const keyMap = {
            ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
            w: 'up', s: 'down', a: 'left', d: 'right',
            W: 'up', S: 'down', A: 'left', D: 'right'
        };
        function onKey(e) {
            const dir = keyMap[e.key];
            if (!dir) return;
            e.preventDefault();
            step(dir);
        }
        document.addEventListener('keydown', onKey);

        /* ---- on-screen d-pad (touch devices) ---- */
        area.querySelectorAll('[data-dir]').forEach(btn => {
            let hold = null;
            const go = () => step(btn.dataset.dir);
            btn.addEventListener('pointerdown', e => {
                e.preventDefault();
                go();
                hold = setInterval(go, 180);        // hold to keep walking
            });
            ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev =>
                btn.addEventListener(ev, () => { clearInterval(hold); hold = null; }));
        });

        /* ---- swipe on the maze ---- */
        let sx = 0, sy = 0;
        maze.addEventListener('touchstart', e => {
            sx = e.touches[0].clientX;
            sy = e.touches[0].clientY;
        }, { passive: true });
        maze.addEventListener('touchend', e => {
            const t = e.changedTouches[0];
            const dx = t.clientX - sx, dy = t.clientY - sy;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
            run(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
        }, { passive: true });

        /* ---- hint: light the route to the nearest star (or the goal once unlocked) ---- */
        const hintBtn = $('hintBtn');
        hintBtn.hidden = false;
        hintBtn.textContent = 'Show me the way';
        hintBtn.onclick = () => {
            if (finished) return;
            hints++;
            const path = findPath(px, py);
            path.forEach(([x, y]) => cells[y * W + x].classList.add('hint'));
            setTimeout(() => cells.forEach(cl => cl.classList.remove('hint')), 2200);
        };

        const isTarget = (x, y) =>
            locked ? cells[y * W + x].classList.contains('has-star')
                   : (x === gx && y === gy);

        // tiles you pass through when you move from (x, y) in a direction,
        // following the same rules as step() + slide()
        function trace(x, y, dx, dy) {
            const out = [];
            let cx = x, cy = y;
            if (!canEnter(cx + dx, cy + dy)) return out;
            do {
                cx += dx; cy += dy;
                out.push([cx, cy]);
            } while (isIce(cx, cy) && canEnter(cx + dx, cy + dy));
            return out;
        }

        // breadth-first search over the places you can come to rest
        function findPath(fromX, fromY) {
            const key = (x, y) => y * W + x;
            const prev = new Map([[key(fromX, fromY), null]]);
            const queue = [[fromX, fromY]];
            while (queue.length) {
                const [x, y] = queue.shift();
                for (const [dx, dy] of Object.values(DIRS)) {
                    const t = trace(x, y, dx, dy);
                    if (!t.length) continue;

                    const hit = t.findIndex(([cx, cy]) => isTarget(cx, cy));
                    if (hit >= 0) {
                        const out = t.slice(0, hit + 1);
                        let entry = prev.get(key(x, y));
                        while (entry) {
                            out.push(...entry.cells);
                            entry = prev.get(key(entry.from[0], entry.from[1]));
                        }
                        return out;
                    }

                    const [ex, ey] = t[t.length - 1];
                    if (prev.has(key(ex, ey))) continue;
                    prev.set(key(ex, ey), { from: [x, y], cells: t });
                    queue.push([ex, ey]);
                }
            }
            return [];
        }

        /* ---- success ---- */
        function win() {
            finished = true;
                       clearTimeout(msgTimer);
            if (window.Sound) Sound.win();
            document.removeEventListener('keydown', onKey);
            $('hintBtn').hidden = true;

            if (successImg) {
                const swap = () => {
                    player.innerHTML = '';
                    player.appendChild(successImg);
                    player.classList.remove('placeholder');
                };
                if (successImg.complete && successImg.naturalWidth) swap();
                else successImg.addEventListener('load', swap, { once: true });
            }
                        if (pet) pet.classList.add('cheer');
            player.classList.add('won');
            goalCell.classList.add('reached');

            /* lift the fog: light the whole maze in a ripple out from the goal */
            if (fogOn) {
                maze.classList.add('revealed');
                cells.forEach((cell, i) => {
                    const x = i % W, y = Math.floor(i / W);
                    const d = Math.hypot(x - gx, y - gy);
                    cell.style.transitionDuration = '.6s';
                    cell.style.transitionDelay = Math.round(d * 60) + 'ms';
                    cell.style.setProperty('--l', 1);
                });
            }

            const feedback = $('puzzleFeedback');
            feedback.textContent = 'You made it!';
            feedback.className = 'puzzle-feedback ok';

            const seconds = t0 === null ? 0 : Math.max(1, Math.round((performance.now() - t0) / 1000));
            document.dispatchEvent(new CustomEvent('puzzle:solved', {
                detail: {
                    recipient,
                    result: {
                        seconds,
                        steps,
                        stars: collected,
                        totalStars,
                        hints,
                        par: Math.round(Math.max(60, openCells * 1.1)),   // "fast" is under this many seconds
                        memories: notes.slice(0, collected)
                    }
                }
            }));
        }
    }

    function buildDpad() {
        const pad = document.createElement('div');
        pad.className = 'dpad';
        pad.innerHTML =
            '<button type="button" data-dir="up"    aria-label="Move up">&#9650;</button>' +
            '<button type="button" data-dir="left"  aria-label="Move left">&#9664;</button>' +
            '<button type="button" data-dir="right" aria-label="Move right">&#9654;</button>' +
            '<button type="button" data-dir="down"  aria-label="Move down">&#9660;</button>';
        return pad;
    }

    return { show };
})();