import { projectBilingualFields } from "../lib/localization.mjs";
// Studio presentation only: field names and stored document shapes stay unchanged.
const sections = [
  ['card', 'الكارت والغلاف', 'basic', ['mainTitle','slug','cardTitle','cardDescription','icon','iconMedia','cardImage','cardImageMedia','featuredCover','coverImage','coverImageMedia','coverVideo']],
  ['details', 'معلومات المشروع', 'basic', ['field','year','timeline','role','projectType','categories','client']],
  ['about', '١. عن المشروع', 'story', ['summary','aboutMediaLayout','aboutImg','aboutImgMedia','aboutSecondImg','aboutSecondImgMedia']],
  ['challenge', '٢. التحدي', 'story', ['problemLead','problemExtra','problemImg','problemImgMedia']],
  ['solution', '٣. الحل', 'story', ['researchLead','researchExtra','solutionLead','solutionMediaLayout','researchImg','researchImgMedia','researchSecondImg','researchSecondImgMedia','solutionFullImg','solutionFullImgMedia']],
  ['requirements', '٤. ما الذي احتاجته التجربة؟', 'story', ['requirements','requirementsExtra','requirementsImg','requirementsImgMedia']],
  ['working', '٥. طريقة العمل', 'story', ['workingModel','workingMediaLayout','workingImg','workingImgMedia','workingSecondImg','workingSecondImgMedia']],
  ['roadmap', '٦. خارطة الطريق', 'story', ['solutionImg','solutionImgMedia']],
  ['result', '٦. نتيجة المشروع', 'story', ['resultTitle','resultBody','solutionExtra','resultMediaLayout','resultImg','resultImgMedia','resultSecondImg','resultSecondImgMedia','resultFullImg','resultFullImgMedia']],
  ['gallery', '٧. اكتشف جميع الشاشات', 'story', ['gallery']],
  ['awards', 'الجوائز — اختياري', 'story', ['awards']],
  ['links', 'الأزرار تحت اسم المشروع — كلها اختيارية', 'links', ['websiteUrl','behanceUrl','appStoreUrl','googlePlayUrl']],
  ['publish', 'الترتيب والظهور', 'publishing', ['sortOrder','featured','featuredOrder','cardLayout']],
];
const position = new Map(sections.flatMap(([id,title,group,keys],i)=>keys.map((key,j)=>[key,{id,group,rank:i*100+j}])));
function arrange(fields, english=false) {
  return fields.map(field=>{
    const slot=position.get(field.name);
    return slot ? {...field, fieldset:slot.id, ...(english?{}:{group:slot.group})} : field;
  }).sort((a,b)=>(position.get(a.name)?.rank??9999)-(position.get(b.name)?.rank??9999));
}
function fieldsets(fields, english=false) {
  return sections.filter(([id])=>fields.some(f=>f.fieldset===id)).map(([name,title,group])=>({
    name,title,...(english?{}:{group}),options:{collapsible:true,collapsed:!['card','details','links','publish'].includes(name)},
  }));
}
export function improveStudioSchema(schema) {
  if(schema.name==='project') {
    const fields=arrange(schema.fields).map(field => {
      if (['solutionImg','solutionImgMedia','client'].includes(field.name)) return {...field,hidden:true};
      if (field.name === 'en') return {...field, hidden:true, group:'publishing'};
      if (field.name === 'englishReady') return {...field, hidden:true, group:'publishing',description:'إعداد قديم؛ المشاريع المنشورة تظهر تلقائيًا في اللغتين.'};
      if (field.name === 'awards') return {...field, of:field.of.map(obj=>({...obj, groups:undefined, fields:obj.fields.map(f=>({...f,group:undefined,...(f.name==='en'?{hidden:true}:{})}))}))};
      if (projectBilingualFields.includes(field.name)) return {...field, title:'العربية', fieldset:'pair_'+field.name};
      return field;
    });
    for (const key of projectBilingualFields) {
      const source=schema.fields.find(f=>f.name===key);
      const {validation,initialValue,...rest}=source;
      const index=fields.findIndex(f=>f.name===key);
      fields.splice(index+1,0,{...rest,name:key+'En',title:'English',group:position.get(key)?.group || 'basic',fieldset:'pair_'+key,hidden:key==='client' ? true : rest.hidden,description:key==='timeline'?'اختياري. اتركه فارغًا لتحويل المدة تلقائيًا، مثل ٤ أسابيع إلى 4 weeks. النص المكتوب هنا له الأولوية.':'اكتب الترجمة أو استخدم زر ترجم من العربي، ثم راجعها قبل الاعتماد.',options:{...rest.options,legacyEnglishKey:key}});
    }
    return {...schema,groups:[
      {name:'basic',title:'١. بيانات المشروع',default:true},
      {name:'story',title:'٢. أقسام المشروع — عربي / English'},
      {name:'links',title:'٣. روابط وأزرار'},
      {name:'publishing',title:'٤. الظهور والترتيب'},
      {name:'shared',title:'حقول قديمة',hidden:true},
      {name:'ar',title:'العربية',hidden:true},
      {name:'en',title:'ترجمات قديمة',hidden:true},
    ],fields,fieldsets:[...fieldsets(fields),...projectBilingualFields.map(key=>({name:'pair_'+key,title:schema.fields.find(f=>f.name===key).title,group:position.get(key)?.group || 'basic',options:{columns:2}}))].sort((a,b)=>fields.findIndex(f=>f.fieldset===a.name)-fields.findIndex(f=>f.fieldset===b.name))};
  }

  if(schema.name==='article') {
    const mapping={title:'intro',slug:'intro',date:'intro',category:'intro',excerpt:'intro',cover:'intro',sections:'content',body:'legacy',buttonUrl:'action',buttonLabel:'action'};
    return {...schema,groups:schema.groups.map(g=>g.name==='ar'?{...g,title:'المقال والأقسام'}:g.name==='shared'?{...g,title:'الغلاف والروابط'}:g),fieldsets:[
      {name:'intro',title:'عنوان المقال وبياناته'},
      {name:'content',title:'محتوى المقال'},
      {name:'legacy',title:'محتوى قديم — اختياري',options:{collapsible:true,collapsed:true}},
      {name:'action',title:'زر نهاية المقال — اختياري',options:{collapsible:true,collapsed:true}},
    ],fields:schema.fields.map(f=>mapping[f.name]?{...f,fieldset:mapping[f.name]}:f)};
  }
  return schema;
}
