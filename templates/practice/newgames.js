// ========== 音程微偏差、音高排序、旋律找错：出题 ==========
// 为偏移留出一个半音的边距，不让音域边界泄露题目的答案。
const EXTRA_INTERVAL_NAMES = { 5: '纯四度', 7: '纯五度', 12: '纯八度' };
function extraInteger(low, high) {
    return low + Math.floor(Math.random() * (high - low + 1));
}
function extraPick(values) {
    return values[extraInteger(0, values.length - 1)];
}
function extraShuffle(values) {
    for (let i = values.length - 1; i > 0; i--) {
        const k = extraInteger(0, i);
        [values[i], values[k]] = [values[k], values[i]];
    }
    return values;
}

function makeDeviation(range, semitones, up, cents) {
    if (!range.valid || range.high - range.low < semitones + 1) return null;
    const sign = up ? 1 : -1;
    const root = up ? extraInteger(range.low, range.high - semitones - 1)
        : extraInteger(range.low + semitones + 1, range.high);
    const target = root + sign * semitones;
    // 下行时也按落音相对于目标的高低判分，不用音程宽窄反推方向。
    const offset = extraPick([-cents, 0, cents]);
    const label = (up ? '上行' : '下行') + EXTRA_INTERVAL_NAMES[semitones];
    return {
        root, target, offset, label, span: Math.abs(sign * semitones * 100 + offset),
        answer: Math.sign(offset), difficulty: label + ' · ' + cents + ' 音分'
    };
}

function makeSort(range, count, gap) {
    if (!range.valid) return null;
    const cards = [];
    if (gap) {
        const slack = 100 - gap * (count - 1);
        if (slack < 0 || range.high - range.low < 2) return null;
        const midi = extraInteger(range.low + 1, range.high - 1);
        // 将剩余空间随机分配，严格保证最小间距；不做可能卡住的重复抽样。
        const positions = Array.from({ length: count }, () => extraInteger(0, slack)).sort((a, b) => a - b);
        for (let i = 0; i < count; i++) {
            cards.push({ midi, cents: positions[i] + i * gap - 50 });
        }
    } else {
        if (range.high - range.low + 1 < count) return null;
        const keys = Array.from({ length: range.high - range.low + 1 }, (_, i) => range.low + i);
        for (const midi of extraShuffle(keys).slice(0, count)) cards.push({ midi, cents: 0 });
    }
    extraShuffle(cards);
    cards.forEach((c, i) => { c.id = 'ABCDE'[i]; });
    const answer = cards.slice().sort((a, b) => a.midi - b.midi || a.cents - b.cents);
    return { cards, answer, difficulty: count + ' 张 · ' + (gap ? '最小间距 ' + gap + ' 音分' : '不同琴键') };
}

// 短句以主音收尾，用五声音阶里的级进、三度和小跳构造前后呼应的动机。
// 每个音都留出微调空间。窄音域时，保留三音动机。
function makeDetect(range, length, speed, cents, blind) {
    const width = range.high - range.low - 2;
    if (!range.valid || width < 4) return null;
    const scales = [[0, 2, 4, 7, 9], [0, 3, 5, 7, 10]].filter(s => s[2] <= width);
    const steps = extraPick(scales).filter(step => step <= width);
    const motifs = [[0, 1, 2], [0, 2, 1], [2, 1, 0]];
    if (steps.length >= 4) motifs.push([0, 2, 3], [0, 1, 3], [3, 2, 1], [2, 3, 2]);
    if (steps.length >= 5) motifs.push([2, 3, 4], [4, 3, 2], [3, 4, 3]);
    const degrees = [];
    while (degrees.length < length - 2) {
        const last = degrees[degrees.length - 1];
        const candidates = motifs.filter(m => last == null || (m[0] !== last && Math.abs(m[0] - last) <= 2));
        const motif = extraPick(candidates);
        degrees.push(...motif.slice(0, length - 2 - degrees.length));
    }
    degrees.push(degrees[degrees.length - 1] >= 3 ? 2 : degrees[degrees.length - 1] === 1 ? 2 : 1, 0);
    const base = extraInteger(range.low + 1, range.high - 1 - steps[Math.max(...degrees)]);
    const notes = degrees.map(degree => base + steps[degree]);
    const answer = Math.random() < 0.25 ? -1 : extraInteger(0, length - 1);
    const offset = answer < 0 ? 0 : extraPick([-cents, cents]);
    const tempo = { 380: '快速', 550: '中速', 760: '慢速' }[speed];
    return { notes, answer, offset, speed, blind, difficulty: (blind ? '盲听' : '对照') +
        '找错 · ' + length + ' 音 · ' + cents + ' 音分 · ' + tempo };
}

