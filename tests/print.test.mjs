import test from 'node:test';import assert from 'node:assert/strict';import {generate} from '../js/pdf.mjs';
import {W,H} from '../js/core.mjs';
// Inject a minimal test double. No third-party PDF parser is used in these tests.
const src={getPageCount:()=>2,getPage:()=>({getCropBox:()=>({x:0,y:0,width:W,height:H}),getRotation:()=>({angle:0})})};
globalThis.document={createElement:()=>({}),head:{append(s){queueMicrotask(()=>s.onload());}}};
globalThis.PDFLib={degrees:x=>x,PDFDocument:{create:async()=>({pages:[],embedPage:async()=>({}),addPage(s){const p={getWidth:()=>s[0],getHeight:()=>s[1],drawPage(){}};this.pages.push(p);return p;},async save(){return new TextEncoder().encode(JSON.stringify(this.pages.map(p=>[p.getWidth(),p.getHeight()])));}}),load:async b=>{const s=new TextDecoder().decode(b);if(s==='source')return src;const p=JSON.parse(s);return {getPageCount:()=>p.length,getPages:()=>p.map(([w,h])=>({getWidth:()=>w,getHeight:()=>h}))};}}};
const label=(pages=[0,1])=>({id:'L',code:'SPXID1234567890',docId:'D',pages,crops:{}});
const bytes=new TextEncoder().encode('source');
test('generator fails atomically on missing source',async()=>assert.rejects(generate([label()],async()=>null),/tidak ditemukan/));
test('generator fails on missing continuation page',async()=>assert.rejects(generate([label([0,2])],async()=>bytes),/tidak valid/));
test('generator accounts for every output page in manifest',async()=>{const result=await generate([label()],async()=>bytes);assert.deepEqual(result.entries[0].output,[1,2]);assert.deepEqual(result.entries[0].pages,[0,1]);});
