// Navigation owns the lifecycle: only the active exercise may receive shortcuts or emit sound.
function isExtraMode(mode) {
    return mode === 'sort' || mode === 'detect' || mode === 'deviation';
}

function openPractice(game) {
    if (!Object.hasOwn(JOURNAL_GAMES, game)) return;
    if (['direction', 'same', 'closer', 'tuning'].includes(game)) switchMode('pitch', game);
    else switchMode(game);
}

function activateGroup(mode) {
    let visible = false;
    document.querySelectorAll('#practiceGroups [data-tabs]').forEach(group => {
        group.hidden = !group.dataset.tabs.split(' ').includes(mode);
        if (!group.hidden) visible = true;
    });
    document.querySelectorAll('#practiceGroups [data-practice]').forEach(button => {
        const active = button.dataset.practice === mode;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
    });
    const groups = document.getElementById('practiceGroups');
    if (groups) groups.hidden = !visible;
}

function resetPractice(game) {
    if (!Object.hasOwn(JOURNAL_GAMES, game)) return false;
    if (!confirm('清空「' + JOURNAL_GAMES[game] + '」的练习成绩与历史？其他玩法不受影响。')) return false;
    clearPracticeLog(game);
    if (game === 'training') {
        clearTrainingStats();
        if (currentMode === 'training') resetQuestion();
    } else if (['direction','same','closer','tuning'].includes(game)) {
        clearPitchStats(game);
    } else if (game === 'melody') {
        stopMelody();
        Object.assign(melodyRound, {best:0, rangeKey:null});
        syncMelodyRange();
        if (currentMode === 'melody') renderMelody();
    } else if (game === 'interval') {
        intervalRound.range = null;
        syncIntervalRange();
        if (currentMode === 'interval') renderInterval();
    }
    saveState();
    return true;
}