// ========== 三项练习的交互与播放 ==========
const extraGame = {
    mode: '', round: null, playing: false, sources: new Set(), token: 0,
    timer: null, drag: null, ready: false, skipClick: false,
};
const extraEl = id => document.getElementById('extra' + id);
const extraLayer = () => VELOCITY_LAYERS.includes('mf') ? 'mf' : VELOCITY_LAYERS[0];
const extraOffset = n => n === 0 ? '准确' : '偏' + (n > 0 ? '高 ' : '低 ') + Math.abs(n) + ' 音分';

function extraFeedback(text, kind = '') {
    extraEl('Feedback').textContent = text;
    extraEl('Feedback').className = kind;
}

function refreshExtraStats() {
    const { correct, total, streak } = getPracticeStats(extraGame.mode);
    extraEl('Stats').textContent = '答对 ' + correct + ' / ' + total + '　·　连对 ' + streak + ' 题';
    extraEl('Reset').disabled = !total;
}

function stopExtraAudio() {
    clearTimeout(extraGame.timer);
    extraGame.timer = null;
    extraGame.token++;
    extraGame.playing = false;
    for (const source of extraGame.sources) {
        try { source.stop(); } catch (_) {}
    }
    extraGame.sources.clear();
    extraEl('Answers').querySelectorAll('.is-sounding').forEach(el => el.classList.remove('is-sounding'));
}

function extraTone(midi, duration, cents) {
    const played = playNote(midi, duration, true, extraLayer(), cents, true);
    if (!played) return false;
    extraGame.sources.add(played.source);
    played.source.addEventListener('ended', () => extraGame.sources.delete(played.source), {once:true});
    return true;
}

function syncExtraActions() {
    const { round: q, playing } = extraGame;
    const sort = extraGame.mode === 'sort';
    const completed = q && q.done;
    extraEl('Next').textContent = !q ? (sort ? '抽取卡片' : '开始练习') : completed ? '下一题' : '换一题';
    extraEl('Listen').hidden = !q || sort;
    extraEl('Stop').hidden = !playing;
    extraEl('Reference').hidden = !q || !q.notes || (q.blind && !completed);
    extraEl('Replay').textContent = q && q.notes ? '▶ 待判断句' : '▶ 重听';
    extraEl('Replay').disabled = playing;
    extraEl('Reference').disabled = playing;
    extraEl('Arrange').hidden = !sort || !q || completed;
    if (!q) return;
    const choices = extraEl('Answers').children;
    if (sort) {
        const selected = q.cards.findIndex(card => card.id === q.selected);
        extraEl('Left').disabled = selected <= 0;
        extraEl('Right').disabled = selected < 0 || selected === q.cards.length - 1;
        extraEl('Submit').disabled = completed || q.heard.size !== q.cards.length;
        for (const el of choices) {
            const active = el.dataset.answer === q.selected;
            el.classList.toggle('selected', active && !completed);
            el.classList.toggle('movable', !completed);
            el.setAttribute('aria-pressed', String(active));
        }
    } else {
        for (const el of choices) el.disabled = !q.heard || completed || playing;
    }
}

