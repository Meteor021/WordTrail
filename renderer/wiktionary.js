'use strict';

const WIKI_PARTS_OF_SPEECH = [
  [/^(專有名[詞词]|专有名[詞词]|名[詞词])$/, 'n.'],
  [/^(及物|不及物|助|情態|情态)?動詞$|^(及物|不及物|助|情态)?动词$/, 'v.'],
  [/^形容[詞词]$/, 'adj.'],
  [/^副[詞词]$/, 'adv.'],
  [/^代[詞词]$/, 'pron.'],
  [/^[介前]置?[詞词]$/, 'prep.'],
  [/^[連连]接?[詞词]$/, 'conj.'],
  [/^[感嘆叹]{1,2}[詞词]$/, 'int.'],
  [/^冠[詞词]$/, 'art.'],
  [/^[數数][詞词]$/, 'num.'],
  [/^(短[語语]|習語|习语|成[語语]|俗[語语])$/, 'phrase.'],
];

function wiktionaryMeaning(entry) {
  if (!entry) return null;
  // Parse in inert template content and copy plain text only.
  const template = document.createElement('template');
  template.innerHTML = entry.html;
  const article = template.content.querySelector('.mw-parser-output') || template.content;
  const groups = new Map();
  let english = false;
  let part = null;
  for (const block of article.children) {
    const heading = block.matches('h2,h3,h4,h5') ? block : block.querySelector(':scope > h2, :scope > h3, :scope > h4, :scope > h5');
    if (heading) {
      const label = heading.textContent.trim();
      if (heading.tagName === 'H2') {
        english = /^(英[語语]|English)$/i.test(label);
        part = english ? '' : null;
      } else {
        part = WIKI_PARTS_OF_SPEECH.find(([pattern]) => pattern.test(label))?.[1] ??
          (/^(定[義义]|[釋释][義义]|含[義义]|解[釋释]|[發发]音)$/.test(label) ? '' : null);
      }
      continue;
    }
    if (!english || part === null || block.tagName !== 'OL') continue;
    const meanings = groups.get(part) || [];
    for (const item of block.querySelectorAll(':scope > li')) {
      const meaning = item.cloneNode(true);
      meaning.querySelectorAll('ul,ol,dl,table,style,script,sup.reference,.mw-editsection').forEach((child) => child.remove());
      const text = meaning.textContent.replace(/\s+/g, ' ').trim();
      if (/[\u3400-\u9fff]/.test(text) && text.length <= 220 && !meanings.includes(text)) meanings.push(text);
    }
    if (meanings.length) groups.set(part, meanings);
  }
  if (!groups.size) return null;
  return {
    revision: entry.revision,
    translation: [...groups].map(([pos, senses]) => `${pos ? `${pos} ` : ''}${senses.slice(0, 10).join('；')}`).join('\n'),
  };
}

function wiktionaryUrl(meaning) {
  return `https://zh.wiktionary.org/w/index.php?oldid=${meaning.revision}`;
}
