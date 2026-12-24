/* Parte los textos de una lección en frases para leerlas en voz alta, sin cortar en «a. C.» ni en iniciales */
export function trozos(textos) {
  const out = [];
  for (const texto of textos.filter(Boolean)) {
    const limpio = String(texto).replace(/\ba\.\s?C\./g, 'antes de Cristo').replace(/\bd\.\s?C\./g, 'después de Cristo').replace(/\b[cC]\.\s(?=\d)/g, 'hacia ');
    let frase = '';
    for (const palabra of limpio.split(/\s+/).filter(Boolean)) {
      frase += (frase ? ' ' : '') + palabra;
      const fin = /[.!?…]["»)]?$/.test(palabra) && !/^[("«]?[A-Za-zÁÉÍÓÚÑ]\.$/.test(palabra);
      if (fin && frase.length > 30 || frase.length > 220 && /[,;:]$/.test(palabra)) { out.push(frase); frase = ''; }
    }
    if (frase) out.push(frase);
  }
  return out;
}
