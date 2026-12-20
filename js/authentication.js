/* =========================================================
   AUTHENTICATION
   Everything to do with the secret code lives here:
   - finding which recipient owns a code
   - building and handling the code boxes
   - success / error feedback
   On success it fires a "recipient:unlocked" event, and
   main.js (or the puzzle stage) listens for it.
   Needs recipients.js to be loaded first.
   ========================================================= */
(() => {
    'use strict';

    /* ---------- 1. Recipient lookup ---------- */
    const normalise = s => String(s).replace(/[^a-z0-9]/gi, '').toUpperCase();

    // sanity checks while you're building (see the browser console)
    const seen = new Set();
    const lengths = new Set();
    RECIPIENTS.forEach(r => {
        const c = normalise(r.secretCode);
        if (seen.has(c)) console.warn(`Duplicate secret code for ${r.id}`);
        seen.add(c);
        lengths.add(c.length);
    });
    if (lengths.size > 1) console.warn('Secret codes have different lengths. Make them all the same.');

    const CODE_LENGTH = Math.max(...lengths);

    // returns the recipient (without their code) or null
    function findByCode(input) {
        const c = normalise(input);
        const match = RECIPIENTS.find(r => normalise(r.secretCode) === c);
        if (!match) return null;
        const { secretCode, ...safe } = match;
        return safe;
    }

    /* ---------- 2. Code boxes ---------- */
    const row  = document.getElementById('codeRow');
    const msg  = document.getElementById('codeMessage');
    const form = document.getElementById('codeForm');
    if (!row) return;                       // not on the welcome page

    for (let i = 0; i < CODE_LENGTH; i++) {
        const input = document.createElement('input');
        input.type = 'text';
        input.maxLength = 1;
        input.inputMode = 'text';
        input.autocapitalize = 'characters';
        input.autocomplete = 'off';
        input.setAttribute('aria-label', `Character ${i + 1} of ${CODE_LENGTH}`);
        row.appendChild(input);
    }
    const boxes = [...row.querySelectorAll('input')];

    const getCode = () => boxes.map(b => b.value).join('').toUpperCase();

    function reset() {
        boxes.forEach(b => { b.value = ''; b.classList.remove('filled'); });
        row.classList.remove('error', 'ok');
        boxes[0].focus();
    }

    /* ---------- 3. Checking the code ---------- */
    function check() {
        const recipient = findByCode(getCode());

        if (recipient) {
            window.currentRecipient = recipient;       // the one profile for this visit
            boxes.forEach(b => b.disabled = true);
            row.classList.add('ok');
            msg.textContent = `Welcome, ${recipient.displayName}!`;
            msg.className = 'code-message ok';
            document.dispatchEvent(new CustomEvent('recipient:unlocked', { detail: recipient }));
        } else {
            row.classList.add('error');
            msg.textContent = "That doesn't look right. Try again!";
            msg.className = 'code-message';
            setTimeout(() => { msg.textContent = ''; reset(); }, 900);
        }
    }

    /* ---------- 4. Typing, deleting, arrows, paste ---------- */
    boxes.forEach((box, i) => {
        box.addEventListener('input', () => {
            box.value = box.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
            box.classList.toggle('filled', !!box.value);
            if (box.value && i < boxes.length - 1) boxes[i + 1].focus();
            if (boxes.every(b => b.value)) check();
        });

        box.addEventListener('keydown', e => {
            if (e.key === 'Backspace' && !box.value && i > 0) {
                boxes[i - 1].value = '';
                boxes[i - 1].classList.remove('filled');
                boxes[i - 1].focus();
            }
            if (e.key === 'ArrowLeft'  && i > 0)                boxes[i - 1].focus();
            if (e.key === 'ArrowRight' && i < boxes.length - 1) boxes[i + 1].focus();
        });

        box.addEventListener('focus', () => box.select());
    });

    row.addEventListener('paste', e => {
        e.preventDefault();
        const text = normalise(e.clipboardData.getData('text') || '').slice(0, boxes.length);
        [...text].forEach((ch, i) => { boxes[i].value = ch; boxes[i].classList.add('filled'); });
        (boxes[text.length] || boxes[boxes.length - 1]).focus();
        if (text.length === boxes.length) check();
    });

    form.addEventListener('submit', e => e.preventDefault());
    boxes[0].focus();
})();