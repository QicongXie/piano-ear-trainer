// 每道题由练习模块在首次提交时写一次。旧版总分缺少逐题条件，不在此推算。
const JOURNAL_GAMES = {
    training: '单音听辨', direction: '音高判断（二选一）', ternary: '音高判断（三选一）', closer: '谁更准',
    tuning: '调准练习', melody: '听音接龙', sort: '音高排序', interval: '音程挑战',
    deviation: '音程微偏差', detect: '旋律找错', same: '旧版同异（归档）',
};
const JOURNAL_AXES = [
    ['音高识别', 'training'], ['微小音差', 'direction', 'ternary'], ['音准调整', 'tuning'],
    ['音高记忆', 'melody'], ['音程感知', 'deviation'], ['旋律音准', 'detect'],
];
const JOURNAL_LIMIT = 320;
const JOURNAL_WINDOW = 20;
let practiceLog = {};

function getPracticeLog() { return practiceLog; }

function getPracticeStats(game) {
    const { total = 0, correct = 0, streak = 0 } = practiceLog[game] || {};
    return { total, correct, streak };
}

function clearPracticeLog(game) { delete practiceLog[game]; }

function validJournalError(game, row) {
    if (game !== 'ternary') return row.error === undefined;
    if (row.offset === undefined || row.equal !== (row.offset === 0)) return false;
    if (row.ok) return row.error === undefined;
    return row.equal ? row.error === 'falseAlarm' : ['miss', 'reverse'].includes(row.error);
}

function validPracticeLog(data) {
    const record = v => v !== null && typeof v === 'object' && !Array.isArray(v);
    const count = v => Number.isSafeInteger(v) && v >= 0 && v < Number.MAX_SAFE_INTEGER;
    const text = (v, n) => typeof v === 'string' && v.length <= n && !/[\x00-\x1f<>]/.test(v);
    const keys = (v, allowed) => record(v) && Object.keys(v).every(k => allowed.includes(k));
    const rowKeys = ['t','ok','replay','lo','hi','d','v','hint','side','equal','residual','offset','error'];
    const validRow = r => keys(r, rowKeys) && count(r.t) && r.t <= 8640000000000000 &&
        typeof r.ok === 'boolean' && typeof r.replay === 'boolean' &&
        count(r.lo) && count(r.hi) && r.lo >= 21 && r.lo <= r.hi && r.hi <= 108 &&
        text(r.d, 64) && text(r.v, 12) && (r.hint === undefined || text(r.hint, 60)) &&
        (r.side === undefined || r.side === 'same' || r.side === 'opposite') &&
        (r.equal === undefined || typeof r.equal === 'boolean') &&
        (r.residual === undefined || (Number.isFinite(r.residual) && r.residual >= 0 && r.residual <= 100)) &&
        (r.offset === undefined || (Number.isFinite(r.offset) && Math.abs(r.offset) <= 100));
    return record(data) && Object.entries(data).every(([id, value]) => {
        if (!Object.hasOwn(JOURNAL_GAMES, id) || !keys(value, ['total','correct','streak','rows'])) return false;
        const { total, correct, streak, rows } = value;
        if (![total, correct, streak].every(count) || correct > total || streak > correct ||
            !Array.isArray(rows) || rows.length !== Math.min(total, JOURNAL_LIMIT) ||
            !rows.every(row => validRow(row) && validJournalError(id, row))) return false;
        const hits = rows.filter(r => r.ok).length;
        return hits <= correct && rows.length - hits <= total - correct &&
            rows.slice(rows.length - Math.min(rows.length, streak)).every(r => r.ok) &&
            (streak >= rows.length || !rows[rows.length - streak - 1].ok);
    });
}

function restorePracticeLog(data) {
    practiceLog = validPracticeLog(data) ? data : {};
}

function journalHints() {
    const read = id => document.getElementById(id)?.value || '';
    const ref = read('octaveRefMode');
    const label = { none:'无参考', chromatic:'半音阶', diatonic:'自然音阶', context:'窗口',
        tonic:'主音', standardA:'标准 A', interval:'音程参考' }[ref] || ref;
    const parts = [label, {none:'无提示', direction:'方向提示', distance:'距离提示'}[read('hintType')]];
    if (ref === 'context') parts.push(read('contextRange'));
    if (ref === 'interval') {
        const size = read('intervalType'), dir = read('intervalDirection');
        parts.push(size === 'random' ? '随机音程' : size + ' 半音',
            {up:'上行',down:'下行',both:'先上后下',random:'随机方向'}[dir]);
    }
    if (ref && ref !== 'none') parts.push(read('octaveSpeed') + 'ms');
    return parts.filter(Boolean).join(' · ');
}

