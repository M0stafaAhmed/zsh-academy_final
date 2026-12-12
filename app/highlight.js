'use strict';
function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
// Tokenize original text once. Never process generated HTML.
function highlight(code) {
  const pattern = /#[^\r\n]*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\$\{[^}]+\}|\$[A-Za-z_][A-Za-z0-9_]*|\b(?:if|then|else|elif|fi|for|do|done|while|until|case|esac|in|function|return|local|typeset|setopt|source|export|echo|print|read|exit|break|continue|trap|shift|wait|true|false|set|unset|autoload|zmodload|compdef|zstyle|bindkey|repeat|emulate)\b|\b[0-9]+\b/g;
  let output = '', offset = 0;
  for (const match of String(code).matchAll(pattern)) {
    const token = match[0];
    const kind = token[0] === '#' ? 'comment' : token[0] === '"' || token[0] === "'" ? 'string' : token[0] === '$' ? 'var' : /^\d/.test(token) ? 'num' : 'keyword';
    output += escHtml(code.slice(offset,match.index)) + '<span class="t-' + kind + '">' + escHtml(token) + '</span>';
    offset = match.index + token.length;
  }
  return output + escHtml(code.slice(offset));
}
