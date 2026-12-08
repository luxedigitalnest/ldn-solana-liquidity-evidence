import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const base={name:'SOL / USDC',reserveUsd:100000,volume24hUsd:50000,turnover:.5,ageDays:10,transactions24h:1000};
for(const path of ['docs/app.js','public/app.js']){
 const source=await readFile(new URL('../'+path,import.meta.url),'utf8');
 const body=source.match(/function observations\(r\)\{[^\n]+\}/)?.[0];assert.ok(body);const observe=vm.runInNewContext('('+body+')');
 test(path+' ordinary pool',()=>assert.equal(observe(base),'No rule triggered'));
 test(path+' unicode name is a verification cue, not a fraud allegation',()=>assert.match(observe({...base,name:'ՍЅᎠТ / USDC'}),/Non-ASCII name/));
 test(path+' high volume and low transaction count',()=>assert.match(observe({...base,volume24hUsd:1000000,transactions24h:12}),/High reported volume/));
 test(path+' unknown counts do not trigger sparse activity rule',()=>assert.doesNotMatch(observe({...base,volume24hUsd:1000000,transactions24h:null}),/High reported volume/));
 test(path+' original missing and turnover warnings preserved',()=>assert.match(observe({...base,reserveUsd:null,turnover:11}),/Missing metrics.*Turnover/));
}