function playExtraSequence(kind) {
    const q = extraGame.round;
    if (!q || q.cards || (kind === 'reference' && q.blind && !q.done)) return;
    stopExtraAudio();
    const token = extraGame.token;
    const eventList = [];
    if (q.notes) {
        for (const reference of (kind === 'pair' ? [true, false] : [kind === 'reference'])) {
            q.notes.forEach((midi, i) => eventList.push({
                midi, i, reference, offset: !reference && i === q.answer ? q.offset : 0,
                pause: q.speed + (reference && i === q.notes.length - 1 && kind === 'pair' ? 450 : 0)
            }));
        }
    } else {
        eventList.push({ midi:q.root, offset:0, pause:820 }, { midi:q.target, offset:q.offset, pause:820 });
    }
    extraGame.playing = true;
    syncExtraActions();
    const choices = extraEl('Answers').children;
    function advance(i) {
        if (token !== extraGame.token) return;
        if (i === eventList.length) {
            if (kind !== 'reference') q.heard = true;
            stopExtraAudio();
            syncExtraActions();
            if (q.done) extraFeedback(q.message, q.correct ? 'hit' : 'miss');
            else extraFeedback(q.heard ? '请选择答案，也可以再听一次。' : '请继续听待判断句。');
            return;
        }
        const note = eventList[i];
        const step = q.notes ? q.speed : 820;
        if (!extraTone(note.midi, (step - 50) / 1000, note.offset)) {
            stopExtraAudio();
            syncExtraActions();
            extraFeedback('采样未能播放。重试加载后，可在本题重新试听。', 'miss');
            return;
        }
        if (q.notes) {
            for (let j = 0; j < choices.length; j++) choices[j].classList.toggle('is-sounding', note.i === j);
            extraFeedback((note.reference ? '标准句' : '待判断句') + '　' + (note.i + 1) + ' / ' + q.notes.length);
        } else {
            extraFeedback(i === 0 ? '正在播放起始音…' : '正在播放第二音…');
        }
        extraGame.timer = setTimeout(() => advance(i + 1), note.pause);
    }
    advance(0);
}

function extraChoices(items) {
    const isSort = extraGame.mode === 'sort';
    extraEl('Answers').replaceChildren(...items.map(([id, label]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.answer = id;
        button.textContent = label;
        if (isSort) {
            button.className = 'extra-card';
            button.setAttribute('aria-label', '试听并选择卡片 ' + label);
        } else if (String(id) === '-1' && extraGame.mode === 'detect') {
            button.className = 'extra-clean';
        }
        return button;
    }));
}

function clearExtraRound() {
    stopExtraAudio();
    extraGame.round = null;
    extraGame.drag = null;
    extraGame.skipClick = false;
    extraEl('Chart').hidden = true;
    extraEl('Chart').replaceChildren();
    extraEl('Answers').replaceChildren();
    extraFeedback('');
    syncExtraActions();
}

function extraSettingsChanged() {
    clearExtraRound();
    const range = readGameRange();
    const mode = extraGame.mode;
    const counts = Number(extraEl('Count').value);
    const gap = extraEl('Gap');
    // 排序张数改变时同步收紧可选间距，避免无法生成的参数组合。
    for (const option of gap.options) option.disabled = Number(option.value) * (counts - 1) > 100;
    if (gap.selectedOptions[0]?.disabled) gap.value = '20';
    const blind = extraEl('DetectMode').value === 'blind';
    for (const button of extraEl('DetectTabs').querySelectorAll('button')) {
        const active = button.dataset.detect === extraEl('DetectMode').value;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
    }
    const required = mode === 'detect' ? 6 : mode === 'sort'
        ? (Number(gap.value) ? 2 : counts - 1) : Number(extraEl('Interval').value) + 1;
    extraEl('Next').disabled = !range.valid || range.high - range.low < required;
    extraEl('Range').textContent = range.valid ? gameNoteName(range.low) + ' 至 ' + gameNoteName(range.high) : '';
    const instructions = {
        deviation: '先看目标音程。请判断第二个音比目标偏高、偏低，还是准确。',
        sort: '点字母试听，把卡片从低到高排好。听过全部卡片后可以确认。',
        detect: (blind ? '只听待判断句。' : '先听标准句，再听待判断句。') + '选出走调的位置，或选“全准”。'
    };
    extraEl('Prompt').textContent = instructions[mode];
    if (extraEl('Next').disabled) {
        extraFeedback('当前设置需要音域跨度至少 ' + required + ' 个半音。请在音感训练中扩大音域，或更换设置。', 'miss');
    }
}

