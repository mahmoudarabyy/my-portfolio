"use client";
import {createElement as h, useEffect, useRef, useState} from 'react';
import {useFormValue, PatchEvent, set} from 'sanity';
import {translateProjectText} from './translate-project.mjs';

export default function ProjectEnglishInput(props) {
  const key = props.schemaType.options.legacyEnglishKey;
  const legacy = useFormValue(['en', key]);
  const arabic = useFormValue([key]);
  const [busy, setBusy] = useState(false), [message,setMessage] = useState(''), [preview,setPreview] = useState(null);
  const active = useRef(null);
  useEffect(()=>()=>active.current?.abort(),[]);
  useEffect(()=>{ active.current?.abort(); setPreview(null); setBusy(false); },[arabic]);
  async function translate() {
    const controller = new AbortController(); active.current = controller;
    setBusy(true); setMessage(''); setPreview(null);
    const timer = setTimeout(()=>controller.abort(),60000);
    try {
      const value = await translateProjectText(arabic,{signal:controller.signal});
      if (controller.signal.aborted) return;
      const decoder = document.createElement('textarea'); decoder.innerHTML = value;
      setPreview(decoder.value);
    } catch(error) { if (!controller.signal.aborted) setMessage(error.message); else setMessage('توقفت الترجمة؛ أعد المحاولة عند الحاجة.'); }
    finally { clearTimeout(timer); if(active.current===controller) setBusy(false); }
  }
  const buttonStyle={padding:'8px 12px',border:'1px solid currentColor',borderRadius:6,cursor:'pointer',background:'transparent',color:'inherit'};
  return h('div',null,
    props.renderDefault({...props,value:props.value ?? (typeof legacy==='string'?legacy:undefined),onChange:event=>props.onChange(PatchEvent.from(PatchEvent.from(event).patches.map(p=>p.type==='unset'&&!p.path?.length?set(''):p)))}),
    h('div',{style:{marginTop:10,display:'grid',gap:8}},
      h('button',{type:'button',style:buttonStyle,disabled:busy||props.readOnly||!arabic?.trim(),onClick:translate},busy?'جارٍ الترجمة…':'ترجم من العربي'),
      h('small',null,'MyMemory: يُرسل النص عند الضغط فقط. راجع الترجمة قبل اعتمادها.'),
      message&&h('p',{role:'alert'},message),
      preview!==null&&h('div',null,
        h('p',{dir:'ltr',style:{whiteSpace:'pre-wrap'}},preview),
        h('button',{type:'button',style:buttonStyle,disabled:props.readOnly,onClick:()=>{props.onChange(PatchEvent.from(set(preview)));setPreview(null);}},'اعتماد الترجمة في الخانة الإنجليزية'),
        h('button',{type:'button',style:buttonStyle,onClick:()=>setPreview(null)},'إلغاء')
      )
    )
  );
}
