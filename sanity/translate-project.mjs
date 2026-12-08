const encoder = new TextEncoder();
export function translationChunks(text, limit = 450) {
  const chunks = [];
  let chunk = '';
  for (const word of text.split(/(\s+)/u)) {
    if (encoder.encode(chunk + word).length <= limit) { chunk += word; continue; }
    if (chunk.trim()) chunks.push(chunk.trim());
    chunk = '';
    for (const char of word) {
      if (encoder.encode(chunk + char).length > limit) { chunks.push(chunk.trim()); chunk = ''; }
      chunk += char;
    }
  }
  if (chunk.trim()) chunks.push(chunk.trim());
  return chunks;
}
export async function translateProjectText(text, {fetcher = fetch, signal} = {}) {
  if (!text?.trim()) throw new Error('اكتب النص العربي أولًا.');
  if (text.length > 5000) throw new Error('النص أطول من الحد المجاني اليومي (٥٠٠٠ حرف). ترجم أجزاء أصغر.');
  const paragraphs = [];
  for (const paragraph of text.split(/\n/)) {
    const translated = [];
    for (const chunk of translationChunks(paragraph)) {
      const params = new URLSearchParams({q:chunk,langpair:'ar|en',mt:'1'});
      const response = await fetcher('https://api.mymemory.translated.net/get?' + params, {signal});
      if (!response.ok) throw new Error('خدمة الترجمة غير متاحة الآن. جرّب لاحقًا.');
      const data = await response.json();
      if (data.quotaFinished || Number(data.responseStatus) === 429) throw new Error('انتهى الحد المجاني للترجمة اليوم. يمكنك كتابة الترجمة يدويًا أو المحاولة غدًا.');
      if (Number(data.responseStatus) !== 200 || typeof data.responseData?.translatedText !== 'string') throw new Error('تعذرت الترجمة. لم يتم تغيير النص الحالي.');
      translated.push(data.responseData.translatedText);
    }
    paragraphs.push(translated.join(' '));
  }
  return paragraphs.join('\n');
}
