'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const code = readFileSync(process.env.JOURNAL_JS || join(__dirname, '../templates/practice/journal.js'), 'utf8');

function harness() {
    const nodes = new Map();
    const node = id => {
        if (!nodes.has(id)) nodes.set(id, { value: '', innerHTML: '',
            replaceChildren() { this.options = []; }, add(option) { this.options.push(option); } });
        return nodes.get(id);
    };
    node('velocityLevel').value = 'mf';
    const c = vm.createContext({
        document: { getElementById: node },
        Option: class { constructor(text, value) { this.text = text; this.value = value; } },
        gameNoteName: midi => ({ 60: 'C4', 69: 'A4', 81: 'A5' }[midi]),
        readGameRange() { return c.range; },
        range: {low:60, high:81, valid:true}, writes:0,
        saveState() { c.writes++; },
    });
    vm.runInContext(code, c);
    return {c, node, snapshot: () => JSON.parse(JSON.stringify(c.getPracticeLog()))};
}

test('per-game log retains cumulative stats, round-trips backups and resets independently', () => {
    const {c,snapshot} = harness();
    for (let i=0;i<330;i++) c.logPractice('sort', true, {difficulty: '3 张 · 15 音分'});
    c.logPractice('detect', false, {difficulty:'对照 · 5 音 · 25 音分', offset:-25});
    c.logPractice('detect', true, {difficulty:'盲听 · 5 音 · 25 音分', replay:true});
    const backup = snapshot();
    assert.equal(c.writes, 332);
    assert.equal(backup.sort.rows.length, 320);
    assert.equal(backup.sort.total, 330);
    assert.equal(backup.sort.streak, 330);
    assert.equal(c.validPracticeLog(backup), true);
    assert.equal(c.journalGroups('detect').length, 2);
    c.clearPracticeLog('sort');
    assert.equal(c.getPracticeStats('sort').total, 0);
    assert.equal(c.getPracticeStats('detect').streak, 1);
    c.restorePracticeLog(backup);
    assert.deepEqual(snapshot(), backup);
    c.restorePracticeLog(undefined);
    assert.deepEqual(snapshot(), {});
});

test('malformed rows, unknown games and inconsistent totals are not accepted', () => {
    const {c,snapshot} = harness();
    c.logPractice('same',true,{difficulty:'10 音分', equal:true});
    const good = snapshot().same;
    assert.equal(c.validPracticeLog({}), true);
    for (const bad of [
        null, [], 1, {'unknown':good}, {constructor:good}, JSON.parse('{"__proto__":{}}'),
        {same:{...good, rows:[]}}, {same:{...good, rows:[{}]}},
        {same:{...good, rows:[null]}}, {same:{...good, streak:0}},
        {same:{...good, correct:0}}, {same:{...good, total:-1}},
    ]) assert.equal(c.validPracticeLog(bad), false);
    for (const patch of [{ok:1},{replay:'false'},{v:[]},{lo:100},{d:'<svg onload=alert(1)>'},
        {t:Infinity},{t:-1},{other:''},{equal:1},{side:''},{offset:1e6},{residual:-1}]) {
        assert.equal(c.validPracticeLog({same: {...good,rows:[{...good.rows[0],...patch}]}}),false);
    }
});

test('six axes never pool difficulty, range, velocity or hint conditions and never double count games', () => {
    const {c,node} = harness();
    const axes = ['training','direction','tuning','melody','deviation','detect'];
    for (const game of [...axes,'closer','interval','same','sort']) {
        for (let i=0;i<19;i++) c.logPractice(game,true,{difficulty:'10 音分'});
    }
    for (const d of ['15 音分','20 音分']) c.logPractice('direction',false,{difficulty:d});
    c.range.high=69;
    c.logPractice('direction',false,{difficulty:'10 音分'});
    c.range.high=81;
    c.logPractice('direction',false,{difficulty:'10 音分',velocity:'pp'});
    node('hintType').value='distance';
    c.logPractice('training',false,{difficulty:'10 音分'});
    node('hintType').value='';
    assert.equal(c.journalGroups('direction').length,5);
    assert.equal(c.journalGroups('training').length,2);
    c.renderJournalProfile();
    assert.doesNotMatch(node('journalProfile').innerHTML, /<svg/);
    for (const game of axes) c.logPractice(game,true,{difficulty:'10 音分'});
    c.renderJournalProfile();
    assert.match(node('journalProfile').innerHTML, /<svg/);
    assert.doesNotMatch(node('journalProfile').innerHTML, /stroke-dasharray/);
    for (const game of axes) {
        for (let i=0;i<20;i++) c.logPractice(game,i%4!==0,{difficulty:'10 音分', replay:true});
    }
    c.renderJournalProfile();
    assert.match(node('journalProfile').innerHTML,/stroke-dasharray/);
    const result = c.journalProfileAxes();
    assert.equal(result.length,6);
    assert.deepEqual(Array.from(result, x=>x.game),axes);
    assert.ok(result.every(x=>x.hits===15 && x.before===20));
    c.renderJournalHistory('direction', result[1].group.key);
    assert.match(node('journalSummary').innerHTML,/重听后 15 \/ 20/);
    assert.match(node('journalSummary').innerHTML,/比此前少答对 5 题/);
    c.clearPracticeLog('direction');
    c.renderJournalProfile();
    assert.doesNotMatch(node('journalProfile').innerHTML, /<svg/);
});

test('replay, misses, false alarms, side and tuning residuals are counted independently', () => {
    const {c,node} = harness();
    c.logPractice('same',false,{equal:true});
    c.logPractice('same',false,{equal:false, replay:true});
    c.logPractice('same',true,{equal:false});
    c.renderJournalHistory('same');
    const html=node('journalSummary').innerHTML;
    assert.match(html,/漏判 1 \/ 2/);
    assert.match(html,/误报 1 \/ 1/);
    assert.match(html,/未重听 1 \/ 2/);
    assert.match(html,/重听后 0 \/ 1/);
    c.logPractice('closer',false,{side:'opposite'});
    c.logPractice('closer',true,{side:'same'});
    c.renderJournalHistory('closer');
    assert.match(node('journalSummary').innerHTML,/同侧 1 \/ 1.*异侧 0 \/ 1/);
    c.logPractice('tuning',true,{residual:1.5});
    c.logPractice('tuning',false,{residual:6.5});
    c.renderJournalHistory('tuning');
    assert.match(node('journalSummary').innerHTML,/残差中位数 4.0/);
});