function logPractice(game, correct, details = {}) {
    if (game === 'same' || !Object.hasOwn(JOURNAL_GAMES, game) || typeof correct !== 'boolean') return;
    const { low, high, valid } = readGameRange();
    if (!valid) return;
    const value = id => document.getElementById(id)?.value;
    const trim = (str, n) => String(str ?? '').replace(/[\x00-\x1f<>]/g, '').slice(0, n);
    const velocity = details.velocity || (value('velocityMode') === 'random' ? '随机力度' : value('velocityLevel'));
    const row = { t: Date.now(), ok: correct, replay: Boolean(details.replay),
        lo: low, hi: high, d: trim(details.difficulty, 64), v: trim(velocity, 12) };
    if (game === 'training') row.hint = trim(journalHints(), 60);
    if (details.side === 'same' || details.side === 'opposite') row.side = details.side;
    if (typeof details.equal === 'boolean') row.equal = details.equal;
    if (Number.isFinite(details.residual) && details.residual >= 0 && details.residual <= 100) row.residual = details.residual;
    if (Number.isFinite(details.offset) && Math.abs(details.offset) <= 100) row.offset = details.offset;
    if (game === 'ternary' && !correct) row.error = details.error;
    if (!validJournalError(game, row)) return;

    const state = practiceLog[game] ??= { total: 0, correct: 0, streak: 0, rows: [] };
    state.total++;
    if (correct) state.correct++;
    state.streak = correct ? state.streak + 1 : 0;
    state.rows.push(row);
    if (state.rows.length > JOURNAL_LIMIT) state.rows.shift();
    saveState();
}

function journalDate(t) {
    const date = new Date(t);
    const pad = n => String(n).padStart(2, '0');
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}

// 使用 Map 精确区分音域、题型、难度、力度和提示。各组只比较自身的时间窗口。
function journalGroups(game) {
    const groups = new Map();
    for (const row of practiceLog[game]?.rows || []) {
        const key = JSON.stringify([row.d, row.lo, row.hi, row.v, row.hint]);
        if (!groups.has(key)) {
            const range = gameNoteName(row.lo) + ' 至 ' + gameNoteName(row.hi);
            const label = [row.d, row.hint, range, row.v].filter(Boolean).join(' · ');
            groups.set(key, { game, key, label, rows: [] });
        }
        groups.get(key).rows.push(row);
    }
    return [...groups.values()].sort((a,b) => b.rows.at(-1).t - a.rows.at(-1).t);
}

function journalHits(rows) { return rows.reduce((n, r) => n + Number(r.ok), 0); }

function journalWindow(rows) {
    const recent = rows.slice(-JOURNAL_WINDOW);
    const previous = rows.length >= 2 * JOURNAL_WINDOW ? rows.slice(-2 * JOURNAL_WINDOW, -JOURNAL_WINDOW) : [];
    return { recent, previous, hits: journalHits(recent), before: journalHits(previous) };
}

function journalProfileAxes() {
    return JOURNAL_AXES.map(([name, ...games]) => {
        // 同一轴可以有多种题型。先各自分组，再选一个档位，避免合并二选一和三选一的成绩。
        const groups = games.flatMap(journalGroups).sort((a,b) => b.rows.at(-1).t - a.rows.at(-1).t);
        // 优先有完整两组、其次一组、最后最近练过的档位。比较的两组始终来自同一个档位。
        const group = groups.find(g => g.rows.length >= 2 * JOURNAL_WINDOW)
            || groups.find(g => g.rows.length >= JOURNAL_WINDOW) || groups[0];
        return { name, game: group?.game || games[0], group, ...journalWindow(group?.rows || []) };
    });
}

