// Tiny C# highlighter that reproduces the prototype's hand-written markup:
//   <i>keyword</i>   <b>Member( / [Attribute]</b>   <em>"string" / // comment</em>
// Output is HTML-escaped except for those three tags.

const KEYWORDS = new Set([
  'if', 'else', 'for', 'foreach', 'while', 'return', 'void', 'float', 'int', 'bool', 'var', 'new',
  'public', 'private', 'protected', 'static', 'class', 'struct', 'true', 'false', 'null', 'using',
]);

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const TOKEN = /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*")|([A-Za-z_][A-Za-z0-9_]*)|([\s\S])/g;

export function highlight(code: string): string {
  let out = '';
  let prev = '';
  let m: RegExpExecArray | null;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(code))) {
    const [tok, comment, str, ident] = m;
    if (comment || str) out += `<em>${esc(tok)}</em>`;
    else if (ident) {
      const rest = code.slice(TOKEN.lastIndex);
      const isMemberCall = prev === '.' && /^\s*\(/.test(rest);
      const isAttribute = prev === '[' && /^\s*\]/.test(rest);
      if (KEYWORDS.has(ident)) out += `<i>${ident}</i>`;
      else if (isMemberCall || isAttribute) out += `<b>${ident}</b>`;
      else out += ident;
    } else out += esc(tok);
    if (!/\s/.test(tok)) prev = tok;
  }
  return out;
}

/** Plain text version (used for the faded code on landing tiles). */
export const stripCode = (code: string) => esc(code);
