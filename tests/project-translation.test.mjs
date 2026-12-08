import test from 'node:test';
import assert from 'node:assert/strict';
import {translationChunks,translateProjectText} from '../sanity/translate-project.mjs';
test('long Arabic and emoji chunks respect the UTF-8 request limit',()=>{
 for(const text of ['هذه تجربة تصميم '.repeat(150),'🙂'.repeat(200),'ط'.repeat(900)]) {
  const chunks=translationChunks(text);
  assert.ok(chunks.every(x=>Buffer.byteLength(x,'utf8')<=450));
  assert.equal(chunks.join('').replace(/\s/g,''),text.replace(/\s/g,''));
 }
});
test('translation preserves paragraphs and only uses the translation lookup endpoint',async()=>{
 const urls=[];
 const result=await translateProjectText('مرحبا\n\nتصميم',{fetcher:async url=>{urls.push(new URL(url));return {ok:true,json:async()=>({responseStatus:200,responseData:{translatedText:'English'}})};}});
 assert.equal(result,'English\n\nEnglish');
 assert.ok(urls.every(u=>u.pathname==='/get'&&u.searchParams.get('langpair')==='ar|en'));
});
test('quota and service failures never produce an English value',async()=>{
 for(const data of [{quotaFinished:true,responseStatus:200},{responseStatus:403},{responseStatus:200,responseData:{}}]) {
  await assert.rejects(translateProjectText('نص',{fetcher:async()=>({ok:true,json:async()=>data})}));
 }
});