function extraNewQuestion() {
    const mode = extraGame.mode;
    if (!mode) return;
    extraSettingsChanged();
    if (extraEl('Next').disabled) return;
    const range = readGameRange();
    const number = id => Number(extraEl(id).value);
    let q;
    if (mode === 'sort') {
        q = makeSort(range, number('Count'), number('Gap'));
    } else if (mode === 'deviation') {
        q = makeDeviation(range, number('Interval'), extraEl('Direction').value === 'up', number('Deviation'));
    } else {
        q = makeDetect(range, number('Length'), number('Speed'), number('Drift'), extraEl('DetectMode').value === 'blind');
    }
    if (!q) return;
    Object.assign(q, { done:false, replay:false, heard: q.cards ? new Set() : false });
    extraGame.round = q;
    if (q.cards) {
        extraEl('Prompt').textContent = '从低到高排列。点字母试听，拖动卡片或点箭头换位。';
        extraChoices(q.cards.map(c => [c.id, c.id]));
        syncExtraActions();
        extraFeedback('需要听完全部 ' + q.cards.length + ' 张卡片才能提交。');
    } else if (q.notes) {
        extraEl('Prompt').textContent = '待判断的旋律里，哪个音走调了？';
        extraChoices([...q.notes.map((_, i) => [i, String(i + 1)]), [-1, '全准']]);
        playExtraSequence(q.blind ? 'trial' : 'pair');
    } else {
        extraEl('Prompt').textContent = '从 ' + gameNoteName(q.root) + ' ' + q.label + '，第二个音相对目标音如何？';
        extraChoices([[-1, '偏低'], [0, '准确'], [1, '偏高']]);
        playExtraSequence('trial');
    }
}

function showDetectContour(q) {
    const chart = extraEl('Chart');
    const min = Math.min(...q.notes);
    const span = Math.max(...q.notes) - min;
    chart.style.gridTemplateColumns = 'repeat(auto-fit, minmax(min(50px, 18%), 1fr))';
    q.notes.forEach((note, i) => {
        const column = document.createElement('div');
        column.className = 'extra-column';
        const track = document.createElement('div');
        track.className = 'extra-track';
        const y = 62 - 46 * (note - min) / span;
        const mark = document.createElement('i');
        mark.style.top = y + 'px';
        track.appendChild(mark);
        column.append(String(i + 1), track, gameNoteName(note));
        if (i === q.answer) {
            const off = document.createElement('i');
            off.className = 'off';
            off.style.top = (y - 13 * Math.sign(q.offset)) + 'px';
            track.appendChild(off);
            column.classList.add('extra-delta');
        }
        chart.appendChild(column);
    });
    chart.hidden = false;
}

