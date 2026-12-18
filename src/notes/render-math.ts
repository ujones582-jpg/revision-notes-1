import katex from 'katex';

// The imported notes sometimes encode a subscript inside another subscript.
// KaTeX otherwise faithfully renders the extra, empty subscript level.
export function normalizeLatex(source: string): string {
  let s = source;
  let at = s.indexOf('_{_{');
  while (at !== -1) {
    let depth = 1, end = at + 4;
    for (; end < s.length && depth; end++) {
      if (s[end] === '\\') { end++; continue; }
      if (s[end] === '{') depth++;
      if (s[end] === '}') depth--;
    }
    if (depth || s[end] !== '}') break;
    s = s.slice(0, at) + '_{' + s.slice(at + 4, end - 1) + '}' + s.slice(end + 1);
    at = s.indexOf('_{_{');
  }
  return s;
}

function extractLatex(mathml: string): string {
  const match = mathml.match(/<annotation\s+encoding="application\/x-tex">([\s\S]*?)<\/annotation>/);
  return match ? match[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&') : '';
}

export function renderRevisionMath(mathml: string, latex?: string, displayMode = false): string {
  const source = latex || extractLatex(mathml);
  // Four legacy answer choices contain MathML only and need no vector accents.
  if (!source) return mathml;
  try {
    return katex.renderToString(normalizeLatex(source), {
      displayMode, output: 'htmlAndMathml', throwOnError: true, strict: false, trust: false,
    });
  } catch {
    return mathml;
  }
}
