import test from 'node:test';
import assert from 'node:assert/strict';
import { projectSchema } from '../sanity/schema.js';
import { articleSchema } from '../sanity/article.js';
import { localizedSchema } from '../sanity/localized.js';
import { improveStudioSchema } from '../sanity/studio-ux.mjs';

test('Studio organization preserves stored field names, types, validation and initial values',()=>{
  for(const original of [projectSchema,articleSchema]){
    const before=localizedSchema(original), after=improveStudioSchema(before);
    assert.ok(before.fields.every(f=>after.fields.some(n=>n.name===f.name)));
    for(const f of before.fields){const next=after.fields.find(n=>n.name===f.name);assert.equal(next.type,f.type);assert.equal(next.validation,f.validation);assert.equal(next.initialValue,f.initialValue);}
    for(const f of after.fields){
      for(const g of [f.group].flat().filter(Boolean)) assert.ok(after.groups.some(x=>x.name===g));
      if(f.fieldset)assert.ok(after.fieldsets.some(x=>x.name===f.fieldset));
    }
  }
});
test('Each case-study section keeps copy, layout and uploads together in page order',()=>{
  const s=improveStudioSchema(localizedSchema(projectSchema));
  for(const keys of [['summary','aboutMediaLayout','aboutImgMedia','aboutSecondImgMedia'],['researchLead','solutionMediaLayout','researchImgMedia','researchSecondImgMedia','solutionFullImgMedia'],['workingModel','workingMediaLayout','workingImgMedia','workingSecondImgMedia'],['resultBody','resultMediaLayout','resultImgMedia','resultSecondImgMedia','resultFullImgMedia']]){
    const fields=keys.map(k=>s.fields.find(f=>f.name===k));
    assert.ok(fields.every(f=>f.group==='story'));
    assert.ok(s.fields.indexOf(fields[1])<s.fields.indexOf(fields[2]));
  }
  assert.equal(s.fields.find(f=>f.name==='en').hidden,true);
  for(const key of ['mainTitle','cardTitle','cardDescription','field','timeline','role','projectType','summary','problemLead','problemExtra','researchLead','researchExtra','requirements','requirementsExtra','workingModel','resultTitle','resultBody']) {
    const ar=s.fields.find(f=>f.name===key), en=s.fields.find(f=>f.name===key+'En');
    assert.equal(ar.fieldset,en.fieldset);
    assert.equal(s.fieldsets.find(f=>f.name===ar.fieldset).options.columns,2);
  }
});