function journalText(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function journalDelta(now, before, tuning = false) {
    const n = now - before;
    if (n === 0) return '与此前持平';
    return '比此前' + (n > 0 ? '多' : '少') + (tuning ? '达标 ' : '答对 ') + Math.abs(n) + ' 题';
}

function journalRadar(axes) {
    const point = (i, r) => {
        const a = i * Math.PI / 3;
        return [(210 + Math.sin(a) * r).toFixed(2), (158 - Math.cos(a) * r).toFixed(2)];
    };
    const radius = 118;
    const ring = ratio => axes.map((a, i) => point(i, radius * ratio(a)).join(',')).join(' ');
    const hasBefore = axes.every(a => a.previous.length === JOURNAL_WINDOW);
    const description = axes.map(a => a.name + ' ' + a.hits * 5 + '%' +
        (hasBefore ? '，此前 ' + a.before * 5 + '%' : '')).join('。');
    return `<div class="journal-radar">
        <svg class="journal-chart" role="img" aria-label="${description}" viewBox="0 0 420 316" font-size="17">
        ${[.2,.4,.6,.8,1].map(q => `<polygon fill="none" stroke="#506681" points="${ring(() => q)}"/>`).join('')}
        ${axes.map((a, i) => {
            const [endX, endY] = point(i, radius);
            const [x,y] = point(i, 141);
            const anchor = i === 0 || i === 3 ? 'middle' : i < 3 ? 'start' : 'end';
            return `<line x1="210" y1="158" x2="${endX}" y2="${endY}" stroke="#506681"/>
                <text fill="#e7f0ff" x="${x}" y="${Number(y)+6}" text-anchor="${anchor}">${a.name}</text>`;
        }).join('')}
        ${hasBefore ? `<polygon points="${ring(a => a.before / JOURNAL_WINDOW)}" stroke="#ffbc76" fill="none" stroke-width="2.5" stroke-dasharray="5 4"/>` : ''}
        <polygon points="${ring(a => a.hits / JOURNAL_WINDOW)}" stroke="#76e8ce" fill="#76e8ce" fill-opacity=".19" stroke-width="3"/>
        ${axes.map((a,i) => {
            const [x,y] = point(i, radius * a.hits / JOURNAL_WINDOW);
            return `<circle cx="${x}" cy="${y}" r="4" fill="#76e8ce"/>`;
        }).join('')}
        </svg>
        <div class="journal-legend"><span>最近 20 题</span>${hasBefore ? '<span class="previous">此前 20 题</span>' : ''}</div>
        <p class="journal-note">从中心到外圈为 0 至 100%。各项题型不同，适合比较同一项前后的变化。</p>
    </div>`;
}

function renderJournalProfile() {
    const axes = journalProfileAxes();
    const ready = axes.filter(axis => axis.recent.length === JOURNAL_WINDOW).length;
    const full = ready === axes.length;
    const list = axes.map(a => {
        const n = a.recent.length;
        const result = n ? a.hits + ' / ' + n + ' · ' + Math.round(100 * a.hits / n) + '%' : '尚未练习';
        const comparison = a.previous.length ? '<small>' + journalDelta(a.hits, a.before, a.game === 'tuning') + '</small>' : '';
        const detail = a.group ? ' · ' + journalText(a.group.label) : '';
        return `<div class="journal-axis">
            <div>
                <div class="journal-line"><strong>${a.name}</strong><b class="journal-score">${result}</b></div>
                <small>${JOURNAL_GAMES[a.game]}${detail}</small>${comparison}
            </div>
            <button type="button" ${n ? 'data-journal-detail' : 'data-journal-play'}="${a.game}"
                aria-label="${JOURNAL_GAMES[a.game]} · ${n ? '查看分项' : '去练习'}">${n ? '分项' : '去练习'}</button>
        </div>`;
    }).join('');
    document.getElementById('journalProfile').innerHTML =
        `<div class="journal-line"><h3>近 20 题表现</h3>
            <span class="journal-note">同条件已满 20 题　${ready} / 6 项</span></div>
         <div class="journal-grid journal-axes">
            ${full ? journalRadar(axes) + '<div>' + list + '</div>' : list}
         </div>
         <p class="journal-note">调准看达标率，其他看正确率。音高判断的二选一和三选一分开统计。各项优先选同条件满 40 题、其次满 20 题的档位，同等条件选最近练过的。六项各满 20 题显示雷达图，各满 40 题叠加前一组。</p>`;
}

// 趋势以每题为横轴，显示截至该题最近 20 次同条件作答的正确率。
function journalTrend(rows, tuning) {
    if (rows.length < 2) return '';
    let sum = 0;
    const points = rows.map((r,i) => {
        sum += Number(r.ok);
        if (i >= JOURNAL_WINDOW) sum -= Number(rows[i - JOURNAL_WINDOW].ok);
        const y = 114 - 100 * sum / Math.min(i + 1, JOURNAL_WINDOW);
        return (49 + 372 * i / (rows.length - 1)).toFixed(1) + ',' + y.toFixed(1);
    });
    const title = '近 20 题' + (tuning ? '达标率' : '正确率') + '变化';
    return `<div class="journal-spark">
        <div class="journal-note">${title} · 不足 20 题按实际题数计算</div>
        <svg class="journal-chart" role="img" aria-label="${title}，共 ${rows.length} 题" viewBox="0 0 438 142" font-size="14" fill="#c6d8ee">
        ${[0,50,100].map(y => `<text x="40" y="${119-y}" text-anchor="end">${y}%</text>
            <path stroke="#475f7f" d="M49 ${114-y}H421"/>`).join('')}
        <polyline fill="none" stroke="#81caff" stroke-width="2" stroke-linejoin="round" points="${points.join(' ')}"/>
        <text x="49" y="136">第 1 题</text><text x="421" y="136" text-anchor="end">第 ${rows.length} 题</text>
        </svg></div>`;
}

function journalBreakdown(game, rows) {
    const split = (test, label) => {
        const part = rows.filter(test);
        return part.length ? label + ' ' + journalHits(part) + ' / ' + part.length : '';
    };
    const lines = [split(r => !r.replay,'未重听'), split(r => r.replay,'重听后')];
    if (game === 'ternary') {
        const count = code => rows.filter(r => r.error === code).length;
        lines.push('方向判反 ' + count('reverse') + ' 题', '漏判 ' + count('miss') + ' 题',
            '误报 ' + count('falseAlarm') + ' 题');
    } else if (game === 'same') {
        const errors = (equal, label) => {
            const group = rows.filter(r => r.equal === equal);
            return group.length ? label + ' ' + (group.length - journalHits(group)) + ' / ' + group.length : '';
        };
        lines.push(errors(false, '漏判'), errors(true, '误报'));
    } else if (game === 'closer') {
        lines.push(split(r => r.side === 'same', '同侧'), split(r => r.side === 'opposite', '异侧'));
    } else if (game === 'tuning') {
        const values = rows.map(r => r.residual).filter(Number.isFinite).sort((a,b) => a - b);
        if (values.length) {
            const middle = values.length / 2;
            const median = (values[Math.ceil(middle) - 1] + values[Math.floor(middle)]) / 2;
            lines.push('残差中位数 ' + median.toFixed(1) + ' 音分');
        }
    } else if (game === 'direction') {
        lines.push(split(r => r.offset > 0, '偏高题'), split(r => r.offset < 0, '偏低题'));
    }
    return lines.filter(Boolean).join('　·　');
}

function journalDays(rows, tuning) {
    const days = new Map();
    for (const r of rows) {
        const day = journalDate(r.t);
        if (!days.has(day)) days.set(day, []);
        days.get(day).push(r);
    }
    return `<details><summary>按日期查看 · ${days.size} 天</summary>
        ${[...days.entries()].reverse().map(([day, data]) =>
            `<div class="journal-line journal-day"><time>${day}</time>
            <span>${tuning ? '达标' : '答对'} ${journalHits(data)} / ${data.length}　重听 ${data.filter(r => r.replay).length} 题</span></div>`
        ).join('')}</details>`;
}

// 部分旧备份仅有同异题累计成绩，没有可供绘制曲线的逐题记录。
function legacySameStats() {
    if (practiceLog.same?.total) return practiceLog.same;
    return typeof pitchCounters !== 'undefined' ? pitchCounters.same : null;
}

function renderJournalHistory(game, groupKey) {
    const archive = game === 'same';
    document.getElementById('journalResume').hidden = archive;
    document.getElementById('journalClear').textContent = archive ? '清空旧版同异记录' : '重置这项练习';
    const choices = document.getElementById('journalCondition');
    const summary = document.getElementById('journalSummary');
    const groups = journalGroups(game);
    const selected = groups.find(g => g.key === groupKey) || groups[0];
    choices.disabled = !selected;
    choices.replaceChildren();
    for (const g of groups) choices.add(new Option(g.label + ' · ' + g.rows.length + ' 题', g.key));
    if (!selected) {
        choices.add(new Option('暂无同条件记录', ''));
        if (archive) {
            const stats = legacySameStats();
            summary.textContent = stats?.total ? '旧版同异练习共 ' + stats.total + ' 题，答对 ' + stats.correct +
                ' 题。仅有累计成绩，未计入新玩法。' : '暂无旧版同异记录。';
            return;
        }
        summary.innerHTML = '<p class="journal-highlight">还没有逐题记录。完成一道练习就能看到表现，旧版成绩仍保留在原练习中。</p>';
        return;
    }
    choices.value = selected.key;
    const { rows, label } = selected;
    const { recent, previous, hits, before } = journalWindow(rows);
    const n = recent.length;
    const tuning = game === 'tuning';
    const delta = previous.length ? journalDelta(hits, before, tuning) :
        '最近 ' + n + ' 题' + (tuning ? '达标率 ' : '正确率 ') + Math.round(100 * hits / n) + '%';
    function bar(title, correct, size, cls) {
        return `<div class="${cls}"><span>${title} ${size} 题</span><span class="journal-track"><i style="width:${100 * correct / size}%"></i></span><b>${correct} / ${size}</b></div>`;
    }
    const stats = getPracticeStats(game);
    summary.innerHTML = `
        <div class="journal-line journal-total">
            <div><span class="journal-note">${tuning ? '达标' : '答对'}</span><b class="journal-big">${hits} / ${n}</b></div>
            <div><strong class="journal-score">${delta}</strong><div class="journal-note">${journalText(label)}</div></div>
        </div>
        <div class="journal-box">
            <div class="journal-bars">
                ${bar('最近', hits, n, 'recent')}
                ${previous.length ? bar('此前', before, previous.length, 'previous') : ''}
            </div>
            <div class="journal-highlight">最近 ${n} 题　·　${journalBreakdown(game, recent)}</div>
            ${journalTrend(rows, tuning)}
            ${journalDays(rows, tuning)}
        </div>
        <p class="journal-note" style="margin-top:12px">该项目累计 ${stats.total} 题，${tuning ? '达标' : '答对'} ${stats.correct} 题。保留最近 ${JOURNAL_LIMIT} 题的逐题记录，按同一练习条件比较。</p>`;
}

function journalShow(tab, game, groupKey) {
    const root = document.getElementById('journalPanel');
    root.querySelectorAll('[data-journal-tab]').forEach(button => {
        const active = tab === button.dataset.journalTab;
        button.setAttribute('aria-pressed', String(active));
        button.classList.toggle('active', active);
        document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
    });
    if (tab === 'profile') renderJournalProfile();
    if (tab === 'history') {
        const menu = document.getElementById('journalGame');
        if (game) menu.value = game;
        renderJournalHistory(menu.value, groupKey);
    }
}

function journalBind(root) {
    const menu = document.getElementById('journalGame');
    const choices = document.getElementById('journalCondition');
    menu.onchange = () => renderJournalHistory(menu.value);
    choices.onchange = () => renderJournalHistory(menu.value, choices.value);
    root.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        const { journalTab, journalPlay, journalDetail } = button.dataset;
        if (journalTab) journalShow(journalTab, menu.value, choices.value);
        if (journalPlay) openPractice(journalPlay);
        if (journalDetail) {
            const axis = journalProfileAxes().find(a => a.game === journalDetail);
            journalShow('history', journalDetail, axis?.group?.key);
            menu.focus();
        }
        if (button.id === 'journalResume' && menu.value !== 'same') openPractice(menu.value);
        if (button.id === 'journalClear' && resetPractice(menu.value)) enterJournal('history', menu.value);
    });
    root.dataset.bound = 'yes';
}

