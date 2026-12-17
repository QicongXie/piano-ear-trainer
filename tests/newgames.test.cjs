'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(process.env.EXTRA_SOURCE ||
    path.join(__dirname, '../templates/practice/newgames.js'), 'utf8');

function harness() {
    const nodes = {};
    function element() {
        return {
            style: {}, dataset: {}, children: [], options: [], selectedOptions: [],
            classList: { add() {}, remove() {}, toggle(name, active) { this[name] = active; } },
            querySelectorAll() { return []; }, setAttribute() {},
            addEventListener(type, fn) { this[type] = fn; },
            append(...items) { this.children.push(...items); }, appendChild(item) { this.children.push(item); },
            replaceChildren(...items) { this.children = items; },
        };
    }
    const el = id => nodes[id] ??= element();
    const settings = { Interval:7, Direction:'up', Deviation:20, Gap:15, Count:4,
        Speed:550, Length:5, Drift:25, DetectMode:'compare' };
    for (const [id, value] of Object.entries(settings)) el(id).value = String(value);
    const queue = new Set(), played = [], records = [];
    const h = { range: { valid:true, low:60, high:81 }, fail:false };
    let seed = 15931;
    const context = vm.createContext({
        document: { getElementById: id => el(id.slice(5)), createElement: element },
        Math: Object.assign(Object.create(Math), {
            random: () => (seed = Math.imul(seed, 48271) >>> 0) / 4294967296
        }),
        readGameRange: () => h.range, gameNoteName: midi => 'N' + midi,
        saveState() {}, getPracticeStats: () => ({ correct:0, total:0, streak:0 }),
        logPractice: (id, ok, data) => records.push({id, ok, data}),
        VELOCITY_LAYERS: ['pp','mf'],
        playNote(midi, duration, poly, layer, cents, calibrated) {
            if (h.fail) return null;
            const event = { midi, layer, cents, calibrated };
            played.push(event);
            return { source: { stop() { event.stopped = true; }, addEventListener() {} } };
        },
        setTimeout: fn => (queue.add(fn), fn), clearTimeout: fn => queue.delete(fn)
    });
    vm.runInContext(source, context);
    return Object.assign(h, {
        ctx:context, el, played, records,
        start(mode) { context.enterExtra(mode); el('Next').click(); },
        question() { return vm.runInContext('extraGame.round', context); },
        drain() {
            while (queue.size) {
                const next = queue.values().next().value;
                queue.delete(next);
                next();
            }
        }
    });
}

test('interval questions keep all three answer types possible at either bound and in both directions', () => {
    const { makeDeviation } = harness().ctx;
    for (const n of [5,7,12]) {
        for (const up of [false,true]) {
            const range = { valid:true, low:21, high:21+n+1 };
            const directions = new Set();
            for (let i=0; i<100; i++) {
                const q = makeDeviation(range,n,up,15);
                assert.equal(q.target-q.root, up ? n : -n);
                assert.equal(q.span, 100*n + (up ? 1 : -1)*q.offset);
                assert.equal(q.answer, Math.sign(q.offset));
                assert.ok(q.target > range.low && q.target < range.high);
                directions.add(q.answer);
            }
            assert.equal(directions.size,3);
            assert.equal(makeDeviation({...range,high:21+n},n,up,15),null);
        }
    }
});

test('sort cards contain no ties, satisfy spacing constraints and handle narrow or impossible ranges', () => {
    const { makeSort } = harness().ctx;
    const range = { valid:true, low:104, high:108 };
    for (const count of [3,4,5]) {
        for (const gap of [0,5,10,15,20,25,30,50]) {
            const q = makeSort(range,count,gap);
            if ((count-1)*gap > 100) { assert.equal(q,null); continue; }
            assert.equal(q.cards.length,count);
            assert.equal(new Set(q.cards.map(c => c.id)).size,count);
            assert.equal(new Set(q.cards.map(c => c.midi)).size, gap ? 1 : count);
            const heights = q.answer.map(c => c.midi*100 + c.cents);
            assert.ok(heights.every((v,i) => v >= 10400 && v <= 10800 &&
                (!i || v - heights[i - 1] >= (gap || 100))));
        }
    }
    assert.equal(makeSort({valid:true,low:21,high:22},3,15),null);
    assert.equal(makeSort({valid:true,low:21,high:22},3,0),null);
});

