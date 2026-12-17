'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const script = require('../scripts/template.cjs')(process.env.PIANO_TEMPLATE)
    .split('<script>').at(-1).split('</script>')[0]
    .replace('{{ velocity_layers | tojson }}', '["mf"]')
    .replace(/\binit\(\);\s*$/, '');

function harness() {
    const nodes = new Map();
    function get(id) {
        if (!nodes.has(id)) nodes.set(id, {
            style: {}, hidden: false, classList: {toggle() {}}, setAttribute() {}, disabled: false
        });
        return nodes.get(id);
    }
    let seq = 0;
    const timers = new Map();
    const events = [], played = [];
    const scope = vm.createContext({
        console, events, played,
        document: {
            getElementById: get, querySelectorAll: () => [], addEventListener() {}
        },
        window: {addEventListener() {}},
        setTimeout(fn) { timers.set(++seq, fn); return seq; },
        clearTimeout(id) { timers.delete(id); }
    });
    const run = code => vm.runInContext(code, scope);
    run(script);
    run(`
        currentMode = 'pitch';
        sampleBuffers.mf = Object.fromEntries(AVAILABLE_SAMPLES.map(note => [note, {}]));
        loadedLayers.add('mf');
        getVelocityLayer = () => 'mf';
        saveState = () => {};
        logPractice = (mode, ok, meta) => events.push({ mode, ok, ...meta });
        playNote = (midi, duration, multi, vel, cents) => {
            played.push({midi, duration, vel, cents});
            return { source: { stop() {} } };
        };
        function startPitch(mode) { setPitchSubMode(mode); newPitchQuestion(); }
    `);
    return {
        run, get, played, events, timers,
        finish() {
            for (let i = 0; timers.size && i < 10; ++i) {
                const [key, fn] = timers.entries().next().value;
                timers.delete(key);
                fn();
            }
            assert.equal(timers.size, 0);
        }
    };
}

test('A/B compares absolute distance, never ties, uses both interval sides and both answer orders', () => {
    const {run} = harness();
    assert.equal(run(`(() => {
        const seen = new Set();
        let seed = 55;
        Math.random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 2 ** 32;
        for (const d of PITCH_CENTS_LADDER.slice(1)) {
            for (let i = 0; i < 500; i++) {
                const [a, b] = makePitchOffsets('closer', d);
                const x = Math.abs(a), y = Math.abs(b);
                if (Math.min(x,y) < 5 || Math.max(x,y) > 50 || Math.abs(x-y) !== d) return false;
                seen.add([x>y,a<0,b<0].join(','));
            }
        }
        return seen.size === 8;
    })()`), true);
});

test('three equal-length notes must finish before scoring; comparison stays hidden and replay never scores twice', () => {
    const {run, get, finish, played, events} = harness();
    run("makePitchOffsets = () => [-5, 45]; startPitch('closer'); answerPitchOption(0)");
    assert.equal(events.length, 0);
    assert.equal(get('pitchReveal').hidden, true);
    finish();
    assert.equal(new Set(played.map(x => [x.midi, x.vel, x.duration].join('/'))).size, 1);
    assert.deepEqual(played.map(x => x.cents), [0,-5,45]);
    run('replayPitchPart(1); replayPitch()');
    finish();
    assert.deepEqual(played.slice(3).map(x => x.cents), [-5,0,-5,45]);
    run('answerPitchOption(0); answerPitchOption(1); replayPitch()');
    finish();
    assert.equal(get('pitchReveal').hidden, false);
    assert.equal(events.length, 1);
    assert.equal(events[0].side, 'opposite');
    assert.equal(events[0].ok, true);
    assert.equal(events[0].difficulty, '40 音分');
    assert.equal(events[0].replay, true);
    assert.equal(run("pitchTracks.closer.ladderIdx"), 3);
    run("makePitchOffsets = () => [30, 5]; startPitch('closer')");
    finish();
    run("answerPitchOption(1)");
    assert.equal(events[1].ok, true);
    assert.equal(events[1].side, 'same');
    assert.equal(events[1].replay, false);
});

test('skipping or leaving does not change difficulty or count; same / different logs misses and false alarms separately', () => {
    const {run, get, finish, timers, events} = harness();
    run("startPitch('same'); setPitchSubMode('direction')");
    assert.equal(timers.size, 0);
    run("Math.random = () => .01; startPitch('same')");
    finish();
    run("answerPitchOption(0); lastPitchQuestionAt=0; newPitchQuestion(); lastPitchQuestionAt=0; newPitchQuestion()");
    assert.equal(run('pitchCounters.same.streak'), 1);
    assert.equal(run('pitchTracks.same.ladderIdx'), 2);
    finish();
    run("answerPitchOption(1); Math.random = () => .91; startPitch('same')");
    finish();
    run('answerPitchOption(0)');
    assert.deepEqual(events.map(e => [e.ok,e.equal]), [[true,true],[false,true],[false,false]]);
    assert.match(get('pitchSubStats').textContent, /漏判 1 \/ 1.*误报 1 \/ 2/);
    assert.equal(run('pitchCounters.same.total'), 3);
    assert.equal(run('pitchTracks.direction.ladderIdx'), 0);
    assert.equal(run('pitchCounters.direction.total'), 0);
});

test('staircases persist independently, require 3/4/5 successes to unlock 4/3/2 cents and reset individually', () => {
    const {run, finish} = harness();
    run("startPitch('direction')");
    finish();
    run("answerPitchOption(pitchTargetCents > 0 ? 0 : 1)");
    run(`
        function hit(count) { while (count--) advancePitchTrack('same', true); }
        function at() { return PITCH_CENTS_LADDER[pitchTracks.same.ladderIdx]; }
        hit(5)
    `);
    for (const [n, before, after] of [[3,5,4],[4,4,3],[5,3,2]]) {
        run(`hit(${n - 1})`);
        assert.equal(run('at()'), before);
        run("restorePitchProgress(parseProgress(JSON.stringify(getProgressState())).pitch); hit(1)");
        assert.equal(run('at()'), after);
    }
    run("clearPitchStats('same')");
    assert.equal(run('at()'), 50);
    assert.equal(run('pitchTracks.direction.ladderIdx'), 2);
    assert.equal(run('pitchCounters.direction.total'), 1);
    assert.throws(() => run("parseProgress(JSON.stringify({pitch:{closer:{...snapshotPitchProgress().closer, ladderIdx:0}}}))"));
    assert.throws(() => run("parseProgress(JSON.stringify({pitch:{same:{...snapshotPitchProgress().same, group:{}}}}))"));
});

test('slider starts centered in both directions; scores only the first confirmation, preserves review playback', () => {
    const {run, get, events, played} = harness();
    for (const r of [.01, .91]) {
        run(`Math.random = () => ${r}; startPitch('tuning')`);
        assert.equal(+get('pitchTuneSlider').value, 50);
        const bias = run('pitchTargetCents');
        assert.equal(Math.sign(bias), r < .5 ? -1 : 1);
        assert.ok(Math.abs(bias) >= 15 && Math.abs(bias) <= 40);
        run("updateTuneFromSlider(50 - pitchTargetCents + 5); confirmTuning(); updateTuneFromSlider(0); confirmTuning(); playPitchAdjusted()");
        assert.equal(played.at(-1).cents, 5);
    }
    assert.equal(events.length, 2);
    assert.ok(events.every(e => e.residual === 5 && e.ok));
    assert.equal(run('pitchCounters.tuning.correct'), 2);
    assert.equal(run('pitchCounters.direction.total'), 0);
});