function enterJournal(tab = 'profile', game) {
    const root = document.getElementById('journalPanel');
    if (!root) return;
    root.hidden = false;
    if (!root.dataset.bound) journalBind(root);
    const today = journalDate(Date.now());
    let count = 0, latest = 0, lastGame = 'training', clipped = false;
    for (const [id, value] of Object.entries(practiceLog)) {
        count += value.rows.filter(row => journalDate(row.t) === today).length;
        if (value.total > value.rows.length && journalDate(value.rows[0].t) === today) clipped = true;
        if (value.rows.length && value.rows.at(-1).t >= latest) {
            latest = value.rows.at(-1).t;
            lastGame = id;
        }
    }
    document.getElementById('journalToday').textContent = '今日已练 ' + (clipped ? '至少 ' : '') + count + ' 题';
    const menu = document.getElementById('journalGame');
    menu.replaceChildren();
    const showArchive = Boolean(legacySameStats()?.total);
    for (const [id, name] of Object.entries(JOURNAL_GAMES)) {
        if (id !== 'same' || showArchive) menu.add(new Option(name, id));
    }
    menu.value = game && (game !== 'same' || showArchive) ? game : lastGame;
    journalShow(tab);
}

function leaveJournal() {
    const root = document.getElementById('journalPanel');
    if (root) root.hidden = true;
}
