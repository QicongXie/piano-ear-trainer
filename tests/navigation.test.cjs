'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const template = require('../scripts/template.cjs')(process.env.PIANO_TEMPLATE);
const menuCode = template.slice(template.indexOf('function updateGamesMenu('), template.indexOf('function setupMelody('));

test('both pitch exercises are direct menu entries with independent active state', () => {
    const entries = [
        { gameMode: 'pitch', pitchSubmode: 'direction' },
        { gameMode: 'pitch', pitchSubmode: 'tuning' },
        { gameMode: 'melody' },
        { gameMode: 'interval' }
    ].map(dataset => ({
        dataset, attrs: {},
        setAttribute(name, value) { this.attrs[name] = value; },
        removeAttribute(name) { delete this.attrs[name]; }
    }));
    const openCalls = [];
    const handlers = {};
    const summary = { focused: false, classList: { toggle(name, value) { summary.active = value; } },
        focus() { this.focused = true; } };
    const details = { open: true, querySelectorAll() { return entries; }, addEventListener() {}, contains() { return false; } };
    const menu = { addEventListener(name, handler) { handlers[name] = handler; } };
    const context = vm.createContext({
        document: { getElementById: id => ({gamesMenu: details, gamesMenuToggle: summary, gamesMenuItems: menu})[id], addEventListener() {} },
        switchMode: (...args) => openCalls.push(args)
    });
    vm.runInContext(menuCode + "\nsetupGamesMenu(); updateGamesMenu('pitch', 'direction');", context);
    assert.deepEqual(entries.map(x => x.attrs['aria-current']), ['true', undefined, undefined, undefined]);
    assert.equal(details.open, false);
    assert.equal(summary.active, true);
    handlers.click({ target: { closest: () => entries[1] } });
    assert.deepEqual(openCalls, [['pitch', 'tuning']]);
    assert.equal(summary.focused, true);
    vm.runInContext("updateGamesMenu('pitch', 'tuning');", context);
    assert.deepEqual(entries.map(x => x.attrs['aria-current']), [undefined, 'true', undefined, undefined]);
    assert.match(template, /data-game-mode="pitch" data-pitch-submode="direction"/);
    assert.match(template, /data-game-mode="pitch" data-pitch-submode="tuning"/);
    assert.doesNotMatch(template, /class="pitch-submodes"/);
});

test('group selection follows each subgame and there is no separate exam', () => {
    const entries = Array.from(template.matchAll(/<button type="button" data-game-mode="(\w+)"(?: data-pitch-submode="(\w+)")?/g),
        ([,gameMode,pitchSubmode]) => ({
            dataset: {gameMode, pitchSubmode},
            removeAttribute(){ this.active=false; }, setAttribute(){ this.active=true; }
        }));
    const details={querySelectorAll:()=>entries}, toggle={classList:{toggle(){}}};
    const context = vm.createContext({document:{getElementById:id=>id==='gamesMenu'?details:toggle}});
    vm.runInContext(menuCode, context);
    assert.equal(entries.length, 5);
    for (const [mode, sub, idx] of [['pitch','ternary',0],['pitch','closer',0],['pitch','tuning',1],
            ['sort',null,2],['deviation',null,3],['detect',null,4],['journal',null,-1]]) {
        context.updateGamesMenu(mode,sub);
        assert.deepEqual(entries.filter(x=>x.active),idx < 0?[]:[entries[idx]]);
    }
    assert.doesNotMatch(template, /能力测验|音分挑战/);
});
