'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname,'../docs/index.html'),'utf8');

test('published page includes the practice panels once and is free of server directives', () => {
    assert.doesNotMatch(html,/\{%|\{\{|\x60\/samples\//);
    const ids = [...html.matchAll(/\sid="([\w-]+)"/g)].map(match=>match[1]);
    for (const id of ['pitchPanel','extraPanel','journalPanel','practiceGroups','gamesMenu','journalImport']) {
        assert.equal(ids.filter(x=>x===id).length,1);
    }
    const script = html.split('<script>').at(-1).split('</script>')[0];
    assert.doesNotThrow(()=>new vm.Script(script));
});

test('every velocity has a calibrated offset for each shipped key, applied only to requested playback', () => {
    const script = html.split('<script>').at(-1).split('</script>')[0].replace(/\binit\(\);\s*$/,'');
    const noop=()=>{};
    const context=vm.createContext({window:{addEventListener:noop},document:{addEventListener:noop},setTimeout:noop});
    vm.runInContext(script,context);
    const result=vm.runInContext(`(() => {
        const noop = () => {};
        audioCtx={currentTime:0,createBufferSource:()=>({start:noop,connect:noop,playbackRate:{}}),
                  createGain:()=>({connect:noop, gain:{setValueAtTime:noop,exponentialRampToValueAtTime:noop}})};
        let count=0, maxError=0;
        for(const layer of VELOCITY_LAYERS) {
            loadedLayers.add(layer);
            sampleBuffers[layer]=Object.fromEntries(AVAILABLE_SAMPLES.map(k=>[k,{}]));
            for (let i=0;i<AVAILABLE_SAMPLES.length;i++){
                const raw=playNote(21+3*i,1,true,layer,0).source.playbackRate.value;
                const shifted=playNote(21+3*i,1,true,layer,15,true).source.playbackRate.value;
                maxError=Math.max(maxError, Math.abs(1200*Math.log2(shifted)+SAMPLE_DEVIATIONS[layer][i]-15), Math.abs(raw-1));
                count++;
            }
        }
        return {maxError,count};
    })()`,context);
    assert.equal(result.count,180);
    assert.ok(result.maxError<1e-6);
});