function submitExtra(choice) {
    const { mode, round: q, playing } = extraGame;
    if (!q || q.done || playing || !q.heard || (q.cards && q.heard.size !== q.cards.length)) return;
    q.done = true;
    q.correct = q.cards ? q.cards.every((c, i) => c.id === q.answer[i].id) : choice === q.answer;
    stopExtraAudio();
    const choices = extraEl('Answers').children;
    for (let i = 0; i < choices.length; i++) {
        const el = choices[i];
        const hit = q.cards ? el.dataset.answer === q.answer[i].id : Number(el.dataset.answer) === q.answer;
        el.classList.toggle('hit', hit);
        el.classList.toggle('miss', !hit && (q.cards || Number(el.dataset.answer) === choice));
    }
    let detail;
    if (q.cards) {
        const sequence = q.answer.map(c => c.id).join(' → ');
        const tuning = q.answer.map(c => c.id + '　' + gameNoteName(c.midi) +
            (c.cents ? ' ' + (c.cents > 0 ? '+' : '') + c.cents + ' 音分' : '')).join('，');
        detail = '从低到高为 ' + sequence + '。\n' + tuning + '。点字母可复听。';
    } else if (q.notes) {
        showDetectContour(q);
        detail = q.answer < 0 ? '这一句全准。' : '第 ' + (q.answer + 1) + ' 音' + extraOffset(q.offset) +
            '，目标为 ' + gameNoteName(q.notes[q.answer]) + '。红线放大了偏差，绿线表示标准句。';
    } else {
        detail = '第二音' + extraOffset(q.offset) + '。目标为 ' + gameNoteName(q.target) +
            '，实际' + (q.target > q.root ? '上行 ' : '下行 ') + q.span + ' 音分。';
    }
    q.message = (q.correct ? '答对了！' : '再试试。') + detail;
    extraFeedback(q.message, q.correct ? 'hit' : 'miss');
    logPractice(mode, q.correct, {
        difficulty: q.difficulty, velocity: extraLayer(), replay: q.replay, offset: q.offset
    });
    syncExtraActions();
    refreshExtraStats();
}

function selectExtraCard(id) {
    const q = extraGame.round;
    if (!q?.cards) return;
    const card = q.cards.find(c => c.id === id);
    if (!card) return;
    stopExtraAudio();
    if (!extraTone(card.midi, 1.4, card.cents)) {
        extraFeedback('这个音没有播放成功。请先重试加载，再试听卡片。', 'miss');
        return;
    }
    if (q.done) {
        extraFeedback(q.message, q.correct ? 'hit' : 'miss');
        return;
    }
    q.replay ||= q.heard.has(id);
    q.heard.add(id);
    q.selected = id;
    syncExtraActions();
    extraFeedback('已选 ' + id + '，已听 ' + q.heard.size + ' / ' + q.cards.length + ' 张。');
}

function reorderExtraCard(index) {
    const q = extraGame.round;
    if (!q?.cards || q.done || index < 0 || index >= q.cards.length) return;
    const from = q.cards.findIndex(c => c.id === q.selected);
    if (from < 0 || index === from) return;
    q.cards.splice(index, 0, q.cards.splice(from, 1)[0]);
    extraChoices(q.cards.map(c => [c.id, c.id]));
    syncExtraActions();
    extraFeedback('已将 ' + q.selected + ' 移至第 ' + (index + 1) + ' 位。');
}

function shiftExtraCard(delta) {
    const q = extraGame.round;
    if (q?.cards) reorderExtraCard(q.cards.findIndex(c => c.id === q.selected) + delta);
}

// 横向拖卡。纵向手势留给页面滚动，窄屏和键盘用户也可以改用左右按钮。
function setupExtraDrags(answers) {
    answers.addEventListener('pointerdown', event => {
        extraGame.skipClick = false;
        const button = event.target.closest('.extra-card.movable');
        if (!button || !event.isPrimary || event.button !== 0) return;
        extraGame.drag = { id: event.pointerId, button, x: event.clientX, over: null };
        button.setPointerCapture(event.pointerId);
    });
    answers.addEventListener('pointermove', event => {
        const drag = extraGame.drag;
        if (!drag || drag.id !== event.pointerId || Math.abs(event.clientX - drag.x) < 6 && !drag.active) return;
        drag.active = true;
        drag.button.classList.add('moving');
        drag.over?.classList.remove('drop-here');
        drag.over = document.elementFromPoint(event.clientX, event.clientY)?.closest('.extra-card.movable');
        if (drag.over && drag.over !== drag.button) drag.over.classList.add('drop-here');
    });
    function finishDrag(event) {
        const drag = extraGame.drag;
        if (!drag || drag.id !== event.pointerId) return;
        extraGame.drag = null;
        drag.button.classList.remove('moving');
        drag.over?.classList.remove('drop-here');
        if (event.type !== 'pointerup' || !drag.active) return;
        extraGame.skipClick = true;
        if (drag.over && drag.over !== drag.button) {
            extraGame.round.selected = drag.button.dataset.answer;
            reorderExtraCard([...answers.children].indexOf(drag.over));
        }
    }
    answers.addEventListener('pointerup', finishDrag);
    answers.addEventListener('pointercancel', finishDrag);
    answers.addEventListener('lostpointercapture', finishDrag);
}

