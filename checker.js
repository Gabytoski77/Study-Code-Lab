/* Answer checker: flexible matching for shell commands and code, with "why it's wrong" feedback. */
(function (root) {
const VALUED = {
  docker: ['-p', '--publish', '--name', '-e', '--env', '-v', '--volume', '--tail', '-n', '--since', '-w', '--workdir', '-u', '--user'],
  kubectl: ['-n', '--namespace', '-o', '--output', '-f', '--filename', '-c', '--container', '--as', '-l', '--selector', '--replicas', '--tail'],
  tail: ['-n', '--lines'], head: ['-n', '--lines'],
  cut: ['-d', '-f'], sort: ['-k', '-t'], grep: ['-e', '-m', '-A', '-B', '-C'], awk: ['-F'],
  find: ['-name', '-iname', '-type', '-mtime', '-size', '-perm', '-user'],
  ps: [], journalctl: ['-u', '--unit', '--since', '-n', '-p'], last: ['-n'], checkov: ['-d', '--directory', '-f']
};
const NOEXPAND = { find: 1, terraform: 1 };

function cleanRaw(s) {
  return String(s || '')
    .replace(/\r/g, '')
    .replace(/[“”„«»]/g, '"')
    .replace(/[‘’‚′]/g, "'")
    .replace(/[–—]/g, '--')
    .replace(/ /g, ' ')
    .replace(/…/g, '...')
    .split('\n').map(l => l.replace(/^\s*(\$|>>>)\s+(?=\S)/, '')).join('\n')
    .replace(/\s+$/, '');
}

/* ---------- shell ---------- */
function shTok(seg) {
  const out = []; let cur = '', q = null, has = false;
  for (let i = 0; i < seg.length; i++) {
    const ch = seg[i];
    if (q) { if (ch === q) q = null; else cur += ch; continue; }
    if (ch === '"' || ch === "'") { q = ch; has = true; continue; }
    if (/\s/.test(ch)) { if (cur || has) out.push(cur); cur = ''; has = false; continue; }
    cur += ch;
  }
  if (cur || has) out.push(cur);
  return out;
}
function splitPipes(s) {
  const segs = []; let cur = '', q = null;
  for (const ch of s) {
    if (q) { if (ch === q) q = null; cur += ch; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === '|') { segs.push(cur); cur = ''; continue; }
    cur += ch;
  }
  segs.push(cur);
  return segs.map(x => x.trim());
}
function shCanonSeg(seg) {
  let t = shTok(seg);
  while (t[0] === 'sudo') t.shift();
  if (!t.length) return '';
  const cmd = t[0];
  const val = VALUED[cmd] || [];
  const pos = [cmd], flags = [];
  for (let i = 1; i < t.length; i++) {
    const tok = t[i];
    if (tok.startsWith('--') && tok.length > 2) {
      let [name, v] = tok.split(/=(.*)/s);
      if (v === undefined && val.includes(name) && i + 1 < t.length) v = t[++i];
      flags.push(v !== undefined ? name + '=' + v : name);
    } else if (tok.startsWith('-') && tok.length > 1 && !/^-\d+$/.test(tok)) {
      if (NOEXPAND[cmd] || tok.length === 2) {
        if (val.includes(tok) && i + 1 < t.length) flags.push(tok + '=' + t[++i]);
        else flags.push(tok);
        continue;
      }
      const first = '-' + tok[1];
      if (val.includes(first)) { flags.push(first + '=' + tok.slice(2)); continue; }
      const letters = tok.slice(1).split('');
      letters.forEach((l, k) => {
        const f = '-' + l;
        if (k === letters.length - 1 && val.includes(f) && i + 1 < t.length) flags.push(f + '=' + t[++i]);
        else flags.push(f);
      });
    } else pos.push(tok);
  }
  return pos.join('\u0002') + ' {' + flags.sort().join('\u0003') + '}';
}
function shCanon(s) { return splitPipes(s.replace(/\s+/g, ' ').trim()).map(shCanonSeg).join(' | '); }

/* ---------- code ---------- */
const PH = '\u0001';
function pullStrings(s, keepSingle) {
  const strs = [];
  const re = keepSingle
    ? /(^|[^A-Za-z0-9_])([fF]?)("(?:[^"\\\n]|\\.)*")/g
    : /(^|[^A-Za-z0-9_])([fF]?)("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')/g;
  const body = s.replace(re, (m, pre, f, str) => {
    const inner = str.slice(1, -1);
    const q = inner.includes('"') ? "'" : '"';
    strs.push(f.toLowerCase() + q + inner + q);
    return pre + PH + (strs.length - 1) + PH;
  });
  return { body, put: x => x.replace(new RegExp(PH + '(\\d+)' + PH, 'g'), (m, i) => strs[+i]) };
}
const OPS = /\s*([=+\-*/<>!:,()[\]{}%.])\s*/g;
function indentLevels(lines) {
  const ind = lines.map(l => l.match(/^[ \t]*/)[0].replace(/\t/g, '    ').length);
  const uniq = [...new Set(ind)].sort((a, b) => a - b);
  return ind.map(n => uniq.indexOf(n));
}
function pyCanon(s) {
  const { body, put } = pullStrings(s, false);
  let lines = body.split('\n').map(l => l.replace(/#.*$/, '').replace(/\s+$/, '')).filter(l => l.trim());
  const lv = indentLevels(lines);
  return lines.map((l, i) => '    '.repeat(lv[i]) + put(l.trim().replace(/\s+/g, ' ').replace(OPS, '$1'))).join('\n');
}
function hclCanon(s) {
  const { body, put } = pullStrings(s, true);
  const b = body.split('\n').map(l => l.replace(/(#|\/\/).*$/, '')).join(' ');
  return put(b.replace(/\s+/g, ' ').trim().replace(/\s*([={}[\],:()])\s*/g, '$1'));
}
function dockerCanon(s) {
  const { body, put } = pullStrings(s, true);
  return body.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'))
    .map(l => { l = l.replace(/\s+/g, ' ').replace(/\s*([[\],])\s*/g, '$1'); const sp = l.indexOf(' '); return sp < 0 ? l.toUpperCase() : l.slice(0, sp).toUpperCase() + l.slice(sp); })
    .map(put).join('\n');
}
function yamlCanon(s) {
  let lines = s.split('\n').map(l => l.replace(/\s+#.*$/, '').replace(/\s+$/, '')).filter(l => l.trim() && !l.trim().startsWith('#'));
  const lv = indentLevels(lines);
  return lines.map((l, i) => '  '.repeat(lv[i]) + l.trim().replace(/:\s+/, ': ').replace(/:\s*["'](.*)["']$/, ': $1')).join('\n');
}
/* ---------- SIEM queries and PowerShell ---------- */
function lowerOutside(s) { return s.replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|[^"']+/g, (m, q) => q ? q : m.toLowerCase()); }
const SPL_CMDS = /^(search|stats|table|sort|head|tail|where|eval|rex|top|rare|dedup|fields|rename|timechart|chart|count|transaction|bin|lookup|iplocation|eventstats|streamstats|fillnull)$/;
function splCanon(s) {
  s = s.replace(/'/g, '"').replace(/\s+/g, ' ').trim().replace(/^\|\s*/, '');
  s = s.toLowerCase();
  const segs = splitPipes(s).map(seg => seg
    .replace(/\s*(==|!=|>=|<=|=|>|<)\s*/g, '$1')
    .replace(/\s*,\s*/g, ',')
    .replace(/\(\s*/g, '(').replace(/\s*\)/g, ')')
    .replace(/\bsort\s+-\s+/g, 'sort -').replace(/\bsort\s+\+\s*/g, 'sort ')
    .replace(/\bcount\(\)/g, 'count').replace(/\bdc\(/g, 'distinct_count(')
    .trim());
  if (segs.length) {
    let first = segs[0].replace(/^search\s+/, '');
    const toks = shTok(first).map(t => /\s/.test(t) ? '"' + t + '"' : t);
    segs[0] = toks.sort().join(' ');
  }
  return segs.join(' | ');
}
function kqlCanon(s) {
  s = s.replace(/'/g, '"').replace(/\s+/g, ' ').trim();
  return splitPipes(s).map(seg => seg
    .replace(/\s*(==|!=|=~|!~|>=|<=|=|>|<|,|\(|\))\s*/g, '$1')
    .replace(/\bcount\(\)/g, 'count()')
    .trim()).join(' | ');
}
function psCanon(s) {
  s = lowerOutside(s.replace(/'/g, '"')).replace(/\s+/g, ' ').trim();
  return splitPipes(s).map(seg => {
    const t = shTok(seg); if (!t.length) return '';
    const pos = [t[0]], prm = [];
    for (let i = 1; i < t.length; i++) {
      const tok = t[i];
      if (/^-[a-z]/.test(tok)) {
        const nxt = t[i + 1];
        if (nxt !== undefined && !/^-[a-z]/.test(nxt)) { prm.push(tok + '=' + nxt); i++; } else prm.push(tok);
      } else pos.push(tok);
    }
    return pos.join('\u0002') + ' {' + prm.sort().join('\u0003') + '}';
  }).join(' | ');
}
function textCanon(s) {
  return s.replace(/\s+/g, ' ').trim().replace(/^["'`]+|["'`]+$/g, '').replace(/[.!]+$/, '').trim().toLowerCase();
}
const CANON = { sh: shCanon, py: pyCanon, hcl: hclCanon, docker: dockerCanon, yaml: yamlCanon, spl: splCanon, kql: kqlCanon, ps: psCanon, text: textCanon };

/* ---------- generic feedback ---------- */
function balance(s) {
  const pairs = { '(': ')', '[': ']', '{': '}' }, close = { ')': '(', ']': '[', '}': '{' };
  const st = []; let q = null;
  for (const ch of s) {
    if (q) { if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; continue; }
    if (pairs[ch]) st.push(ch);
    else if (close[ch]) { if (st.pop() !== close[ch]) return 'You have a ' + ch + ' that doesn\'t match an opening ' + close[ch] + '.'; }
  }
  if (q) return 'A quote ' + q + ' was opened but never closed.';
  if (st.length) return 'You opened a ' + st[st.length - 1] + ' but never closed it with ' + pairs[st[st.length - 1]] + '.';
  return null;
}
function generic(task, raw) {
  const mode = task.mode;
  if (mode === 'sh') {
    const b = balance(raw); if (b && /["']/.test(b)) return b;
    const sol = splitPipes(task.sol), mine = splitPipes(raw);
    if (sol.length > 1 && mine.length === 1) return 'This one needs a pipe |, joining two commands so the first one\'s output flows into the second.';
    const a = shTok(mine[0] || '').filter(x => x !== 'sudo'), e = shTok(sol[0]);
    if ((a[0] || '').toLowerCase() === e[0].toLowerCase() && a[0] !== e[0]) return 'Commands are case-sensitive on Linux. Use lowercase: ' + e[0];
    if (a[0] !== e[0]) return 'That\'s a different tool from what this task needs. Re-read the task: which command does that job?';
    if (e[1] && !/^-/.test(e[1]) && a[1] !== e[1] && ['docker', 'kubectl', 'terraform'].includes(e[0])) return 'Right tool. Check the action word right after ' + e[0] + '.';
    const ca = shCanon(raw), ce = shCanon(task.sol);
    const fa = (ca.match(/\{([^}]*)\}/) || [])[1] || '', fe = (ce.match(/\{([^}]*)\}/) || [])[1] || '';
    if (fa.split('\u0003').filter(Boolean).length < fe.split('\u0003').filter(Boolean).length) return 'Right command! You\'re missing an option (a flag that starts with -).';
    if (fa !== fe) return 'Right command, but check your options: one of the flags (or its value) isn\'t what the task asks for.';
    return 'Right command and flags. Check the rest: a name, path or value doesn\'t match the task.';
  }
  const b = balance(raw); if (b) return b;
  if (mode === 'py') {
    const lines = raw.split('\n');
    for (const l of lines) if (/^\s*(if|for|while|def|else|elif)\b/.test(l) && !/:\s*(#.*)?$/.test(l)) return 'Lines starting with if, for, def or else must end with a colon (:).';
    if (lines.length > 1 && /:\s*$/.test(lines[0]) && !/^\s+/.test(lines[1] || '')) return 'The line after a colon needs to be indented (4 spaces).';
  }
  if (mode === 'hcl' && /:/.test(raw.replace(/"[^"]*"/g, ''))) return 'HCL uses = between a setting and its value, not a colon.';
  if (mode === 'spl' || mode === 'kql') {
    const sol = splitPipes(task.sol), mine = splitPipes(raw);
    if (sol.length > mine.length) return 'You\'re missing a step. This search needs ' + sol.length + ' parts joined by pipes |, and you have ' + mine.length + '.';
    if (sol.length < mine.length) return 'This one needs fewer steps: ' + sol.length + ' part' + (sol.length > 1 ? 's' : '') + ' joined by pipes |.';
    const c = mode === 'spl' ? splCanon : kqlCanon, a = c(raw).split(' | '), e = c(task.sol).split(' | ');
    for (let i = 0; i < e.length; i++) if (a[i] !== e[i]) {
      const ea = (e[i].match(/^[a-z_]+/i) || [''])[0], aa = (a[i].match(/^[a-z_]+/i) || [''])[0];
      if (i > 0 && ea !== aa) return 'Step ' + (i + 1) + ' should start with a different command. Re-read what that step needs to do.';
      if (mode === 'kql' && ea.toLowerCase() === aa.toLowerCase() && ea !== aa) return 'KQL is case-sensitive. Check capital letters in step ' + (i + 1) + '.';
      return i === 0 ? 'The first part (what to search) doesn\'t match yet. Check the table, index or filter values.' : 'Step ' + (i + 1) + ' has the right command, but check the field names or values after it.';
    }
  }
  if (mode === 'text') return 'Not quite. Look at the evidence again and type just the answer, nothing extra.';
  return 'Not quite. Compare your answer with the task piece by piece, or tap Hint for a nudge.';
}

function check(task, input) {
  const raw = cleanRaw(input);
  if (!raw.trim()) return { ok: false, why: 'Type your answer in the box first.' };
  const canon = CANON[task.mode] || CANON.sh;
  let mine;
  try { mine = canon(raw); } catch (e) { mine = raw; }
  for (const a of task.accept) if (canon(cleanRaw(a)) === mine) return { ok: true, raw };
  for (const re of task.acceptRe || []) if (re.test(mine)) return { ok: true, raw };
  for (const [re, why] of task.mistakes || []) if (re.test(raw)) return { ok: false, why, raw };
  return { ok: false, why: generic(task, raw), raw };
}

root.Checker = { check, shCanon, pyCanon, hclCanon, dockerCanon, yamlCanon, splCanon, kqlCanon, psCanon, textCanon, cleanRaw };
})(typeof window !== 'undefined' ? window : globalThis);