test('melodies are tonal, leave room for deviations and include clean trials', () => {
    const { makeDetect } = harness().ctx;
    for (let n=5; n<=12; n++) {
        for (const span of [6,7,10,11,12,21,87]) {
            const range = { valid:true, low:21, high:21+span };
            const positions = new Set();
            for (let i=0; i<100; i++) {
                const q = makeDetect(range,n,550,25,true);
                assert.equal(q.notes.length,n);
                assert.equal(q.notes.at(-1), Math.min(...q.notes));
                assert.ok(q.notes.every(m => m > range.low && m < range.high));
                assert.ok(q.answer>=-1 && q.answer<n);
                assert.equal(Math.abs(q.offset), q.answer < 0 ? 0 : 25);
                positions.add(q.answer);
            }
            assert.ok(positions.has(-1));
            assert.ok(positions.size >= 5);
        }
    }
    assert.equal(makeDetect({valid:true,low:21,high:26},5,550,25,false),null);
});

test('compare plays two matched phrases, reveals after one answer, and replay never rescored', () => {
    const h = harness();
    h.start('detect');
    const q = h.question();
    assert.equal(h.el('Chart').hidden,true);
    h.ctx.submitExtra(q.answer);
    assert.equal(h.records.length,0);
    h.drain();
    assert.equal(h.played.length,10);
    assert.ok(h.played.every(event => event.layer === 'mf' && event.calibrated));
    assert.equal(h.played.filter(event => event.cents !== 0).length,q.answer < 0 ? 0 : 1);
    for (let k=0; k<5; k++) assert.equal(h.played[k].midi,h.played[k+5].midi);
    h.el('Replay').click();
    h.drain();
    h.ctx.submitExtra(q.answer);
    h.ctx.submitExtra(-1);
    assert.equal(h.el('Chart').hidden,false);
    assert.equal(h.records.length,1);
    assert.equal(h.records[0].ok,true);
    assert.equal(h.records[0].data.replay,true);
    h.el('Reference').click();
    h.drain();
    assert.equal(h.records.length,1);
});

test('blind mode hides reference, cancels stale audio and allows a retry after a failed sample', () => {
    const h = harness();
    h.el('DetectMode').value = 'blind';
    h.start('detect');
    assert.equal(h.el('Reference').hidden,true);
    h.el('Reference').click();
    assert.equal(h.played.length,1);
    h.ctx.leaveExtra();
    h.drain();
    assert.equal(h.played.length,1);
    assert.equal(h.played[0].stopped,true);
    h.fail = true;
    h.start('detect');
    h.drain();
    const q = h.question();
    h.ctx.submitExtra(q.answer);
    assert.equal(h.records.length,0);
    h.fail = false;
    h.el('Replay').click();
    h.drain();
    assert.equal(h.played.length,6);
    h.ctx.submitExtra(q.answer);
    assert.equal(h.records.length,1);
    assert.equal(h.el('Reference').hidden,false);
});

test('card order must be entirely correct, only heard cards are eligible and a review is free', () => {
    const h = harness();
    h.start('sort');
    const q = h.question();
    h.ctx.submitExtra();
    assert.equal(h.records.length,0);
    q.answer.forEach((card,i) => {
        h.ctx.selectExtraCard(card.id);
        h.ctx.reorderExtraCard(i);
    });
    h.el('Submit').click();
    h.ctx.shiftExtraCard(-1);
    h.ctx.selectExtraCard(q.cards[0].id);
    h.el('Submit').click();
    assert.equal(h.records.length,1);
    assert.equal(h.records[0].ok,true);
    assert.equal(h.records[0].data.replay,false);
    assert.deepEqual(q.cards,q.answer);
});

test('downward intervals score the landing note, allow skips and do not grade cancelled trials', () => {
    const h = harness();
    h.el('Direction').value = 'down';
    h.start('deviation');
    h.el('Next').click();
    h.drain();
    assert.equal(h.played.length,3);
    assert.equal(h.played[0].stopped,true);
    const q = h.question();
    h.ctx.submitExtra(Math.sign(q.offset));
    assert.equal(h.records.length,1);
    assert.ok(h.records[0].ok);
    assert.match(h.records[0].data.difficulty,/下行纯五度/);
    assert.equal(h.records[0].data.offset,q.offset);
    assert.equal(h.records[0].data.replay,false);
});

test('switching during a replay or paired question cancels the queued phrase and leaves no score', () => {
    const h = harness();
    h.start('detect');
    h.drain();
    h.el('Replay').click();
    assert.equal(h.played.length,11);
    h.ctx.enterExtra('sort');
    h.drain();
    assert.equal(h.played.length,11);
    assert.ok(h.played.every(note => note.stopped));
    h.start('detect');
    h.el('Stop').click();
    h.drain();
    assert.equal(h.played.length,12);
    h.ctx.submitExtra(h.question().answer);
    assert.equal(h.records.length,0);
    h.el('Replay').click();
    h.ctx.leaveExtra();
    h.drain();
    assert.ok(h.played.every(note => note.stopped));
    assert.equal(h.records.length,0);
});