function setupExtra() {
    const answers = extraEl('Answers');
    setupExtraDrags(answers);
    answers.addEventListener('click', e => {
        const button = e.target.closest('[data-answer]');
        if (!button || button.disabled || (extraGame.skipClick && e.detail)) return;
        if (extraGame.mode === 'sort') selectExtraCard(button.dataset.answer);
        else submitExtra(Number(button.dataset.answer));
    });
    extraEl('Next').addEventListener('click', extraNewQuestion);
    extraEl('Left').addEventListener('click', () => shiftExtraCard(-1));
    extraEl('Right').addEventListener('click', () => shiftExtraCard(1));
    extraEl('Submit').addEventListener('click', () => submitExtra());
    function listen(kind) {
        const q = extraGame.round;
        if (!q || q.cards || extraGame.playing) return;
        if (!q.done) q.replay = true;
        playExtraSequence(kind);
    }
    extraEl('Replay').addEventListener('click', () => listen('trial'));
    extraEl('Reference').addEventListener('click', () => listen('reference'));
    extraEl('Stop').addEventListener('click', () => {
        stopExtraAudio();
        syncExtraActions();
        extraFeedback('已停止。可重听或换一题。');
    });
    extraEl('Reset').addEventListener('click', () => {
        if (resetPractice(extraGame.mode)) resetExtra(extraGame.mode);
    });
    extraEl('Settings').addEventListener('change', () => {
        extraSettingsChanged();
        saveState();
    });
    extraEl('DetectTabs').addEventListener('click', e => {
        const button = e.target.closest('[data-detect]');
        if (!button || button.classList.contains('active')) return;
        extraEl('DetectMode').value = button.dataset.detect;
        extraSettingsChanged();
        saveState();
    });
}

function enterExtra(mode) {
    if (!['detect', 'deviation', 'sort'].includes(mode)) return;
    if (!extraGame.ready) {
        setupExtra();
        extraGame.ready = true;
    }
    extraGame.mode = mode;
    extraEl('Panel').hidden = false;
    extraEl('Title').textContent = { deviation:'音程微偏差', sort:'音高排序', detect:'旋律找错' }[mode];
    extraEl('DetectTabs').hidden = mode !== 'detect';
    for (const group of extraEl('Settings').querySelectorAll('[data-extra-mode]')) {
        group.hidden = group.dataset.extraMode !== mode;
    }
    extraSettingsChanged();
    refreshExtraStats();
}

function leaveExtra() {
    if (!extraGame.mode) return;
    clearExtraRound();
    extraEl('Panel').hidden = true;
    extraGame.mode = '';
}

function resetExtra(mode) {
    if (mode && extraGame.mode === mode) {
        extraSettingsChanged();
        refreshExtraStats();
    }
}

function handleExtraKey(e) {
    if (!extraGame.mode || e.altKey || e.ctrlKey || e.metaKey || e.repeat ||
        e.target?.isContentEditable || ['SELECT','INPUT','TEXTAREA'].includes(e.target?.tagName)) return;
    const q = extraGame.round;
    let control;
    if (e.code === 'KeyA') control = extraEl('Next');
    else if (e.code === 'KeyS' && q && !q.cards) control = extraEl('Replay');
    else if (e.code === 'ArrowLeft' && q?.cards) control = extraEl('Left');
    else if (e.code === 'ArrowRight' && q?.cards) control = extraEl('Right');
    else if (/^[1-9]$/.test(e.key)) control = extraEl('Answers').children[Number(e.key) - 1];
    if (control && !control.disabled) {
        e.preventDefault();
        control.click();
    }
}
