/* Study Coach content: topics, labs (4 weeks x 2 per topic), roadmap, news. */
(function () {
const N = (id, x, y, l, c = 'p') => ({ id, t: 'node', x, y, l, c });
const B = (id, x, y, n, l, c = 'p') => ({ id, t: 'box', x, y, n, l, c });
const C = (id, x, y, l, c = 'p') => ({ id, t: 'chip', x, y, l, c });
const T = (id, x, y, l) => ({ id, t: 'txt', x, y, l, c: 'm' });

const TOPICS = [
  { id: 'py', name: 'Python', badge: 'Py', color: '#f5c451', blurb: 'Reads close to plain English. Great for scripts and log work.', shell: 'py' },
  { id: 'lx', name: 'Linux', badge: '$_', color: '#4ade9b', blurb: 'The command line every SOC lives in. Practice in WSL.', shell: 'sh' },
  { id: 'tf', name: 'Terraform', badge: 'TF', color: '#b69cff', blurb: 'Cloud blueprints as code. Spot risky settings before they ship.', shell: 'sh' },
  { id: 'dk', name: 'Docker', badge: 'Dk', color: '#5cc8ff', blurb: 'Apps packed in boxes. Run tools and sandboxes safely.', shell: 'sh' },
  { id: 'k8', name: 'Kubernetes', badge: 'K8s', color: '#7f9cff', blurb: 'Runs containers at scale. Know where workloads hide.', shell: 'sh' }
];

const LABS = [
/* ============================ PYTHON ============================ */
{ id: 'py1', topic: 'py', week: 1, title: 'Print: make Python talk', min: 10,
  analogy: 'print() is Python\'s megaphone: whatever you hand it, it announces on the screen.',
  learn: [
    'A [[function|A named, reusable action. You run it by writing its name followed by parentheses.]] is an action with a name. `print()` is the first one everyone learns: put something inside the parentheses and Python shows it on screen.',
    'Text must be wrapped in quotes so Python knows it is a [[string|A piece of text. Python spots strings by the quotes around them: "like this" or \'like this\'.]] and not a name it should look up. Without quotes, Python thinks `Login` is a variable and fails.'
  ],
  steps: ['Write the function name: `print`', 'Open a parenthesis: `(`', 'Put your text inside quotes: `"Login failed"`', 'Close the parenthesis: `)`'],
  viz: { file: 'hello.py', lang: 'py', code: ['print("Login failed")'], steps: [
    { ln: 0, cap: 'Python reads the function name first: print', add: [C('fn', 22, 30, 'print()', 'p')] },
    { ln: 0, cap: 'The quotes mark a string: plain text, not a command', add: [B('s', 58, 30, 'string', '"Login failed"', 'g')], e: [['fn', 's']] },
    { ln: 0, cap: 'print sends the text to your screen, without the quotes', add: [B('scr', 58, 74, 'screen', 'Login failed', 'b')], e: [['fn', 's'], ['s', 'scr']] }
  ] },
  task: { mode: 'py', file: 'hello.py', prompt: 'Print the message **Login failed** (with that capital L).',
    accept: ['print("Login failed")'],
    mistakes: [
      [/^\s*print\s*\(\s*Login failed\s*\)/m, 'Without quotes, Python treats Login and failed as variable names, which don\'t exist, so you\'d get an error. Wrap the text in quotes.'],
      [/^\s*Print/m, 'Python is case-sensitive: Print and print are different names. Only lowercase print exists.'],
      [/^\s*print\s+["']/m, 'In Python 3, print needs parentheses: print("..."). Writing print "..." is old Python 2 style and is a SyntaxError today.'],
      [/["']login failed["']/, 'Close! Text inside quotes is printed exactly as typed, so the capital L matters here.']
    ],
    hints: ['Start with the function name, then parentheses: print( ... )', 'Text needs quotes around it, like this: print("...")'],
    sol: 'print("Login failed")', out: 'Login failed' },
  check: [
    { q: 'What happens when you run print(Hello) with no quotes?', o: ['It prints Hello', 'An error: Python looks for a variable called Hello', 'It prints nothing'], a: 1, why: 'Without quotes, Hello is treated as a variable name. No such variable exists, so Python raises a NameError.' }
  ],
  soc: 'Triage scripts use print() to report what they found, like "42 failed logins from 10.0.0.5", so you can read the result at a glance.',
  wsl: 'In WSL, type python3 to open Python, then try your line. Type exit() to leave.' },

{ id: 'py2', topic: 'py', week: 1, title: 'Variables: labeled boxes', min: 12,
  analogy: 'A variable is a labeled storage box: the label is the name, and what\'s inside is the value.',
  learn: [
    '`ip = "10.0.0.5"` puts the text "10.0.0.5" into a box labeled ip. The `=` sign means "store this", not "equals" like in math. That\'s called [[assignment|Storing a value under a name. The name goes on the left of =, the value on the right.]].',
    'Writing the name later, with no quotes, opens the box: `print(ip)` shows 10.0.0.5. Assigning again replaces what\'s inside. Names are lowercase with underscores, no spaces: `src_ip`.'
  ],
  steps: ['Pick a name: `user`', 'Add `=` to store something', 'Put the value on the right: `"admin"`', 'Use the name (no quotes) to read it: `print(user)`'],
  viz: { file: 'vars.py', lang: 'py', code: ['ip = "10.0.0.5"', 'print(ip)'], steps: [
    { ln: 0, cap: 'Python makes a box and labels it ip', add: [B('ip', 30, 40, 'ip', ' ', 'p')] },
    { ln: 0, cap: 'The value on the right goes inside the box', set: { ip: { l: '"10.0.0.5"', c: 'g' } } },
    { ln: 1, cap: 'print(ip) opens the box and shows what\'s inside', add: [B('scr', 72, 40, 'screen', '10.0.0.5', 'b')], e: [['ip', 'scr']] }
  ] },
  task: { mode: 'py', file: 'vars.py', rows: 3, prompt: 'Create a variable named **user** holding the text **admin**, then print it. (2 lines)',
    accept: ['user = "admin"\nprint(user)'],
    mistakes: [
      [/print\s*\(\s*["']user["']\s*\)/, 'With quotes, Python prints the literal word user, not what\'s inside the box. Drop the quotes to use the variable.'],
      [/user\s*=\s*admin\b/, 'admin needs quotes because it\'s text. Without them Python looks for a variable named admin.'],
      [/^\s*User\s*=/m, 'Names are case-sensitive, and the task asks for lowercase user.'],
      [/["']admin["']\s*=\s*user/, 'Name on the left, value on the right: user = "admin".'],
      [/user\s*==\s*["']admin/, '== compares two things. To store a value, use a single =.']
    ],
    hints: ['Line 1 stores the value: name = value. Line 2 prints the name.', 'Line 1: user = "admin". Line 2 uses print() with the name, no quotes.'],
    sol: 'user = "admin"\nprint(user)', out: 'admin' },
  check: [
    { q: 'After x = 5 and then x = 9, what does print(x) show?', o: ['5', '9', '5 and 9'], a: 1, why: 'Assigning again replaces the value in the box. Only the latest one, 9, remains.' },
    { q: 'Which is a valid variable name?', o: ['src ip', 'src_ip', '2ip'], a: 1, why: 'Names can\'t contain spaces or start with a digit. Underscores are the standard way to join words.' }
  ],
  soc: 'Analysts store indicators like a suspicious IP or file hash in a variable, so one script can check that same value against many logs.' },

{ id: 'py3', topic: 'py', week: 2, title: 'Numbers and f-strings', min: 12,
  analogy: 'An f-string is a fill-in-the-blanks form: Python drops your variables into the {} slots.',
  learn: [
    'Numbers have no quotes: `failed = 3` stores an [[integer|A whole number like 3 or 250. Python calls this type int.]]. You can do math with it: `failed + 1`. But "3" in quotes is text, and "3" + 1 crashes.',
    'To mix text and numbers, put `f` right before the opening quote and the variable name in curly braces: `f"{failed} failed logins"`. Python fills in the slot when it runs.'
  ],
  steps: ['Start with `print(`', 'Type `f` right before the quote', 'Write the sentence and put `{count}` where the number goes', 'Close the quote and the parenthesis'],
  viz: { file: 'count.py', lang: 'py', code: ['failed = 3', 'failed = failed + 2', 'print(f"{failed} failed logins")'], steps: [
    { ln: 0, cap: 'A number goes in the box. No quotes needed', add: [B('f', 26, 36, 'failed', '3', 'a')] },
    { ln: 1, cap: 'Python works out the right side first: 3 + 2 = 5', set: { f: { l: '5' } }, add: [C('m', 26, 72, '3 + 2', 'm')] },
    { ln: 2, cap: 'The f-string fills the {failed} slot with 5', rm: ['m'], add: [B('o', 70, 36, 'f-string', '"{failed} failed logins"', 'p')], e: [['f', 'o']] },
    { ln: 2, cap: 'Result on screen: the slot is replaced by the value', set: { o: { n: 'screen', l: '5 failed logins', c: 'b' } }, e: [['f', 'o']] }
  ] },
  task: { mode: 'py', file: 'count.py', given: 'count = 7', prompt: 'A variable **count = 7** already exists. Print exactly **7 alerts today** using an f-string with count.',
    accept: ['print(f"{count} alerts today")', 'count = 7\nprint(f"{count} alerts today")'],
    mistakes: [
      [/print\s*\(\s*["']\{\s*count\s*\}/, 'Missing the f before the quotes. Without it, Python prints {count} literally instead of filling in 7.'],
      [/print\s*\(\s*f?["']7 alerts/, 'That prints the right words, but the 7 is typed by hand. Use {count} so it updates when the number changes.'],
      [/f["']\(count\)/, 'Use curly braces {count}, not parentheses, for the slot.'],
      [/count\s*\+\s*["']/, 'Adding a number to text raises a TypeError. An f-string avoids that.'],
      [/f\s+["']/, 'The f has to touch the quote: f"..." with no space.']
    ],
    hints: ['Put the letter f right before the opening quote: print(f"...")', 'Inside the quotes, write {count} where the number should appear: print(f"{count} ...")'],
    sol: 'print(f"{count} alerts today")', out: '7 alerts today' },
  check: [
    { q: 'What does print("3" + "4") show?', o: ['7', '34', 'An error'], a: 1, why: 'Both are strings (they have quotes), so + glues the text together: 34.' }
  ],
  soc: 'Report lines like f"{count} failed logins from {ip}" are how scripts summarize findings for a ticket or a chat alert.' },

{ id: 'py4', topic: 'py', week: 2, title: 'If and else: the bouncer', min: 13,
  analogy: 'if is a nightclub bouncer: it checks a condition and only lets the indented code in when the answer is True.',
  learn: [
    'A [[condition|A question whose answer is True or False, like failed > 5.]] uses comparisons: `>` `<` `>=` `<=` `==` (equal) and `!=` (not equal). Careful: `==` asks "equal?" while `=` stores.',
    'The if line ends with a colon, and the lines that belong to it are [[indented|Shifted right by 4 spaces. Python uses indentation to know which lines belong to the if.]]. `else:` catches everything else.'
  ],
  steps: ['Write `if`, then the condition: `failed > 5`', 'End the line with a colon `:`', 'Next line: indent 4 spaces', 'Write what should happen: `print("ALERT")`'],
  viz: { file: 'alert.py', lang: 'py', code: ['failed = 8', 'if failed > 5:', '    print("ALERT")', 'else:', '    print("ok")'], steps: [
    { ln: 0, cap: 'failed holds 8', add: [B('f', 18, 40, 'failed', '8', 'a')] },
    { ln: 1, cap: 'The bouncer asks: is 8 greater than 5?', add: [N('q', 50, 40, '?', 'p')], e: [['f', 'q']] },
    { ln: 1, cap: 'Yes, so the answer is True', set: { q: { l: 'T', c: 'g' } }, add: [C('t', 50, 72, 'True', 'g')] },
    { ln: 2, cap: 'True lets the indented line run', add: [B('s', 82, 26, 'screen', 'ALERT', 'r')], e: [['f', 'q'], ['q', 's']] },
    { ln: 3, cap: 'else is skipped this time', add: [B('k', 82, 66, 'else', 'skipped', 'm')], e: [['f', 'q'], ['q', 's']] }
  ] },
  task: { mode: 'py', file: 'alert.py', given: 'failed = 8', rows: 3, prompt: 'With **failed = 8** already set, write an if that prints **ALERT** when failed is greater than 5. (2 lines, indent the second)',
    accept: ['if failed > 5:\n    print("ALERT")', 'if 5 < failed:\n    print("ALERT")'],
    mistakes: [
      [/^\s*if[^\n:]*\n/m, 'The if line must end with a colon (:). It tells Python an indented block is coming.'],
      [/^\s*if[^\n]*:\s*\nprint/m, 'The print line needs indenting (4 spaces) so Python knows it belongs inside the if. Use the indent key in the bar.'],
      [/=>/, 'The operator is >, not =>.'],
      [/if\s+failed\s*=\s*[^=]/, 'A single = stores a value. In a condition, use a comparison like > or ==.'],
      [/>=\s*5/, 'Close, but >= 5 would also fire at exactly 5. The task says greater than 5, so use >.'],
      [/>\s*6/, 'That works for 8, but the task says greater than 5. Match the threshold exactly.'],
      [/print\s*\(\s*ALERT\s*\)/, 'ALERT needs quotes. Without them Python looks for a variable named ALERT.']
    ],
    hints: ['Line 1: if, then the comparison, then a colon.', 'if failed > 5:   then on the next line, 4 spaces and print("ALERT")'],
    sol: 'if failed > 5:\n    print("ALERT")', out: 'ALERT' },
  check: [
    { q: 'Which line checks whether user equals "root"?', o: ['if user = "root":', 'if user == "root":', 'if user == "root"'], a: 1, why: 'A single = stores, so it\'s a SyntaxError in a condition. The third is missing its colon.' }
  ],
  soc: 'Detection rules are ifs at heart: if failed logins go over a threshold, raise an alert. SIEM rules work the same way.' },

{ id: 'py5', topic: 'py', week: 3, title: 'Lists and for loops', min: 13,
  analogy: 'A list is a playlist; a for loop presses play and handles one track at a time.',
  learn: [
    'A list holds many values in order: `ips = ["10.0.0.5", "8.8.8.8", "10.0.0.9"]`, with square brackets and commas. Lists count from 0, so `ips[0]` is the first item. `len(ips)` counts them.',
    '`for ip in ips:` repeats the indented block once per item. The [[loop variable|A temporary name that holds the current item on each pass of the loop.]] (ip here) holds a different item each time around.'
  ],
  steps: ['Write `for`, a name for one item, `in`, then the list', 'End with a colon', 'Indent the next line', 'Use the single-item name inside: `print(user)`'],
  viz: { file: 'loop.py', lang: 'py', code: ['ips = ["10.0.0.5", "8.8.8.8", "10.0.0.9"]', 'for ip in ips:', '    print(ip)'], steps: [
    { ln: 0, cap: 'A list: three values in order, counted from 0', add: [B('a', 20, 36, '[0]', '10.0.0.5', 'p'), B('b', 50, 36, '[1]', '8.8.8.8', 'p'), B('c', 80, 36, '[2]', '10.0.0.9', 'p')] },
    { ln: 1, cap: 'Pass 1: ip holds the first item', add: [C('ip', 20, 66, 'ip', 'a')] },
    { ln: 2, cap: 'The indented line runs for that item', set: { a: { c: 'g' } }, add: [T('o', 50, 90, 'printed: 10.0.0.5')] },
    { ln: 1, cap: 'Pass 2: ip moves to the next item', set: { ip: { x: 50 }, b: { c: 'g' }, o: { l: 'printed: 10.0.0.5, 8.8.8.8' } } },
    { ln: 1, cap: 'Pass 3, then the loop ends: no items left', set: { ip: { x: 80 }, c: { c: 'g' }, o: { l: 'printed all 3' } } }
  ] },
  task: { mode: 'py', file: 'loop.py', given: 'users = ["root", "admin", "guest"]', rows: 3, prompt: 'The list **users** already exists. Write a for loop that prints each user. (2 lines)',
    accept: ['for user in users:\n    print(user)'],
    acceptRe: [/^for ([A-Za-z_]\w*) in users:\n {4}print\(\1\)$/],
    mistakes: [
      [/print\s*\(\s*users\s*\)/, 'That prints the whole list on every pass. Print the loop variable (the single item) instead.'],
      [/^\s*for\s+\w+\s+in\s+users\s*\n/m, 'The for line must end with a colon (:).'],
      [/for\s+\w+\s+of\s+/, 'Python uses in, not of (that\'s JavaScript).'],
      [/:\s*\nprint/, 'Indent the print line 4 spaces so it repeats inside the loop.'],
      [/for\s+users\s+in/, 'The list goes after in. Before in, pick a new name for a single item: for user in users:']
    ],
    hints: ['Shape: for NAME in users:  then an indented line using NAME.', 'for user in users:   then 4 spaces and print(user)'],
    sol: 'for user in users:\n    print(user)', out: 'root\nadmin\nguest' },
  check: [
    { q: 'ips = ["a", "b", "c"]. What is ips[1]?', o: ['"a"', '"b"', '"c"'], a: 1, why: 'Lists count from 0, so index 1 is the second item.' }
  ],
  soc: 'You\'ll loop over lists of IPs, usernames or file hashes and check each one against a blocklist or threat-intel feed.' },

{ id: 'py6', topic: 'py', week: 3, title: 'Dictionaries: counting things', min: 14,
  analogy: 'A dictionary is a coat check: hand over the ticket (the key) and get back the coat (the value).',
  learn: [
    '`counts = {"10.0.0.5": 3}` links a [[key|The lookup label in a dictionary. Each key appears only once.]] to a value. Read it with square brackets: `counts["10.0.0.5"]` gives 3.',
    'Update it the same way: `counts["10.0.0.5"] += 1` adds one. A brand new key is added by assigning to it. Reading a missing key crashes with a KeyError, so `counts.get("x", 0)` is the safe version that returns 0 instead.'
  ],
  steps: ['Name the dictionary: `counts`', 'Add the key in square brackets: `counts["root"]`', 'Add one with `+= 1`'],
  viz: { file: 'count.py', lang: 'py', code: ['counts = {"10.0.0.5": 3}', 'counts["10.0.0.5"] += 1', 'counts["8.8.8.8"] = 1'], steps: [
    { ln: 0, cap: 'One key linked to one value', add: [C('k1', 30, 30, '"10.0.0.5"', 'p'), B('v1', 70, 30, 'value', '3', 'a')], e: [['k1', 'v1']] },
    { ln: 1, cap: 'Look up the key, add 1 to its value', set: { v1: { l: '4', c: 'g' } } },
    { ln: 2, cap: 'A new key appears when you assign to it', add: [C('k2', 30, 70, '"8.8.8.8"', 'p'), B('v2', 70, 70, 'value', '1', 'a')], e: [['k1', 'v1'], ['k2', 'v2']] }
  ] },
  task: { mode: 'py', file: 'count.py', given: 'counts = {"root": 4}', prompt: 'The dictionary **counts = {"root": 4}** exists. Add 1 to the count for root, in one line.',
    accept: ['counts["root"] += 1', 'counts["root"] = counts["root"] + 1', 'counts["root"] = 1 + counts["root"]', 'counts["root"] = counts.get("root", 0) + 1', 'counts["root"] = counts.get("root") + 1'],
    mistakes: [
      [/counts\s*\[\s*root\s*\]/, 'root needs quotes: the key is the text "root". Without quotes Python looks for a variable named root.'],
      [/counts\.root/, 'Dictionaries use square brackets: counts["root"], not a dot.'],
      [/counts\s*\[\s*["']root["']\s*\]\s*=\s*5/, 'That types 5 by hand. Add 1 to whatever is there, so it works for any count.'],
      [/counts\s*\(\s*["']root/, 'Use square brackets for a key, not parentheses.'],
      [/=\s*\+\s*1/, 'It\'s +=, not =+. Writing x =+ 1 just sets x to positive 1.'],
      [/counts\s*\+=\s*1/, 'That tries to add 1 to the whole dictionary. Pick the key first: counts["root"].']
    ],
    hints: ['Point at the value first: counts["root"]', 'Then add one to it: counts["root"] += 1'],
    sol: 'counts["root"] += 1', out: "{'root': 5}" },
  check: [
    { q: 'counts = {}. What does counts["x"] do?', o: ['Returns 0', 'Raises a KeyError', 'Returns None'], a: 1, why: 'Reading a missing key crashes with KeyError. counts.get("x", 0) is the safe way.' }
  ],
  soc: 'Counting events per IP or per user with a dictionary is how you spot the one IP behind 500 failed logins.' },

{ id: 'py7', topic: 'py', week: 4, title: 'Splitting log lines', min: 14,
  analogy: 'split() is a paper cutter: it slices one long line into pieces wherever there\'s a space.',
  learn: [
    'A log line is just a string: `line = "Failed password for root from 10.0.0.5"`. Calling the [[method|A function that belongs to a value, called with a dot, like line.split().]] `line.split()` returns a list of words.',
    'Then pick a piece by index, counting from 0: the username is `parts[3]`, the IP is `parts[5]`. To test whether a word appears at all, use `"Failed" in line`, which gives True or False.'
  ],
  steps: ['Split the line: `parts = line.split()`', 'Count words from 0 to find the one you need', 'Print it with its index: `print(parts[3])`'],
  viz: { file: 'parse.py', lang: 'py', code: ['line = "Failed password for root from 10.0.0.5"', 'parts = line.split()', 'print(parts[5])'], steps: [
    { ln: 0, cap: 'One long string', add: [B('L', 50, 26, 'line', 'Failed password for root from 10.0.0.5', 'p')] },
    { ln: 1, cap: 'split() cuts it at every space into a list of 6 words', rm: ['L'], add: [C('w0', 16, 40, '0 Failed', 'p'), C('w1', 50, 40, '1 password', 'p'), C('w2', 84, 40, '2 for', 'p'), C('w3', 16, 62, '3 root', 'p'), C('w4', 50, 62, '4 from', 'p'), C('w5', 84, 62, '5 10.0.0.5', 'p')] },
    { ln: 2, cap: 'parts[5] picks the 6th piece: the IP address', set: { w5: { c: 'g' } }, add: [B('s', 70, 92, 'screen', '10.0.0.5', 'b')], e: [['w5', 's']] }
  ] },
  task: { mode: 'py', file: 'parse.py', given: 'line = "Failed password for root from 10.0.0.5"', rows: 3, prompt: 'Split **line** into words and print the username (the **4th** word). (2 lines)',
    accept: ['parts = line.split()\nprint(parts[3])', 'print(line.split()[3])', 'parts = line.split(" ")\nprint(parts[3])'],
    acceptRe: [/^([A-Za-z_]\w*)=line\.split\((?:" ")?\)\nprint\(\1\[3\]\)$/],
    mistakes: [
      [/\[\s*4\s*\]/, 'Index 4 is the 5th word (from). Python counts from 0, so the 4th word is index 3.'],
      [/\.split\s*(\n|$|\[)/, 'split is a method, so call it with parentheses: line.split()'],
      [/\(\s*3\s*\)/, 'Use square brackets to pick an item: parts[3], not parts(3).'],
      [/split\s*\(\s*["'],["']\s*\)/, 'This line is separated by spaces, not commas. Plain split() splits on spaces.'],
      [/print\s*\(\s*["']root["']\s*\)/, 'That prints root by hand. The point is to pull it out of the line, so it works for any log line.']
    ],
    hints: ['Line 1: parts = line.split()', 'Count from 0: Failed=0, password=1, for=2, root=3. Print parts[3].'],
    sol: 'parts = line.split()\nprint(parts[3])', out: 'root' },
  check: [
    { q: 'What does "error" in "Disk error found" give?', o: ['True', 'False', '"error"'], a: 0, why: 'in checks whether the text appears anywhere inside, and gives True or False.' }
  ],
  soc: 'Parsing raw log lines into fields (user, IP, time) is the heart of log analysis, before anything ever reaches a dashboard.' },

{ id: 'py8', topic: 'py', week: 4, title: 'Functions: your own tools', min: 15,
  analogy: 'A function is a recipe card: write it once, then cook it any time by calling its name.',
  learn: [
    '`def is_suspicious(count):` defines a new function. `count` is a [[parameter|The input slot of a function. It gets whatever value you pass in when you call it.]]. The indented body does the work.',
    '`return` hands a result back to whoever called it: `is_suspicious(9)` gives True. print only shows a value on screen; return lets the rest of your script use it.'
  ],
  steps: ['Start with `def`, the name, the parameter in parentheses, and a colon', 'Indent the next line', 'Return the comparison: `return user == "admin"`'],
  viz: { file: 'rules.py', lang: 'py', code: ['def is_suspicious(count):', '    return count > 5', '', 'is_suspicious(9)'], steps: [
    { ln: 0, cap: 'def writes the recipe card. Nothing runs yet', add: [B('f', 50, 30, 'is_suspicious', 'count > 5 ?', 'p')] },
    { ln: 3, cap: 'Calling it passes 9 into the count slot', add: [C('in', 14, 30, '9', 'a')], e: [['in', 'f']] },
    { ln: 1, cap: '9 > 5 is True', add: [C('out', 86, 30, 'True', 'g')], e: [['in', 'f'], ['f', 'out']] },
    { ln: 1, cap: 'return hands True back to the caller', add: [T('n', 50, 74, 'reuse it on every IP you check')] }
  ] },
  task: { mode: 'py', file: 'rules.py', rows: 4, prompt: 'Write a function **is_admin(user)** that returns True when user equals **"admin"**. (2 lines)',
    accept: ['def is_admin(user):\n    return user == "admin"', 'def is_admin(user):\n    return "admin" == user', 'def is_admin(user):\n    if user == "admin":\n        return True\n    return False', 'def is_admin(user):\n    if user == "admin":\n        return True\n    else:\n        return False'],
    mistakes: [
      [/return\s+user\s*=\s*["']/, 'A single = stores. To compare, use ==.'],
      [/print\s*\(/, 'print shows a value but doesn\'t hand it back. A function\'s caller needs return.'],
      [/def\s+is_admin\s*\(\s*\)/, 'The function needs a parameter: def is_admin(user):'],
      [/^\s*def[^\n:]*\n/m, 'The def line must end with a colon (:).'],
      [/^\s*(function|func|fn)\s/m, 'Python defines functions with def.'],
      [/:\s*\nreturn/, 'Indent the body 4 spaces so Python knows it belongs to the function.'],
      [/==\s*admin\b/, 'admin needs quotes: "admin" is text.']
    ],
    hints: ['Line 1: def is_admin(user):', 'Line 2 (indented): return the comparison user == "admin"'],
    sol: 'def is_admin(user):\n    return user == "admin"', out: '>>> is_admin("admin")\nTrue\n>>> is_admin("guest")\nFalse' },
  check: [
    { q: 'What does a function hand back if it has no return line?', o: ['0', 'None', 'False'], a: 1, why: 'Without return, Python hands back None, its "nothing here" value.' }
  ],
  soc: 'Analysts wrap checks like is_private_ip() or is_known_bad_hash() into functions and reuse them in every investigation script.' },

/* ============================ LINUX ============================ */
{ id: 'lx1', topic: 'lx', week: 1, title: 'Finding your way: pwd, ls, cd', min: 10,
  analogy: 'The filesystem is a building: pwd tells you which room you\'re in, ls shows what\'s in it, cd walks you through a door.',
  learn: [
    'Everything starts at `/`, the [[root directory|The very top of the Linux filesystem. Every full path starts here.]]. Your home folder is `/home/yourname`, shortened to `~`.',
    '`pwd` prints where you are. `ls` lists what\'s here. `cd /var/log` moves you using an [[absolute path|A full address that starts with /, so it works from anywhere.]], and `cd ..` goes up one level. In WSL, your Windows C: drive lives at `/mnt/c`.'
  ],
  steps: ['Type the command: `cd`', 'Add a space', 'Add the full path, starting with `/`: `/var/log`'],
  viz: { file: 'shell', lang: 'sh', code: ['pwd', 'cd /var/log', 'ls'], steps: [
    { ln: 0, cap: 'pwd: you are in /home/gaby', add: [N('r', 50, 12, '/', 'p'), N('h', 28, 44, 'home', 'm'), N('v', 72, 44, 'var', 'm'), N('g', 28, 80, 'gaby', 'm'), N('l', 72, 80, 'log', 'm'), C('you', 28, 96, 'you are here', 'g')], e: [['r', 'h'], ['r', 'v'], ['h', 'g'], ['v', 'l']] },
    { ln: 1, cap: 'cd /var/log: an absolute path climbs from / down to log', set: { r: { c: 'a' }, v: { c: 'a' } } },
    { ln: 1, cap: 'Now you\'re inside /var/log', set: { you: { x: 72 }, l: { c: 'g' }, r: { c: 'p' }, v: { c: 'm' } } },
    { ln: 2, cap: 'ls shows the logs that live here', add: [T('f', 50, 62, 'auth.log  syslog  kern.log')] }
  ] },
  task: { mode: 'sh', prompt: 'Move into the folder where Linux keeps its logs: **/var/log**',
    accept: ['cd /var/log', 'cd /var/log/'],
    mistakes: [
      [/^cd\s+var\/log/, 'Without the leading / that\'s a relative path: Linux looks for var inside your current folder. Start with / for the full address.'],
      [/\\/, 'Linux uses forward slashes /. Backslashes are Windows style.'],
      [/^CD\s/, 'Commands are lowercase on Linux: cd.'],
      [/^ls\s/, 'ls lists what\'s inside, but you\'d stay where you are. The task is to move there.'],
      [/^cd\/var/, 'Put a space between the command and the path: cd /var/log'],
      [/^cd\s+\/var\/logs/, 'Check the folder name: it\'s log, singular.']
    ],
    hints: ['The command that changes directory is cd.', 'cd, a space, then the full path starting with /'],
    sol: 'cd /var/log', out: '(no output: your prompt now ends in /var/log)', cwd: '/var/log' },
  check: [
    { q: 'You\'re in /var/log. Where does cd .. take you?', o: ['/', '/var', '/home'], a: 1, why: '.. means the parent folder, one level up: /var.' }
  ],
  soc: 'On a Linux server investigation, your first moves are usually cd /var/log and ls, to see which logs exist.',
  wsl: 'In WSL, run pwd, then cd /var/log and ls.' },

{ id: 'lx2', topic: 'lx', week: 1, title: 'Reading logs: cat, head, tail', min: 12,
  analogy: 'A log file is a diary. cat reads the whole thing aloud, head reads the first page, tail reads the latest entries.',
  learn: [
    '`cat file` prints everything, but logs can be huge. `head -n 5 file` shows the first 5 lines and `tail -n 20 file` shows the last 20.',
    'That `-n` is a [[flag|An option that changes how a command behaves, written with a dash, like -n.]]. New lines go at the bottom of a log, so tail shows the most recent events. `tail -f` keeps following the file live. Login events on Ubuntu go to `/var/log/auth.log`.'
  ],
  steps: ['Command: `tail`', 'Flag for "how many lines": `-n 20`', 'The file: `/var/log/auth.log`'],
  viz: { file: 'shell', lang: 'sh', code: ['head -n 2 auth.log', 'tail -n 2 auth.log'], steps: [
    { ln: 0, cap: 'A log grows downward: oldest at top, newest at bottom', add: [B('l1', 50, 12, '08:01', 'session opened', 'm'), B('l2', 50, 32, '08:02', 'cron job ran', 'm'), B('l3', 50, 52, '03:14', 'Failed password', 'm'), B('l4', 50, 72, '03:15', 'Failed password', 'm')] },
    { ln: 0, cap: 'head -n 2 reads the first 2 lines (oldest)', set: { l1: { c: 'b' }, l2: { c: 'b' } }, add: [C('h', 12, 22, 'head', 'b')] },
    { ln: 1, cap: 'tail -n 2 reads the last 2 lines (newest, where the action is)', set: { l1: { c: 'm' }, l2: { c: 'm' }, l3: { c: 'r' }, l4: { c: 'r' } }, rm: ['h'], add: [C('t', 12, 62, 'tail', 'r')] }
  ] },
  task: { mode: 'sh', prompt: 'Show the last **20** lines of **/var/log/auth.log**.',
    accept: ['tail -n 20 /var/log/auth.log', 'tail -20 /var/log/auth.log', 'tail --lines=20 /var/log/auth.log', 'tail --lines 20 /var/log/auth.log'],
    mistakes: [
      [/^head/, 'head shows the start (the oldest entries). For the most recent, use tail.'],
      [/^cat/, 'cat prints the entire file, possibly thousands of lines. tail lets you take only the last 20.'],
      [/^tail\s+\/var\/log\/auth\.log\s*$/, 'Without -n 20, tail shows its default of 10 lines.'],
      [/auth\.logs|authlog|auth_log/, 'Check the file name: auth.log'],
      [/-n\s*20\s*$/, 'Tell tail which file to read: add /var/log/auth.log at the end.'],
      [/-l\s*20/, 'The lines flag is -n (number), not -l.']
    ],
    hints: ['Recent entries are at the end of a file. Which command reads the end?', 'tail -n 20 followed by the full file path'],
    sol: 'tail -n 20 /var/log/auth.log', out: 'Dec  8 03:14:07 web sshd[2211]: Failed password for root from 185.220.101.4 port 52144 ssh2\nDec  8 03:14:09 web sshd[2211]: Failed password for root from 185.220.101.4 port 52144 ssh2\nDec  8 03:14:12 web sshd[2213]: Invalid user admin from 185.220.101.4 port 52160\n... (17 more lines)' },
  check: [
    { q: 'Which command watches a log as new lines arrive?', o: ['cat -f', 'tail -f', 'head -f'], a: 1, why: 'tail -f (follow) keeps the file open and prints new lines live.' }
  ],
  soc: 'tail -f /var/log/auth.log is the classic way to watch logins happen live while you investigate a possible brute-force attack.',
  wsl: 'In WSL try: sudo tail -n 20 /var/log/auth.log (sudo because auth.log is protected).' },

{ id: 'lx3', topic: 'lx', week: 2, title: 'grep: search inside files', min: 12,
  analogy: 'grep is Ctrl+F for the terminal: it prints only the lines that contain your search words.',
  learn: [
    '`grep "Failed password" /var/log/auth.log` prints every line containing that phrase. Put the pattern in quotes when it has a space.',
    'Handy flags: `-i` ignores upper/lowercase, `-c` counts matches, `-v` shows lines that do NOT match. The name comes from "global [[regular expression|A mini-language for describing text patterns, like any 3 digits. Plain words work too.]] print".'
  ],
  steps: ['Command: `grep`', 'The phrase in quotes: `"Failed password"`', 'The file to search: `/var/log/auth.log`'],
  viz: { file: 'shell', lang: 'sh', code: ['grep "Failed password" auth.log'], steps: [
    { ln: 0, cap: 'grep reads the file line by line', add: [B('a', 30, 14, 'line', 'session opened', 'm'), B('b', 30, 38, 'line', 'Failed password root', 'm'), B('c', 30, 62, 'line', 'cron job ran', 'm'), B('d', 30, 86, 'line', 'Failed password admin', 'm')] },
    { ln: 0, cap: 'Lines that contain the phrase match', set: { b: { c: 'r' }, d: { c: 'r' } } },
    { ln: 0, cap: 'Only the matches reach your screen', set: { b: { x: 76, y: 36 }, d: { x: 76, y: 64 }, a: { c: 'm' } }, add: [T('t', 76, 12, 'your screen')] }
  ] },
  task: { mode: 'sh', prompt: 'Find every line containing **Failed password** in **/var/log/auth.log**.',
    accept: ['grep "Failed password" /var/log/auth.log', 'grep -F "Failed password" /var/log/auth.log'],
    mistakes: [
      [/^grep\s+Failed\s+password/, 'Without quotes, grep searches for Failed and treats password as a file name. Wrap the phrase in quotes.'],
      [/^find/, 'find searches for files by name. grep searches for text inside files.'],
      [/["']failed password/, 'grep is case-sensitive by default, so failed won\'t match Failed. Match the capital F (or add -i).'],
      [/^cat\s+\/var\/log\/auth\.log\s*$/, 'cat prints everything. grep filters to just the lines you want.'],
      [/-i\s/, 'Works, but -i ignores case, which the task didn\'t ask for. Try without it.']
    ],
    hints: ['grep takes two things: what to look for, then where to look.', 'grep "Failed password" then the file path'],
    sol: 'grep "Failed password" /var/log/auth.log', out: 'Dec  8 03:14:07 web sshd[2211]: Failed password for root from 185.220.101.4 port 52144 ssh2\nDec  8 03:14:09 web sshd[2211]: Failed password for root from 185.220.101.4 port 52144 ssh2\nDec  8 03:15:40 web sshd[2240]: Failed password for invalid user admin from 185.220.101.4 port 52201 ssh2' },
  check: [
    { q: 'Which flag counts matching lines instead of printing them?', o: ['-n', '-c', '-v'], a: 1, why: '-c gives the count. -n shows line numbers, and -v inverts the match.' }
  ],
  soc: 'grep is the fastest way to pull failed logins, a suspicious IP or a malware hash out of a giant log during triage.' },

{ id: 'lx4', topic: 'lx', week: 2, title: 'Pipes: chain commands', min: 12,
  analogy: 'A pipe | is a conveyor belt: whatever one machine produces drops straight into the next.',
  learn: [
    'Each command prints its results to [[stdout|Standard output: the text a command prints. A pipe sends it into the next command instead of the screen.]]. The pipe `|` sends that output into the next command as its input.',
    '`grep "Failed password" auth.log | wc -l` filters first, then `wc -l` counts the lines. Build left to right: filter, then count or sort.'
  ],
  steps: ['Filter first: `grep "Failed password" /var/log/auth.log`', 'Add a pipe: `|`', 'Count lines: `wc -l`'],
  viz: { file: 'shell', lang: 'sh', code: ['grep "Failed password" auth.log | wc -l'], steps: [
    { ln: 0, cap: 'Stage 1: grep picks out the matching lines', add: [B('g', 20, 40, 'grep', 'filter', 'p'), C('x1', 20, 74, '3 lines', 'r')] },
    { ln: 0, cap: 'The pipe carries them to the next command', add: [B('w', 56, 40, 'wc -l', 'count', 'p')], e: [['g', 'w']], set: { x1: { x: 56 } } },
    { ln: 0, cap: 'wc -l counts the lines and prints one number', add: [B('o', 88, 40, 'screen', '3', 'g')], e: [['g', 'w'], ['w', 'o']], rm: ['x1'] }
  ] },
  task: { mode: 'sh', prompt: 'Count how many lines in **/var/log/auth.log** contain **Failed password**, using grep, a pipe and wc -l.',
    accept: ['grep "Failed password" /var/log/auth.log | wc -l', 'cat /var/log/auth.log | grep "Failed password" | wc -l'],
    mistakes: [
      [/^grep\s+-c/, 'That gives the right number too! This lab is about pipes though, so use | wc -l.'],
      [/\|\s*wc\s*$/, 'wc alone prints lines, words and characters. Add -l for just lines.'],
      [/^wc/, 'Order matters: grep first to filter, then pipe into wc -l to count.'],
      [/["']\s*\/var\/log\/auth\.log\s*\/\s*wc/, 'The pipe is the vertical bar |, not a slash. It\'s in the symbol bar under the box.'],
      [/auth\.log\s+wc/, 'Put a | between the two commands so the output flows from one to the next.'],
      [/^grep\s+Failed\s+password/, 'Wrap the phrase in quotes, or grep treats password as a file name.']
    ],
    hints: ['Two commands joined by |. The first filters, the second counts.', 'grep "Failed password" /var/log/auth.log | wc -___'],
    sol: 'grep "Failed password" /var/log/auth.log | wc -l', out: '37' },
  check: [
    { q: 'In cat log | grep root, what does grep read?', o: ['A file named root', 'cat\'s output', 'Nothing'], a: 1, why: 'The pipe feeds cat\'s output into grep as its input.' }
  ],
  soc: 'Pipes let you answer triage questions in one line, like "how many failed logins today?"' },

{ id: 'lx5', topic: 'lx', week: 3, title: 'Permissions: who can do what', min: 14,
  analogy: 'Permissions are a keycard system with three badges: the owner, the group, and everyone else.',
  learn: [
    '`ls -l` shows something like `-rw-r-----`. After the first character come three sets of three: the [[owner|The user who owns the file, usually whoever created it.]], the group, and others. r = read, w = write, x = execute.',
    'Each set is also a number: r=4, w=2, x=1, added up. So 7=rwx, 6=rw-, 5=r-x, 4=r--, 0=---. `chmod 600 notes.txt` means owner rw, group nothing, others nothing.'
  ],
  steps: ['Owner needs read + write: 4 + 2 = 6', 'Group gets nothing: 0', 'Others get nothing: 0', 'Command: `chmod 600 notes.txt`'],
  viz: { file: 'shell', lang: 'sh', code: ['ls -l notes.txt', 'chmod 600 notes.txt'], steps: [
    { ln: 0, cap: 'Three badges: owner, group, others', add: [B('o', 20, 40, 'owner', 'rw-', 'p'), B('g', 50, 40, 'group', 'r--', 'p'), B('x', 80, 40, 'others', 'r--', 'r')] },
    { ln: 0, cap: 'Each letter has a value: r=4, w=2, x=1', add: [T('v', 50, 74, 'rw- = 4+2 = 6    r-- = 4    --- = 0')] },
    { ln: 1, cap: 'chmod 600: owner 6, group 0, others 0', set: { o: { l: '6 rw-', c: 'g' }, g: { l: '0 ---', c: 'm' }, x: { l: '0 ---', c: 'm' } }, rm: ['v'] },
    { ln: 1, cap: 'Only the owner can read or change it now', add: [C('k', 20, 76, 'only you', 'g')] }
  ] },
  task: { mode: 'sh', prompt: 'Make **notes.txt** readable and writable by its owner only, nobody else. Use chmod with numbers.',
    accept: ['chmod 600 notes.txt', 'chmod 0600 notes.txt'],
    mistakes: [
      [/chmod\s+777/, '777 gives everyone full control, the opposite of locking it down. It\'s a classic misconfiguration attackers love.'],
      [/chmod\s+700/, '700 also adds execute (x) for the owner. A text file only needs read and write, which is 6.'],
      [/chmod\s+644/, '644 still lets group and others read it (the 4s). Use 0 for them.'],
      [/chmod\s+006/, 'The order is owner, group, others, so the owner comes first: 600.'],
      [/chmod\s+66/, 'The middle digit is the group. It should be 0 here.'],
      [/notes\.txt\s+600/, 'Mode first, then the file: chmod 600 notes.txt'],
      [/chmod\s+[ugo]/, 'That letter form works in real life, but this lab asks for the number form.']
    ],
    hints: ['Three digits: owner, group, others. r=4, w=2, x=1.', 'Owner rw = 4+2 = 6. Group and others = 0.'],
    sol: 'chmod 600 notes.txt', out: '$ ls -l notes.txt\n-rw------- 1 gaby gaby 512 Dec  8 09:12 notes.txt' },
  check: [
    { q: 'In -rwxr--r--, what can "others" do?', o: ['Read only', 'Read and write', 'Nothing'], a: 0, why: 'The last set, r--, belongs to others: read only.' },
    { q: 'Which number gives read + execute?', o: ['3', '5', '6'], a: 1, why: 'r=4 plus x=1 equals 5.' }
  ],
  soc: 'Finding world-writable files (777) or a readable /etc/shadow is a real finding in security audits and incident reviews.' },

{ id: 'lx6', topic: 'lx', week: 3, title: 'find: hunt for files', min: 13,
  analogy: 'find is a search party: tell it where to start and what to look for, and it walks every folder.',
  learn: [
    '`find /tmp -name "*.sh"` starts in /tmp and checks every file and folder below it. `*` is a [[wildcard|A symbol meaning anything. *.sh matches every name that ends in .sh.]].',
    'Quote the pattern so the shell passes it to find untouched. Add `-type f` for files only or `-mtime -1` for things changed in the last day.'
  ],
  steps: ['Command: `find`', 'Where to start: `/tmp`', 'What to match: `-name "*.sh"`'],
  viz: { file: 'shell', lang: 'sh', code: ['find /tmp -name "*.sh"'], steps: [
    { ln: 0, cap: 'find starts at /tmp', add: [N('t', 50, 12, 'tmp', 'p'), N('a', 22, 48, 'a', 'm'), N('b', 50, 48, '.x', 'm'), N('c', 78, 48, 'c', 'm'), B('f1', 22, 84, 'file', 'notes.txt', 'm'), B('f2', 50, 84, 'file', 'miner.sh', 'm'), B('f3', 78, 84, 'file', 'update.sh', 'm')], e: [['t', 'a'], ['t', 'b'], ['t', 'c'], ['a', 'f1'], ['b', 'f2'], ['c', 'f3']] },
    { ln: 0, cap: 'It walks into every folder, even hidden ones like .x', set: { a: { c: 'a' }, b: { c: 'a' }, c: { c: 'a' } } },
    { ln: 0, cap: 'Anything ending in .sh matches', set: { f2: { c: 'r' }, f3: { c: 'r' }, a: { c: 'm' }, b: { c: 'm' }, c: { c: 'm' } } }
  ] },
  task: { mode: 'sh', prompt: 'Find all files whose names end in **.sh** inside **/tmp**.',
    accept: ['find /tmp -name "*.sh"', 'find /tmp -type f -name "*.sh"', 'find /tmp -name "*.sh" -type f', 'find /tmp -iname "*.sh"'],
    mistakes: [
      [/^find\s+-i?name/, 'Tell find where to start first: find /tmp -name ...'],
      [/^grep/, 'grep searches text inside files. find searches for the files themselves.'],
      [/--name/, 'find uses a single dash for its options: -name'],
      [/-name\s+["']?\.sh/, 'Without the *, find only matches a file literally named .sh. Add * to mean anything before .sh.'],
      [/-name\s+\*\.sh/, 'Quote the pattern ("*.sh") so the shell doesn\'t expand the * before find sees it.'],
      [/^ls/, 'ls only looks in one folder. find searches every folder below the start point.']
    ],
    hints: ['find needs a start folder, then a test like -name.', 'find /tmp -name "*.___"'],
    sol: 'find /tmp -name "*.sh"', out: '/tmp/update.sh\n/tmp/.x/miner.sh' },
  check: [
    { q: 'Why do attackers like to drop files in /tmp?', o: ['It\'s backed up daily', 'Any user can write there', 'It\'s encrypted'], a: 1, why: '/tmp is writable by everyone, so it\'s a favorite drop spot for malicious scripts.' }
  ],
  soc: 'Hunting for unexpected scripts in /tmp or /dev/shm is a standard step when checking a Linux box for compromise.' },

{ id: 'lx7', topic: 'lx', week: 4, title: 'Processes: what\'s running?', min: 13,
  analogy: 'ps is a staff roll call: every running program answers with its ID number and who it works for.',
  learn: [
    'A [[process|A running program. Each one gets a PID (process ID) number.]] is a program in action. `ps aux` lists all of them: a = all users, u = show the user, x = include ones without a terminal.',
    'The columns that matter most: USER, PID, %CPU and COMMAND. Pipe into grep to filter: `ps aux | grep python`. `top` gives a live view, and `kill PID` stops one.'
  ],
  steps: ['List everything: `ps aux`', 'Add a pipe: `|`', 'Filter: `grep nc`'],
  viz: { file: 'shell', lang: 'sh', code: ['ps aux | grep nc'], steps: [
    { ln: 0, cap: 'ps aux: every process reports in', add: [B('a', 25, 16, 'PID 1', 'systemd', 'm'), B('b', 25, 40, 'PID 812', 'sshd', 'm'), B('c', 25, 64, 'PID 4242', 'nc -lvnp 4444', 'm'), B('d', 25, 88, 'PID 5001', 'bash', 'm')] },
    { ln: 0, cap: 'grep nc keeps only lines containing nc', set: { c: { c: 'r', x: 72, y: 40 } } },
    { ln: 0, cap: 'A listener on port 4444: worth a closer look', add: [C('w', 72, 68, 'suspicious', 'r')] }
  ] },
  task: { mode: 'sh', prompt: 'List all running processes and filter for ones containing **nc** (netcat), using a pipe.',
    accept: ['ps aux | grep nc', 'ps -aux | grep nc', 'ps -ef | grep nc', 'ps aux | grep -w nc'],
    mistakes: [
      [/^ps\s*\|/, 'Plain ps only shows processes in your terminal. Use ps aux to see everything.'],
      [/^top/, 'top is interactive. Use ps aux for a snapshot you can pipe.'],
      [/^grep\s+nc\s*\|/, 'Order matters: list processes first, then filter. ps aux | grep nc'],
      [/^ps\s+aux\s+grep/, 'Join the two commands with a pipe |.'],
      [/netcat/, 'The process name is nc, so filter for nc.']
    ],
    hints: ['Start with the command that lists all processes: ps aux', 'ps aux | grep ___'],
    sol: 'ps aux | grep nc', out: 'root      4242  0.0  0.1   3352  1840 ?   S  03:20  0:00 nc -lvnp 4444\ngaby      5001  0.0  0.0   6432   720 pts/0 S+ 09:40  0:00 grep nc' },
  check: [
    { q: 'Why does "grep nc" often appear in its own results?', o: ['A bug in Linux', 'grep is a running process too, and its command contains nc', 'nc is always running'], a: 1, why: 'While grep runs, it\'s a process whose command line contains nc, so it matches itself. Analysts learn to ignore that line.' }
  ],
  soc: 'Spotting an unexpected listener like nc -lvnp 4444 (a common reverse-shell sign) in ps output is a classic incident clue.' },

{ id: 'lx8', topic: 'lx', week: 4, title: 'sort | uniq -c: find the top talker', min: 15,
  analogy: 'sort lines up the votes, uniq -c counts each pile, and sort -nr puts the winner on top.',
  learn: [
    '`uniq` only merges duplicates that sit next to each other, so you always `sort` first. `uniq -c` adds a count in front of each line.',
    'Full recipe to rank IPs in a web log: `cut -d" " -f1 access.log | sort | uniq -c | sort -nr`. `cut` grabs a column using a [[delimiter|The character that separates fields in a line, like a space or a comma.]]. In `sort -nr`, -n means numeric and -r means reverse, biggest first.'
  ],
  steps: ['Sort the file: `sort ips.txt`', 'Pipe it: `|`', 'Count each group: `uniq -c`'],
  viz: { file: 'shell', lang: 'sh', code: ['sort ips.txt | uniq -c | sort -nr'], steps: [
    { ln: 0, cap: 'Raw IPs, in the order they arrived', add: [C('a', 15, 20, '.4', 'r'), C('b', 32, 20, '.9', 'b'), C('c', 49, 20, '.4', 'r'), C('d', 66, 20, '.20', 'g'), C('e', 83, 20, '.4', 'r')] },
    { ln: 0, cap: 'sort lines up identical IPs next to each other', set: { a: { x: 15 }, c: { x: 32 }, e: { x: 49 }, b: { x: 66 }, d: { x: 83 } } },
    { ln: 0, cap: 'uniq -c merges each pile and counts it', rm: ['c', 'e'], set: { a: { x: 25, y: 56, l: '3  .4' }, b: { x: 50, y: 56, l: '1  .9' }, d: { x: 75, y: 56, l: '1  .20' } } },
    { ln: 0, cap: 'sort -nr: biggest count first. That\'s your top talker', set: { a: { y: 30, x: 42 }, b: { y: 58, x: 42 }, d: { y: 86, x: 42 } }, add: [C('w', 78, 30, 'top talker', 'r')] }
  ] },
  task: { mode: 'sh', prompt: 'IPs are already extracted into **ips.txt**, one per line. Count how many times each IP appears: sort the file, then pipe into uniq -c.',
    accept: ['sort ips.txt | uniq -c', 'cat ips.txt | sort | uniq -c', 'sort ips.txt | uniq -c | sort -nr', 'sort ips.txt | uniq -c | sort -rn'],
    mistakes: [
      [/^uniq\s+-c\s+ips\.txt/, 'uniq only merges duplicates that sit next to each other. Sort first so identical IPs line up.'],
      [/uniq\s*$/, 'Add -c so uniq shows how many times each IP appears.'],
      [/^sort\s+ips\.txt\s+uniq/, 'Join the commands with a pipe |.'],
      [/uniq\s+-c\s*\|\s*sort\s+ips/, 'Order matters: sort ips.txt first, then | uniq -c.'],
      [/uniq\s+-u/, '-u shows only lines that appear once. -c is the one that counts.']
    ],
    hints: ['Two commands: one sorts, one counts. Join them with |.', 'sort ips.txt | uniq -_'],
    sol: 'sort ips.txt | uniq -c', out: '      3 10.0.0.9\n     41 185.220.101.4\n      1 192.168.1.20' },
  check: [
    { q: 'To put the highest counts first, add which step to the end?', o: ['| sort -nr', '| sort -a', '| head -r'], a: 0, why: 'sort -n sorts numerically and -r reverses, so the biggest number comes first.' }
  ],
  soc: 'This one-liner finds the IP hammering your server. It\'s the first question in almost every brute-force or scanning alert.' },

/* ============================ TERRAFORM ============================ */
{ id: 'tf1', topic: 'tf', week: 1, title: 'What is Terraform? (init)', min: 10,
  analogy: 'Terraform is an architect\'s blueprint for the cloud: you draw what you want, and it builds it for you.',
  learn: [
    'Terraform is [[Infrastructure as Code|Describing servers, networks and storage in text files instead of clicking around a website.]] (IaC). You write `.tf` files in a language called HCL, and Terraform makes the cloud match them.',
    'A [[provider|A plugin that lets Terraform talk to one platform, such as AWS, Azure or Google Cloud.]] does the talking. The first command in any new project folder is `terraform init`, which downloads the providers. The everyday loop is write, init, plan, apply.'
  ],
  steps: ['Write your `.tf` files', 'Run `terraform init` once per folder', 'Then plan, then apply (next labs)'],
  viz: { file: 'main.tf', lang: 'hcl', code: ['provider "aws" {', '  region = "us-east-1"', '}'], steps: [
    { ln: [0, 1, 2], cap: 'Your blueprint names a provider: aws', add: [B('f', 20, 40, 'main.tf', 'provider "aws"', 'p')] },
    { ln: -1, cap: 'terraform init reads it and fetches the AWS plugin', add: [N('r', 80, 18, 'reg', 'm'), C('cmd', 50, 86, '$ terraform init', 'a')], e: [['f', 'r']] },
    { ln: -1, cap: 'The plugin lands in a hidden .terraform folder', add: [B('p', 80, 62, '.terraform', 'aws plugin', 'g')], e: [['f', 'r'], ['r', 'p']] },
    { ln: -1, cap: 'Ready: Terraform can now talk to AWS', set: { f: { c: 'g' } } }
  ] },
  task: { mode: 'sh', prompt: 'You just created a new folder with a **main.tf**. Type the command that prepares it by downloading the providers.',
    accept: ['terraform init'],
    mistakes: [
      [/terraform\s+(start|setup|install|initialize)/, 'Close idea, but the command is init (short for initialize).'],
      [/^tf\s+init/, 'Some people set up a tf shortcut, but the real command is terraform.'],
      [/terraform\s+apply/, 'apply builds things. Before anything else, the folder must be initialized.'],
      [/terraform\s+plan/, 'plan comes after the folder is initialized.'],
      [/^terraform\s*$/, 'Add the subcommand that initializes the folder.']
    ],
    hints: ['It\'s terraform followed by a short word meaning "get started".', 'terraform in___'],
    sol: 'terraform init', out: 'Initializing the backend...\nInitializing provider plugins...\n- Finding latest version of hashicorp/aws...\n- Installing hashicorp/aws...\n\nTerraform has been successfully initialized!' },
  check: [
    { q: 'What does a provider do?', o: ['Stores your passwords', 'Lets Terraform talk to a platform like AWS', 'Runs your Python'], a: 1, why: 'Providers are plugins that turn your .tf files into API calls for one platform.' }
  ],
  soc: 'SOC teams increasingly review .tf files: a misconfigured blueprint, like a public storage bucket, is a breach waiting to happen.' },

{ id: 'tf2', topic: 'tf', week: 1, title: 'plan: preview before you build', min: 11,
  analogy: 'terraform plan is the walkthrough before a renovation: it lists every wall it would knock down before anyone swings a hammer.',
  learn: [
    '`terraform plan` compares your files with what really exists and lists the difference. Nothing changes yet. `+` means create, `~` change, `-` destroy.',
    'Terraform remembers what it built in its [[state|A file (terraform.tfstate) where Terraform records what it built, so it knows what already exists.]]. `terraform apply` is the step that actually makes changes, and it asks you to type yes first.'
  ],
  steps: ['Write or edit your .tf files', 'Run `terraform plan`', 'Read the + ~ - symbols before you apply'],
  viz: { file: 'plan', lang: 'sh', code: ['terraform plan'], steps: [
    { ln: 0, cap: 'Plan compares your blueprint with the real cloud', add: [B('want', 22, 30, 'blueprint', '2 buckets', 'p'), B('have', 22, 72, 'real cloud', '1 bucket', 'm')] },
    { ln: 0, cap: 'It works out the difference', add: [N('d', 54, 51, 'Δ', 'a')], e: [['want', 'd'], ['have', 'd']] },
    { ln: 0, cap: '+ 1 to add, nothing touched yet', add: [C('p', 84, 51, '+ 1 to add', 'g')], e: [['want', 'd'], ['have', 'd'], ['d', 'p']] }
  ] },
  task: { mode: 'sh', prompt: 'Preview what Terraform **would** change, without changing anything.',
    accept: ['terraform plan'],
    mistakes: [
      [/terraform\s+apply/, 'apply makes real changes. To only preview, use plan.'],
      [/terraform\s+(preview|check|dry-?run|diff)/, 'Good instinct! Terraform calls its preview plan.'],
      [/terraform\s+show/, 'show displays what already exists in state. plan previews what would change.']
    ],
    hints: ['Think of a word for "what I intend to do".', 'terraform pl__'],
    sol: 'terraform plan', out: 'Terraform will perform the following actions:\n\n  # aws_s3_bucket.logs will be created\n  + resource "aws_s3_bucket" "logs" {\n      + bucket = "soc-logs"\n    }\n\nPlan: 1 to add, 0 to change, 0 to destroy.' },
  check: [
    { q: 'In a plan, what does a - in front of a resource mean?', o: ['It will be created', 'It will be destroyed', 'No change'], a: 1, why: '+ create, ~ change in place, - destroy. A surprise - in a plan deserves a second look.' }
  ],
  soc: 'Reviewing plan output for surprise deletions or firewall changes is how teams catch risky changes before they reach production.' },

{ id: 'tf3', topic: 'tf', week: 2, title: 'Your first resource block', min: 13,
  analogy: 'A resource block is an order form: what kind of thing, a nickname for it, and its settings.',
  learn: [
    '`resource "aws_s3_bucket" "logs" {` reads as: make a thing of type aws_s3_bucket that I\'ll call logs. Inside the braces go [[arguments|Settings inside a block, written name = value.]] like `bucket = "soc-logs"`, then a closing `}`.',
    'The type comes from the provider (that\'s why it starts with aws_). Strings use double quotes only. Other blocks point at this one as `aws_s3_bucket.logs`.'
  ],
  steps: ['`resource`, then the type in quotes, then your nickname in quotes, then `{`', 'Inside: `bucket = "soc-logs"`', 'Close with `}`'],
  viz: { file: 'main.tf', lang: 'hcl', code: ['resource "aws_s3_bucket" "logs" {', '  bucket = "soc-logs"', '}'], steps: [
    { ln: 0, cap: 'Type: what kind of thing to build', add: [C('t', 26, 22, 'aws_s3_bucket', 'b')] },
    { ln: 0, cap: 'Nickname: how your code refers to it', add: [C('n', 74, 22, 'logs', 'p')] },
    { ln: 1, cap: 'Arguments: the settings', add: [B('b', 50, 58, 'bucket', '"soc-logs"', 'g')], e: [['t', 'b'], ['n', 'b']] },
    { ln: 2, cap: 'Together: aws_s3_bucket.logs', add: [C('ref', 50, 90, 'aws_s3_bucket.logs', 'a')] }
  ] },
  task: { mode: 'hcl', file: 'main.tf', rows: 4, prompt: 'Write a resource block of type **aws_s3_bucket** with the nickname **logs**, setting **bucket** to **"soc-logs"**. (3 lines)',
    accept: ['resource "aws_s3_bucket" "logs" {\n  bucket = "soc-logs"\n}'],
    mistakes: [
      [/'/, 'HCL strings need double quotes. Single quotes are an error in Terraform.'],
      [/resource\s+aws_s3_bucket/, 'Both labels need quotes: resource "aws_s3_bucket" "logs"'],
      [/bucket\s*:/, 'Arguments use = in HCL, not a colon (that\'s YAML/JSON style).'],
      [/"logs"\s+"aws_s3_bucket"/, 'Order: the type first, then your nickname.'],
      [/^[^}]*$/, 'Every { needs a closing }.'],
      [/resources\s/, 'The keyword is singular: resource'],
      [/bucket\s*=\s*soc-logs/, 'The bucket name is a string, so it needs double quotes: "soc-logs"']
    ],
    hints: ['Line 1: resource "TYPE" "NAME" {', 'resource "aws_s3_bucket" "logs" {  then bucket = "soc-logs"  then }'],
    sol: 'resource "aws_s3_bucket" "logs" {\n  bucket = "soc-logs"\n}', out: '$ terraform validate\nSuccess! The configuration is valid.' },
  check: [
    { q: 'How would another block refer to this bucket?', o: ['logs.aws_s3_bucket', 'aws_s3_bucket.logs', '"soc-logs"'], a: 1, why: 'References are type.name: aws_s3_bucket.logs' }
  ],
  soc: 'Reading resource blocks lets you spot risky settings, like an open firewall rule or unencrypted storage, during cloud security reviews.' },

{ id: 'tf4', topic: 'tf', week: 2, title: 'Variables: knobs on the blueprint', min: 12,
  analogy: 'A variable is a dial on the blueprint: change the setting without redrawing the whole plan.',
  learn: [
    '`variable "region" {` declares a dial, and `default = "us-east-1"` sets its [[default|The value used when nobody supplies a different one.]]. Read it elsewhere with `var.region`.',
    'You can override a variable at run time (for example with a terraform.tfvars file). Mark secrets with `sensitive = true` so Terraform hides them in its output.'
  ],
  steps: ['`variable "env" {`', 'Inside: `default = "dev"`', 'Close with `}`'],
  viz: { file: 'variables.tf', lang: 'hcl', code: ['variable "region" {', '  default = "us-east-1"', '}', '', 'provider "aws" {', '  region = var.region', '}'], steps: [
    { ln: [0, 1, 2], cap: 'Declare a dial called region with a default', add: [B('v', 24, 40, 'var.region', '"us-east-1"', 'p')] },
    { ln: [4, 5, 6], cap: 'Other blocks read it with var.region', add: [B('p', 76, 40, 'provider aws', 'region = ?', 'm')], e: [['v', 'p']] },
    { ln: 5, cap: 'The value flows in when Terraform runs', set: { p: { l: 'us-east-1', c: 'g' } } },
    { ln: -1, cap: 'Turn the dial (e.g. eu-west-1) without editing the provider', set: { v: { l: '"eu-west-1"', c: 'a' }, p: { l: 'eu-west-1' } } }
  ] },
  task: { mode: 'hcl', file: 'variables.tf', rows: 4, prompt: 'Declare a variable named **env** with a default of **"dev"**. (3 lines)',
    accept: ['variable "env" {\n  default = "dev"\n}', 'variable "env" {\n  type = string\n  default = "dev"\n}'],
    mistakes: [
      [/^\s*var\s+"/m, 'The keyword is spelled out: variable. (var. is only used when reading one.)'],
      [/default\s*:/, 'Use = in HCL: default = "dev"'],
      [/'/, 'HCL strings need double quotes.'],
      [/variable\s+env\b/, 'The variable\'s name needs quotes: variable "env" {'],
      [/default\s*=\s*dev\b/, 'dev is a string, so it needs double quotes: "dev"'],
      [/^[^}]*$/, 'Close the block with }.']
    ],
    hints: ['Same shape as a resource block, but the keyword is variable and there\'s only one label.', 'variable "env" {  then default = "dev"  then }'],
    sol: 'variable "env" {\n  default = "dev"\n}', out: '$ terraform console\n> var.env\n"dev"' },
  check: [
    { q: 'How do you use the variable env inside a resource?', o: ['"env"', 'var.env', 'variable.env'], a: 1, why: 'Read variables with the var. prefix: var.env' }
  ],
  soc: 'Hard-coded secrets in .tf files are a common review finding. Variables marked sensitive keep values out of logs and screen output.' },

{ id: 'tf5', topic: 'tf', week: 3, title: 'apply and the state file', min: 12,
  analogy: 'apply is the construction crew, and the state file is the site logbook recording everything they built.',
  learn: [
    '`terraform apply` shows the plan, asks for yes, then builds. In automated pipelines, `-auto-approve` skips that question.',
    'Afterward, `terraform.tfstate` records what exists, including IDs and sometimes secrets in [[plaintext|Readable, unencrypted text.]]. Protect it like a password. `terraform destroy` tears everything down.'
  ],
  steps: ['`terraform apply`', 'Add the flag that skips the yes prompt: `-auto-approve`'],
  viz: { file: 'apply', lang: 'sh', code: ['terraform apply -auto-approve'], steps: [
    { ln: 0, cap: 'apply runs the plan for real', add: [B('bp', 18, 40, 'blueprint', 'main.tf', 'p')] },
    { ln: 0, cap: 'The crew builds the bucket in the cloud', add: [B('c', 56, 24, 'cloud', 'soc-logs', 'g')], e: [['bp', 'c']] },
    { ln: 0, cap: 'And writes it down in the state file', add: [B('s', 56, 72, 'tfstate', 'id, arn, ...', 'a')], e: [['bp', 'c'], ['c', 's']] },
    { ln: 0, cap: 'State may hold secrets: keep it private', add: [C('l', 88, 72, 'protect', 'r')] }
  ] },
  task: { mode: 'sh', prompt: 'Apply the changes and **skip the yes prompt**, the way an automated pipeline would.',
    accept: ['terraform apply -auto-approve', 'terraform apply --auto-approve'],
    mistakes: [
      [/(-y\b|--yes)/, 'Terraform doesn\'t use -y. Its flag is -auto-approve'],
      [/terraform\s+plan/, 'plan only previews. apply makes the changes.'],
      [/^terraform\s+apply\s*$/, 'That works, but it stops and waits for you to type yes. Add the flag that skips it.'],
      [/-auto_?approve|-autoapprove/, 'Almost: the flag has a dash in the middle: -auto-approve']
    ],
    hints: ['terraform apply plus one flag.', 'The flag is -auto-______'],
    sol: 'terraform apply -auto-approve', out: 'aws_s3_bucket.logs: Creating...\naws_s3_bucket.logs: Creation complete after 2s [id=soc-logs]\n\nApply complete! Resources: 1 added, 0 changed, 0 destroyed.' },
  check: [
    { q: 'Why protect terraform.tfstate?', o: ['It\'s slow to rebuild', 'It can contain secrets in plaintext', 'It\'s the only copy of Terraform'], a: 1, why: 'State stores resource details, which may include passwords or keys. Treat it like a secret.' }
  ],
  soc: 'State files leaked in public repos or buckets expose credentials, and finding them is a real incident type.' },

{ id: 'tf6', topic: 'tf', week: 3, title: 'Outputs: print what you built', min: 12,
  analogy: 'Outputs are the receipt after checkout: the key details printed so you don\'t have to dig.',
  learn: [
    '`output "bucket_name" { value = aws_s3_bucket.logs.bucket }` prints that value after apply. `terraform output` shows it again later.',
    'The value is a [[reference|Pointing at another block\'s value instead of typing it out again.]] in the form type.name.attribute, and references are never in quotes.'
  ],
  steps: ['`output "bucket_name" {`', 'Inside: `value = aws_s3_bucket.logs.bucket` (no quotes)', 'Close with `}`'],
  viz: { file: 'outputs.tf', lang: 'hcl', code: ['output "bucket_name" {', '  value = aws_s3_bucket.logs.bucket', '}'], steps: [
    { ln: 1, cap: 'Point at a resource\'s attribute', add: [B('r', 24, 40, 'aws_s3_bucket.logs', 'bucket = soc-logs', 'p')] },
    { ln: 0, cap: 'The output picks it up', add: [B('o', 76, 40, 'output', 'bucket_name', 'a')], e: [['r', 'o']] },
    { ln: 2, cap: 'Printed after apply', add: [C('s', 76, 78, 'bucket_name = "soc-logs"', 'g')] }
  ] },
  task: { mode: 'hcl', file: 'outputs.tf', rows: 4, prompt: 'Write an output named **bucket_name** whose value is **aws_s3_bucket.logs.bucket**. (3 lines)',
    accept: ['output "bucket_name" {\n  value = aws_s3_bucket.logs.bucket\n}'],
    mistakes: [
      [/value\s*=\s*"aws_s3_bucket/, 'Quotes turn the reference into plain text. Leave references unquoted.'],
      [/output\s+bucket_name/, 'The output\'s name needs quotes: output "bucket_name" {'],
      [/value\s*:/, 'Use = in HCL: value = ...'],
      [/outputs\s/, 'The keyword is singular: output'],
      [/logs\.aws_s3_bucket/, 'Type first, then nickname: aws_s3_bucket.logs.bucket'],
      [/^[^}]*$/, 'Close the block with }.']
    ],
    hints: ['Same block shape again: keyword, name in quotes, braces.', 'output "bucket_name" {  then value = aws_s3_bucket.logs.bucket  then }'],
    sol: 'output "bucket_name" {\n  value = aws_s3_bucket.logs.bucket\n}', out: 'Apply complete!\n\nOutputs:\n\nbucket_name = "soc-logs"' },
  check: [
    { q: 'Which command prints outputs again later?', o: ['terraform show-outputs', 'terraform output', 'terraform print'], a: 1, why: 'terraform output reads them back from state.' }
  ],
  soc: 'Outputs are how teams grab details like a new log bucket\'s name or a server IP to feed into monitoring.' },

{ id: 'tf7', topic: 'tf', week: 4, title: 'fmt and validate: check your work', min: 11,
  analogy: 'fmt is the tidy-up that fixes spacing; validate is the proofreader that checks the grammar.',
  learn: [
    '`terraform fmt` rewrites your files into standard style. `terraform validate` checks syntax and references without touching the cloud.',
    'Both are a kind of [[linting|Automatically checking code for style and mistakes before you run it.]]. Security scanners such as Checkov or Trivy go further and flag risky settings.'
  ],
  steps: ['Tidy: `terraform fmt`', 'Check: `terraform validate`'],
  viz: { file: 'checks', lang: 'sh', code: ['terraform fmt', 'terraform validate'], steps: [
    { ln: 0, cap: 'fmt fixes spacing and indentation', add: [B('f', 26, 40, 'main.tf', 'messy spacing', 'a')] },
    { ln: 0, cap: 'Tidy', set: { f: { l: 'tidy', c: 'g' } } },
    { ln: 1, cap: 'validate checks the grammar and references', add: [N('v', 72, 40, '✓', 'g')], e: [['f', 'v']] },
    { ln: 1, cap: 'Valid, without touching any cloud account', add: [C('s', 72, 76, 'Success!', 'g')] }
  ] },
  task: { mode: 'sh', prompt: 'Check that your configuration is **syntactically valid**.',
    accept: ['terraform validate'],
    mistakes: [
      [/terraform\s+fmt/, 'fmt fixes formatting, but it won\'t tell you if a reference is broken. validate does.'],
      [/terraform\s+(check|lint|verify)/, 'Terraform calls its syntax check validate.'],
      [/terraform\s+plan/, 'plan also catches errors, but it contacts the cloud. validate is the offline syntax check.']
    ],
    hints: ['A word meaning "confirm it\'s correct".', 'terraform val_____'],
    sol: 'terraform validate', out: 'Success! The configuration is valid.' },
  check: [
    { q: 'Which command fixes spacing and indentation for you?', o: ['terraform validate', 'terraform fmt', 'terraform plan'], a: 1, why: 'fmt formats. validate only checks.' }
  ],
  soc: 'Automated checks in pipelines (validate plus a security scanner) stop misconfigurations before they ever reach the cloud.' },

{ id: 'tf8', topic: 'tf', week: 4, title: 'Lock it down: block public access', min: 14,
  analogy: 'A public access block is a deadbolt on the bucket\'s front door, whatever anyone sets later.',
  learn: [
    'Public storage buckets cause many data leaks. AWS has a separate resource, `aws_s3_bucket_public_access_block`, that slams the door.',
    'It has four switches, all set to true: `block_public_acls`, `block_public_policy`, `ignore_public_acls` and `restrict_public_buckets`. An [[ACL|Access Control List: a list saying who may access something.]] is one way a bucket gets opened up. true and false are booleans, written without quotes.'
  ],
  steps: ['Name the switch: `block_public_acls`', 'Add `=`', 'Set it to `true` (no quotes)'],
  viz: { file: 'main.tf', lang: 'hcl', code: ['resource "aws_s3_bucket_public_access_block" "logs" {', '  bucket                  = aws_s3_bucket.logs.id', '  block_public_acls       = true', '  block_public_policy     = true', '  ignore_public_acls      = true', '  restrict_public_buckets = true', '}'], steps: [
    { ln: -1, cap: 'A bucket with its door open to the internet', add: [B('b', 30, 46, 'bucket', 'soc-logs', 'r'), N('w', 82, 46, 'web', 'r')], e: [['w', 'b']] },
    { ln: 1, cap: 'The access block attaches to the bucket', add: [C('lk', 56, 46, 'access block', 'p')] },
    { ln: [2, 3, 4, 5], cap: 'Four switches set to true: public access denied', set: { b: { c: 'g' }, lk: { c: 'g', l: 'locked' }, w: { c: 'm' } }, e: [] }
  ] },
  task: { mode: 'hcl', file: 'main.tf', given: 'resource "aws_s3_bucket_public_access_block" "logs" {\n  bucket = aws_s3_bucket.logs.id', after: '}', prompt: 'Inside the access block, write the one line that turns on **blocking of public ACLs**.',
    accept: ['block_public_acls = true'],
    mistakes: [
      [/=\s*"true"/, 'Terraform would quietly convert "true", but booleans are written without quotes: true. Reviewers and scanners expect the real boolean.'],
      [/=\s*false/, 'false leaves the door open. Set it to true.'],
      [/block_public_acl\s*=/, 'Check the name: block_public_acls (plural).'],
      [/:\s*true/, 'Use = in HCL, not a colon.'],
      [/block_public_policy|ignore_public_acls|restrict_public_buckets/, 'That\'s one of the other switches. This one blocks public ACLs.'],
      [/=\s*(True|TRUE|yes|1)\b/, 'HCL booleans are lowercase: true']
    ],
    hints: ['name = value, where the name is block_public_acls.', 'block_public_acls = t___ (lowercase, no quotes)'],
    sol: 'block_public_acls = true', out: '$ terraform plan\n  + resource "aws_s3_bucket_public_access_block" "logs" {\n      + block_public_acls = true\n      ...\nPlan: 1 to add, 0 to change, 0 to destroy.' },
  check: [
    { q: 'What\'s the safest default for a bucket that stores logs?', o: ['Public read so tools can reach it', 'Block all public access', 'Public write for uploads'], a: 1, why: 'Logs often hold IPs, usernames and sometimes secrets. Block public access and give specific roles access instead.' }
  ],
  soc: '"Publicly exposed bucket" is a top cloud alert. Knowing the fix lets you recommend the exact change in your incident report.' },

/* ============================ DOCKER ============================ */
{ id: 'dk1', topic: 'dk', week: 1, title: 'Images vs containers', min: 10,
  analogy: 'An image is a cake recipe; a container is an actual cake baked from it. One recipe, many cakes.',
  learn: [
    'An [[image|A read-only package holding an app and everything it needs to run.]] is the recipe. A [[container|A running (or stopped) copy of an image, isolated from the rest of your system.]] is what you get when you run it.',
    '`docker run hello-world` downloads the image if you don\'t have it, then creates and starts a container from it. On Windows, Docker Desktop runs containers inside WSL 2.'
  ],
  steps: ['Command: `docker`', 'Action: `run`', 'Image name: `hello-world`'],
  viz: { file: 'shell', lang: 'sh', code: ['docker run hello-world'], steps: [
    { ln: 0, cap: 'Not on your machine yet, so Docker pulls the image', add: [N('hub', 14, 40, 'hub', 'm'), B('img', 44, 40, 'image', 'hello-world', 'p')], e: [['hub', 'img']] },
    { ln: 0, cap: 'run bakes a container from the image', add: [N('c1', 80, 40, 'C1', 'g')], e: [['hub', 'img'], ['img', 'c1']] },
    { ln: 0, cap: 'Run it again: a second container from the same image', add: [N('c2', 80, 78, 'C2', 'g')], e: [['hub', 'img'], ['img', 'c1'], ['img', 'c2']] }
  ] },
  task: { mode: 'sh', prompt: 'Run the test image **hello-world**.',
    accept: ['docker run hello-world', 'docker container run hello-world', 'docker run hello-world:latest'],
    mistakes: [
      [/docker\s+start/, 'start restarts an existing stopped container. To create a new one from an image, use run.'],
      [/^docker\s+hello/, 'Docker needs an action word first: docker run hello-world'],
      [/hello_world|helloworld|hello\s+world/, 'The image name has a dash: hello-world'],
      [/docker\s+pull/, 'pull only downloads. run downloads if needed and starts a container.'],
      [/^Docker/, 'Commands are lowercase: docker']
    ],
    hints: ['docker, then the action, then the image name.', 'docker r__ hello-world'],
    sol: 'docker run hello-world', out: "Unable to find image 'hello-world:latest' locally\nlatest: Pulling from library/hello-world\n...\nHello from Docker!\nThis message shows that your installation appears to be working correctly." },
  check: [
    { q: 'How many containers can one image create?', o: ['Exactly one', 'As many as you like', 'Two'], a: 1, why: 'Like a recipe, an image can be used to start any number of containers.' }
  ],
  soc: 'Many security tools ship as images, and analysts run untrusted samples in containers to keep them away from the main system.',
  wsl: 'With Docker Desktop installed (WSL 2 backend), run it in your WSL terminal.' },

{ id: 'dk2', topic: 'dk', week: 1, title: 'docker ps: who\'s running', min: 10,
  analogy: 'docker ps is the guest list of who\'s at the party right now; -a adds everyone who already left.',
  learn: [
    '`docker ps` lists running containers with their ID, IMAGE, STATUS and NAMES.',
    'Add `-a` to include [[exited|A stopped container. It still exists until you remove it.]] ones too. Each container gets a random name like `quirky_turing` unless you choose one with `--name`.'
  ],
  steps: ['`docker ps` shows running', 'Add `-a` for all'],
  viz: { file: 'shell', lang: 'sh', code: ['docker ps', 'docker ps -a'], steps: [
    { ln: 0, cap: 'docker ps: only running containers', add: [B('a', 30, 30, 'web', 'Up 2 hours', 'g'), B('b', 30, 70, 'db', 'Up 2 hours', 'g')] },
    { ln: 1, cap: '-a adds the ones that already stopped', add: [B('c', 72, 30, 'hello', 'Exited (0)', 'm'), B('d', 72, 70, 'xmrig?', 'Exited (1)', 'r')] },
    { ln: 1, cap: 'An unknown stopped container is worth a look', add: [C('q', 72, 92, 'who started this?', 'r')] }
  ] },
  task: { mode: 'sh', prompt: 'List **all** containers, including stopped ones.',
    accept: ['docker ps -a', 'docker ps --all', 'docker container ls -a', 'docker container ls --all', 'docker container ps -a'],
    mistakes: [
      [/^docker\s+ps\s*$/, 'That only shows running containers. Add -a for all.'],
      [/docker\s+(list|ls)\b/, 'Docker borrows the Linux process command here: docker ps'],
      [/docker\s+ps\s+all/, 'all needs dashes: --all, or the short -a.'],
      [/docker\s+images/, 'images lists recipes, not containers.']
    ],
    hints: ['The base command is docker ps.', 'docker ps plus a short flag for "all".'],
    sol: 'docker ps -a', out: 'CONTAINER ID   IMAGE         STATUS                   NAMES\n3f2a9c1b7d4e   nginx         Up 2 hours               web\n91bd02aa4c11   hello-world   Exited (0) 3 hours ago   quirky_turing' },
  check: [
    { q: 'A container shows "Exited (0)". What does that mean?', o: ['It crashed', 'It finished and stopped normally', 'It\'s still running'], a: 1, why: 'Exit code 0 means it ended successfully. Non-zero codes usually mean an error.' }
  ],
  soc: 'Checking for unexpected containers, like a crypto-miner an attacker started, is part of investigating a compromised host.' },

{ id: 'dk3', topic: 'dk', week: 2, title: 'pull and tags', min: 11,
  analogy: 'docker pull downloads a recipe, and the tag says which edition of the recipe book you want.',
  learn: [
    'Images come from a [[registry|An online library of images. Docker Hub is the default one.]]. `docker pull nginx:1.27` downloads a specific version. `docker images` lists what you have locally.',
    'The part after the colon is the [[tag|A version label after the colon. If you leave it out, Docker uses latest.]]. No tag means `latest`, which can change under your feet.'
  ],
  steps: ['`docker pull`', 'Image name, a colon, and the tag: `nginx:1.27`'],
  viz: { file: 'shell', lang: 'sh', code: ['docker pull nginx:1.27', 'docker images'], steps: [
    { ln: 0, cap: 'Docker Hub holds many editions of nginx', add: [N('hub', 20, 40, 'hub', 'm'), C('t1', 20, 72, '1.27', 'p'), C('t2', 20, 88, 'latest', 'm')] },
    { ln: 0, cap: 'Pull the exact tag you asked for', add: [B('img', 74, 40, 'local image', 'nginx:1.27', 'g')], e: [['hub', 'img']], set: { t1: { c: 'g' } } },
    { ln: 1, cap: 'docker images lists it on your machine', add: [T('n', 74, 76, 'REPOSITORY  TAG   SIZE')] }
  ] },
  task: { mode: 'sh', prompt: 'Download the **nginx** image, tag **1.27**.',
    accept: ['docker pull nginx:1.27', 'docker image pull nginx:1.27'],
    mistakes: [
      [/nginx\s+1\.27|nginx-1\.27|nginx\/1\.27|nginx@1\.27/, 'Separate the image and tag with a colon: nginx:1.27'],
      [/docker\s+(download|get|fetch)/, 'Docker\'s download command is pull.'],
      [/docker\s+run/, 'run would download it too, but then start a container. pull only downloads.'],
      [/^docker\s+pull\s+nginx\s*$/, 'That pulls latest. Add the tag: nginx:1.27']
    ],
    hints: ['docker pull IMAGE:TAG', 'docker pull nginx:____'],
    sol: 'docker pull nginx:1.27', out: '1.27: Pulling from library/nginx\nDigest: sha256:3b7e...\nStatus: Downloaded newer image for nginx:1.27' },
  check: [
    { q: 'docker pull ubuntu with no tag downloads:', o: ['The oldest version', 'ubuntu:latest', 'Nothing'], a: 1, why: 'No tag means latest.' }
  ],
  soc: 'Pinning exact tags and pulling only from trusted registries helps block poisoned images, a real supply-chain attack path.' },

{ id: 'dk4', topic: 'dk', week: 2, title: 'Step inside: run -it', min: 12,
  analogy: 'docker run -it is stepping inside the cake to look around: you get a live terminal in the container.',
  learn: [
    '`-i` keeps input open and `-t` gives you a [[TTY|A terminal interface: the prompt you type into.]]. Together, `-it` hands you a shell: `docker run -it ubuntu bash`.',
    'Typing `exit` leaves and stops the container. Add `--rm` and Docker deletes it on exit, so nothing is left behind. That\'s a perfect throwaway sandbox.'
  ],
  steps: ['`docker run`', 'Flags: `-it` and `--rm`', 'Image `ubuntu`, then the program to run: `bash`'],
  viz: { file: 'shell', lang: 'sh', code: ['docker run -it --rm ubuntu bash', 'exit'], steps: [
    { ln: 0, cap: 'A fresh container starts from ubuntu', add: [B('c', 50, 36, 'container', 'ubuntu', 'p')] },
    { ln: 0, cap: '-it connects your keyboard and screen to bash inside', add: [N('you', 14, 36, 'you', 'b')], e: [['you', 'c']], set: { c: { l: 'root@3f2a:/#', c: 'g' } } },
    { ln: 1, cap: 'exit: the container stops, and --rm deletes it', set: { c: { l: 'deleted', c: 'm' } }, e: [] },
    { ln: 1, cap: 'Nothing left behind', rm: ['c'], add: [T('n', 50, 40, 'clean')] }
  ] },
  task: { mode: 'sh', prompt: 'Start a throwaway **ubuntu** container with an interactive **bash** shell that is **deleted automatically** when you exit.',
    accept: ['docker run -it --rm ubuntu bash', 'docker run --rm -it ubuntu bash', 'docker run -it --rm ubuntu /bin/bash', 'docker run -i -t --rm ubuntu bash'],
    mistakes: [
      [/^docker\s+run\s+-it\s+ubuntu\s+(\/bin\/)?bash\s*$/, 'Almost! Add --rm so the container is deleted when you exit.'],
      [/^docker\s+run\s+--rm\s+ubuntu/, 'Without -it you won\'t get an interactive terminal, and bash exits straight away.'],
      [/(^|\s)-rm\b/, 'rm is a long option, so it takes two dashes: --rm'],
      [/bash\s+ubuntu/, 'Image first, then the program: ubuntu bash'],
      [/docker\s+exec/, 'exec enters a container that is already running. To start a new one, use run.']
    ],
    hints: ['You need two flags: one for interactive terminal, one for auto-delete.', 'docker run -it --rm ubuntu ____'],
    sol: 'docker run -it --rm ubuntu bash', out: 'root@3f2a9c1b7d4e:/# ' },
  check: [
    { q: 'What does --rm do?', o: ['Removes the image', 'Deletes the container when it stops', 'Runs it as root'], a: 1, why: '--rm cleans up the container on exit. The image stays.' }
  ],
  soc: 'Disposable containers make safe sandboxes for opening suspicious files or testing tools in your own lab, without touching your real system.' },

{ id: 'dk5', topic: 'dk', week: 3, title: 'Ports: open a window', min: 13,
  analogy: '-p 8080:80 is mail forwarding: anything arriving at your house\'s door 8080 is passed to the container\'s door 80.',
  learn: [
    'Containers are sealed off by default. A [[port|A numbered door that network traffic arrives at. Web servers listen on 80 (HTTP) and 443 (HTTPS).]] mapping opens one: `-p HOST:CONTAINER`.',
    '`-d` runs it [[detached|In the background, so you get your terminal back.]], and `--name web` gives it a name you can use later.'
  ],
  steps: ['`docker run`', 'Flags: `-d`, `--name web`, `-p 8080:80`', 'Image: `nginx`'],
  viz: { file: 'shell', lang: 'sh', code: ['docker run -d --name web -p 8080:80 nginx'], steps: [
    { ln: 0, cap: 'nginx listens on port 80 inside the container', add: [B('c', 72, 40, 'container web', ':80 nginx', 'p')] },
    { ln: 0, cap: 'Your laptop opens port 8080', add: [B('h', 24, 40, 'your laptop', ':8080', 'b')] },
    { ln: 0, cap: 'Traffic to 8080 is forwarded to 80', e: [['h', 'c']], add: [C('pk', 24, 76, 'request', 'a')] },
    { ln: 0, cap: 'localhost:8080 now shows the nginx page', set: { pk: { x: 72 } } }
  ] },
  task: { mode: 'sh', prompt: 'Run **nginx** in the background, named **web**, with host port **8080** mapped to container port **80**.',
    accept: ['docker run -d --name web -p 8080:80 nginx', 'docker run -d --name=web -p 8080:80 nginx', 'docker run -d --name web --publish 8080:80 nginx'],
    mistakes: [
      [/-p\s*80:8080/, 'Reversed: the host side comes first, then the container: -p 8080:80'],
      [/(^|\s)-name\b/, 'Long options use two dashes: --name'],
      [/^(?!.*(\s-d\b|\s-\w*d\w*\b|--detach)).*$/, 'Add -d so it runs in the background.'],
      [/^(?!.*--name).*$/, 'Give it a name with --name web.'],
      [/^(?!.*(-p|--publish)).*$/, 'Map the ports with -p 8080:80.'],
      [/nginx\s+(-d|--name|-p)/, 'Put the flags before the image name. Anything after the image is passed to the container instead.']
    ],
    hints: ['Three flags: background, name, port mapping. Then the image.', 'docker run -d --name web -p HOST:CONTAINER nginx'],
    sol: 'docker run -d --name web -p 8080:80 nginx', out: 'a4c1e93f0b6d2e7c58b19f3d0a6e4c27b8f1d95e03a7c6b2e4f81d0c9a3b5e7f' },
  check: [
    { q: 'With -p 8080:80, which address reaches nginx from your browser?', o: ['http://localhost:80', 'http://localhost:8080', 'http://nginx:80'], a: 1, why: 'You connect to the host side, 8080, and Docker forwards it to 80.' }
  ],
  soc: 'Unexpected exposed ports, like a database reachable from anywhere, are a common finding. Reading -p mappings tells you what\'s reachable.' },

{ id: 'dk6', topic: 'dk', week: 3, title: 'docker logs: the flight recorder', min: 12,
  analogy: 'docker logs is a container\'s flight recorder: everything it printed, played back.',
  learn: [
    '`docker logs web` shows everything the container printed. `--tail 50` limits it to the last 50 lines, and `-f` follows new lines live.',
    'For a web server like nginx, the logs are its access log: every request with the IP, path and status code. That\'s where you\'ll see [[scanning|Automated probing of a server for weak spots, like leaked files or login pages.]].'
  ],
  steps: ['`docker logs`', 'Limit: `--tail 50`', 'Which container: `web`'],
  viz: { file: 'shell', lang: 'sh', code: ['docker logs --tail 50 web'], steps: [
    { ln: 0, cap: 'The container keeps everything it printed', add: [B('c', 22, 40, 'web', 'nginx', 'p')] },
    { ln: 0, cap: '--tail 50 plays back only the newest lines', add: [B('l', 70, 26, 'log', 'GET / 200', 'm'), B('l2', 70, 56, 'log', 'GET /.env 404', 'r')], e: [['c', 'l'], ['c', 'l2']] },
    { ln: 0, cap: 'GET /.env from an unknown IP: someone is scanning', add: [C('s', 70, 84, 'scanner', 'r')] }
  ] },
  task: { mode: 'sh', prompt: 'Show the last **50** log lines of the container named **web**.',
    accept: ['docker logs --tail 50 web', 'docker logs -n 50 web', 'docker logs --tail=50 web', 'docker container logs --tail 50 web', 'docker logs web --tail 50'],
    mistakes: [
      [/docker\s+log\s/, 'It\'s logs, plural.'],
      [/(--tail|-n)\s*=?\s*50\s*$/, 'Tell Docker which container: add web at the end.'],
      [/^docker\s+logs\s+web\s*$/, 'That prints the entire history. Add --tail 50 for just the newest lines.'],
      [/\|\s*tail/, 'Piping into tail works too, but Docker has its own flag: --tail 50'],
      [/(^|\s)-tail\b/, 'The long option needs two dashes: --tail']
    ],
    hints: ['docker logs, a flag for "only the end", then the name.', 'docker logs --tail 50 ___'],
    sol: 'docker logs --tail 50 web', out: '172.17.0.1 - - [08/Dec/2026:09:12:01 +0000] "GET / HTTP/1.1" 200 615\n185.220.101.4 - - [08/Dec/2026:09:12:44 +0000] "GET /.env HTTP/1.1" 404 153\n185.220.101.4 - - [08/Dec/2026:09:12:45 +0000] "GET /wp-login.php HTTP/1.1" 404 153' },
  check: [
    { q: 'A burst of GET /.env and /wp-login.php requests most likely means:', o: ['Normal visitors', 'Automated scanning for secrets and weak logins', 'A DNS problem'], a: 1, why: 'Bots probe every public server for leaked .env files and WordPress logins.' }
  ],
  soc: 'Container logs are evidence: you\'ll search them for scanner IPs, error spikes and exploit attempts.' },

{ id: 'dk7', topic: 'dk', week: 4, title: 'Dockerfile: write the recipe', min: 15,
  analogy: 'A Dockerfile is the recipe card: start from a base, add your ingredients, say how to serve it.',
  learn: [
    '`FROM` picks the [[base image|The starting image your recipe builds on, like python:3.12-slim.]]. `COPY` adds your files. `RUN` runs commands while building. `CMD` says what runs when a container starts.',
    'Build it with `docker build -t myapp .` (the dot means "this folder"). The list form `CMD ["python", "/app.py"]` is written as JSON, so it needs double quotes.'
  ],
  steps: ['`FROM python:3.12-slim`', '`COPY app.py /app.py`', '`CMD ["python", "/app.py"]`'],
  viz: { file: 'Dockerfile', lang: 'docker', code: ['FROM python:3.12-slim', 'COPY app.py /app.py', 'CMD ["python", "/app.py"]'], steps: [
    { ln: 0, cap: 'FROM: start from a base layer', add: [B('l1', 50, 80, 'layer 1', 'python:3.12-slim', 'b')] },
    { ln: 1, cap: 'COPY: a new layer with your file', add: [B('l2', 50, 52, 'layer 2', '+ /app.py', 'p')] },
    { ln: 2, cap: 'CMD: what runs when a container starts', add: [B('l3', 50, 24, 'start command', 'python /app.py', 'g')] }
  ] },
  task: { mode: 'docker', file: 'Dockerfile', rows: 4, prompt: 'Write a 3-line Dockerfile: start **FROM python:3.12-slim**, **COPY app.py** to **/app.py**, and set **CMD** to run python /app.py in list form: **["python", "/app.py"]**',
    accept: ['FROM python:3.12-slim\nCOPY app.py /app.py\nCMD ["python", "/app.py"]', 'FROM python:3.12-slim\nCOPY app.py /app.py\nCMD ["python3", "/app.py"]'],
    mistakes: [
      [/CMD\s*\[\s*'/, 'The list form is JSON, and JSON needs double quotes.'],
      [/^\s*RUN\s+python/m, 'RUN executes while building the image. CMD is what runs when the container starts.'],
      [/FROM\s+python\s+3/, 'Image and tag are joined by a colon: python:3.12-slim'],
      [/^\s*(?!FROM)\S/, 'A Dockerfile starts with FROM.'],
      [/CMD\s+python\s/, 'That shell form works, but the task asks for the list form: CMD ["python", "/app.py"]'],
      [/COPY\s+\/app\.py\s+app\.py/, 'COPY goes source then destination: COPY app.py /app.py'],
      [/ADD\s/, 'ADD works too, but COPY is the recommended choice for plain files.']
    ],
    hints: ['Three lines, each starting with an instruction in capitals: FROM, COPY, CMD.', 'CMD ["python", "/app.py"] (double quotes, comma between)'],
    sol: 'FROM python:3.12-slim\nCOPY app.py /app.py\nCMD ["python", "/app.py"]', out: '$ docker build -t myapp .\n => [1/2] FROM python:3.12-slim\n => [2/2] COPY app.py /app.py\n => naming to docker.io/library/myapp\n$ docker run myapp\nHello from app.py' },
  check: [
    { q: 'Which instruction runs while the image is being BUILT?', o: ['CMD', 'RUN', 'FROM'], a: 1, why: 'RUN executes during the build (for example, installing packages). CMD runs later, when a container starts.' }
  ],
  soc: 'Reviewing Dockerfiles for running as root, secrets copied in, or untrusted base images is part of container security reviews.' },

{ id: 'dk8', topic: 'dk', week: 4, title: 'docker diff: what changed?', min: 13,
  analogy: 'docker diff is a before-and-after photo of a room: it shows what was added, changed or removed since the container started.',
  learn: [
    'Every container starts from a clean image. `docker diff web` lists files changed since then: A = added, C = changed, D = deleted.',
    'It\'s a gentle first step in [[forensics|Collecting and examining evidence to work out what happened.]] because it reads without running anything inside. `docker exec -it web sh` lets you look around inside, but anything you run there can change the evidence.'
  ],
  steps: ['`docker diff`', 'Container name: `web`'],
  viz: { file: 'shell', lang: 'sh', code: ['docker diff web'], steps: [
    { ln: 0, cap: 'The image is the clean "before" photo', add: [B('i', 24, 40, 'image', 'clean', 'm')] },
    { ln: 0, cap: 'The running container is "after"', add: [B('c', 76, 40, 'container', 'running', 'p')], e: [['i', 'c']] },
    { ln: 0, cap: 'diff lists the differences', add: [C('a', 60, 78, 'A /tmp/x.sh', 'r'), C('b', 88, 78, 'C /etc/crontab', 'a')] }
  ] },
  task: { mode: 'sh', prompt: 'Show which files were **added or changed** inside the container **web** since it started.',
    accept: ['docker diff web', 'docker container diff web'],
    mistakes: [
      [/docker\s+exec/, 'exec runs commands inside, but Docker has a dedicated command that lists changed files: diff'],
      [/docker\s+inspect/, 'inspect shows configuration, not file changes.'],
      [/docker\s+(changes|changed|compare)/, 'Close! The command is diff.'],
      [/docker\s+logs/, 'logs shows what the app printed. To see changed files, use diff.'],
      [/^docker\s+diff\s*$/, 'Which container? Add web.']
    ],
    hints: ['Think of the word programmers use for "differences".', 'docker d___ web'],
    sol: 'docker diff web', out: 'C /tmp\nA /tmp/x.sh\nC /etc\nC /etc/crontab' },
  check: [
    { q: 'In docker diff output, what does A /tmp/x.sh mean?', o: ['The file was deleted', 'The file was added', 'The file was archived'], a: 1, why: 'A = added, C = changed, D = deleted.' },
    { q: 'Why is a new script in /tmp plus a changed /etc/crontab alarming?', o: ['It means an update ran', 'Something dropped a script and may have scheduled it to run repeatedly', 'Nothing, that\'s normal'], a: 1, why: 'crontab schedules jobs. A dropped script plus a crontab change is a classic persistence pattern.' }
  ],
  soc: 'docker diff quickly reveals dropped scripts or a modified crontab in a compromised container, without logging in and disturbing evidence.' },

/* ============================ KUBERNETES ============================ */
{ id: 'k81', topic: 'k8', week: 1, title: 'Clusters and pods', min: 11,
  analogy: 'Kubernetes is a shipping port: containers are the cargo, pods are the crates they travel in, nodes are the ships.',
  learn: [
    'A [[cluster|A group of machines that Kubernetes manages as one.]] is made of [[node|One machine (virtual or physical) in the cluster that runs your workloads.]]s. Kubernetes doesn\'t run bare containers; it runs [[pod|The smallest unit Kubernetes runs: one or more containers sharing a network address.]]s.',
    'You talk to the cluster with `kubectl`. Commands read like sentences: verb, then thing. `kubectl get pods` lists the pods.'
  ],
  steps: ['Tool: `kubectl`', 'Verb: `get`', 'Thing: `pods`'],
  viz: { file: 'shell', lang: 'sh', code: ['kubectl get pods'], steps: [
    { ln: -1, cap: 'A cluster with two nodes (the ships)', add: [B('n1', 28, 30, 'node 1', ' ', 'm'), B('n2', 72, 30, 'node 2', ' ', 'm')] },
    { ln: -1, cap: 'Pods (the crates) are placed on nodes', add: [N('p1', 20, 70, 'web', 'p'), N('p2', 36, 70, 'api', 'p'), N('p3', 72, 70, 'db', 'p')], e: [['n1', 'p1'], ['n1', 'p2'], ['n2', 'p3']] },
    { ln: 0, cap: 'kubectl get pods asks the cluster for the list', set: { p1: { c: 'g' }, p2: { c: 'g' }, p3: { c: 'g' } }, add: [C('k', 50, 94, 'kubectl get pods', 'a')] }
  ] },
  task: { mode: 'sh', prompt: 'List the **pods** in your current namespace.',
    accept: ['kubectl get pods', 'kubectl get pod', 'kubectl get po'],
    mistakes: [
      [/kubectl\s+(pods|list|ls|show)/, 'kubectl reads like a sentence: verb, then thing. kubectl get pods'],
      [/docker\s+ps/, 'That\'s Docker\'s view of one machine. Ask the cluster through kubectl.'],
      [/kubectl\s+get\s*$/, 'Get what? Add pods.'],
      [/kubectl\s+describe/, 'describe gives the long story for one item. To list them, use get.'],
      [/kubectl\s+get\s+nodes/, 'That lists the ships. The task asks for the crates: pods.']
    ],
    hints: ['kubectl, then a verb meaning "show me", then the thing.', 'kubectl get ____'],
    sol: 'kubectl get pods', out: 'NAME         READY   STATUS    RESTARTS   AGE\nweb-7d4b9c   1/1     Running   0          3h\napi-5f8c2a   1/1     Running   0          3h' },
  check: [
    { q: 'What is the smallest thing Kubernetes runs?', o: ['A container', 'A pod', 'A node'], a: 1, why: 'Kubernetes schedules pods. A pod wraps one or more containers.' }
  ],
  soc: 'In cloud SOC work you\'ll list pods to spot unknown workloads, a common sign of cryptojacking in a compromised cluster.' },

{ id: 'k82', topic: 'k8', week: 1, title: 'Nodes: the fleet', min: 10,
  analogy: 'Checking nodes is checking which ships are in the fleet and fit to sail.',
  learn: [
    'The [[control plane|The brain of the cluster: it decides where pods run and stores the cluster\'s state.]] manages worker nodes. `kubectl get nodes` lists them with a STATUS: Ready is healthy.',
    '`-o wide` is an output format that adds columns such as each node\'s internal IP address and operating system.'
  ],
  steps: ['`kubectl get nodes`', 'Wider output: `-o wide`'],
  viz: { file: 'shell', lang: 'sh', code: ['kubectl get nodes -o wide'], steps: [
    { ln: -1, cap: 'The control plane (brain) manages the workers', add: [N('cp', 50, 18, 'CP', 'a'), B('w1', 24, 60, 'worker-1', 'Ready', 'g'), B('w2', 76, 60, 'worker-2', 'Ready', 'g')], e: [['cp', 'w1'], ['cp', 'w2']] },
    { ln: 0, cap: '-o wide adds each node\'s internal IP', add: [C('i1', 24, 88, '10.0.2.15', 'b'), C('i2', 76, 88, '10.0.2.16', 'b')] }
  ] },
  task: { mode: 'sh', prompt: 'List the **nodes** with extra details, such as their IP addresses.',
    accept: ['kubectl get nodes -o wide', 'kubectl get node -o wide', 'kubectl get no -o wide', 'kubectl get nodes -owide', 'kubectl get nodes --output wide', 'kubectl get nodes --output=wide'],
    mistakes: [
      [/(--wide|\s-wide)/, 'wide is an output format: -o wide'],
      [/^kubectl\s+get\s+nodes?\s*$/, 'Right list, but add -o wide for the extra columns.'],
      [/-o\s*$/, 'Which format? -o wide'],
      [/get\s+pods/, 'Pods are the crates. The task asks for the ships: nodes.']
    ],
    hints: ['Start with kubectl get nodes, then add an output option.', 'kubectl get nodes -o ____'],
    sol: 'kubectl get nodes -o wide', out: 'NAME       STATUS   ROLES           VERSION   INTERNAL-IP   OS-IMAGE\ncp-1       Ready    control-plane   v1.31.2   10.0.2.10     Ubuntu 24.04\nworker-1   Ready    <none>          v1.31.2   10.0.2.15     Ubuntu 24.04' },
  check: [
    { q: 'A node shows STATUS NotReady. What\'s the first thought?', o: ['It\'s fine', 'Pods on it may not be running, check the node', 'Delete the cluster'], a: 1, why: 'NotReady means the node isn\'t healthy, so its workloads are at risk. Investigate it first.' }
  ],
  soc: 'Node IPs let you map an alert, like outbound traffic from 10.0.2.15, back to the exact machine in the cluster.' },

{ id: 'k83', topic: 'k8', week: 2, title: 'Namespaces: floors of a building', min: 11,
  analogy: 'Namespaces are floors in an office building: same building, separate teams, separate rooms.',
  learn: [
    'A [[namespace|A named section of a cluster that keeps resources apart.]] groups resources. Your commands use the `default` namespace unless you say otherwise.',
    '`kube-system` holds the cluster\'s own parts. `-n kube-system` targets one namespace, and `-A` means all namespaces at once.'
  ],
  steps: ['`kubectl get pods`', 'Pick the floor: `-n kube-system`'],
  viz: { file: 'shell', lang: 'sh', code: ['kubectl get pods -n kube-system'], steps: [
    { ln: -1, cap: 'One cluster, several floors', add: [B('d', 50, 16, 'default', 'web, api', 'm'), B('k', 50, 46, 'kube-system', 'dns, proxy', 'm'), B('x', 50, 76, 'x-cache', '???', 'm')] },
    { ln: 0, cap: '-n kube-system: look at just that floor', set: { k: { c: 'p' } } },
    { ln: -1, cap: '-A checks every floor, including odd ones', set: { d: { c: 'p' }, x: { c: 'r' } }, add: [C('q', 86, 76, 'suspicious', 'r')] }
  ] },
  task: { mode: 'sh', prompt: 'List the pods in the **kube-system** namespace.',
    accept: ['kubectl get pods -n kube-system', 'kubectl get pods --namespace kube-system', 'kubectl get pods --namespace=kube-system', 'kubectl -n kube-system get pods', 'kubectl get pod -n kube-system', 'kubectl get po -n kube-system'],
    mistakes: [
      [/kubectl\s+get\s+kube-system/, 'kube-system is a namespace, not a resource type. Use get pods -n kube-system'],
      [/-n\s*$/, 'Which namespace? -n kube-system'],
      [/kube_system|kubesystem/, 'The namespace name has a dash: kube-system'],
      [/\s-A\b/, '-A shows all namespaces. The task asks for just kube-system.']
    ],
    hints: ['kubectl get pods, plus a flag that picks the namespace.', 'kubectl get pods -n ___________'],
    sol: 'kubectl get pods -n kube-system', out: 'NAME                          READY   STATUS    AGE\ncoredns-6f6b679f8f-2xk9p      1/1     Running   12d\nkube-proxy-8hzq4              1/1     Running   12d\netcd-cp-1                     1/1     Running   12d' },
  check: [
    { q: 'What does kubectl get pods -A show?', o: ['Only active pods', 'Pods in all namespaces', 'Pods sorted A to Z'], a: 1, why: '-A is short for --all-namespaces.' }
  ],
  soc: 'Attackers hide workloads in unusual namespaces, so during an investigation always check every namespace with -A.' },

{ id: 'k84', topic: 'k8', week: 2, title: 'describe: the full story', min: 12,
  analogy: 'describe is a pod\'s medical chart: history, vital signs and recent events in one place.',
  learn: [
    '`kubectl describe pod web-7d4b9c` shows everything about one pod: image, node, IP, restarts.',
    'The Events section at the bottom tells the story: image pulled, container started, or errors like [[CrashLoopBackOff|A pod that keeps crashing, with Kubernetes waiting longer before each restart.]].'
  ],
  steps: ['`kubectl describe`', 'Type: `pod`', 'Name: `web-7d4b9c`'],
  viz: { file: 'shell', lang: 'sh', code: ['kubectl describe pod web-7d4b9c'], steps: [
    { ln: 0, cap: 'get gives a one-line summary', add: [B('s', 50, 16, 'get', 'web-7d4b9c Running', 'm')] },
    { ln: 0, cap: 'describe opens the full chart', add: [B('i', 26, 52, 'Image', 'evil.io/nginx', 'r'), B('n', 74, 52, 'Node', 'worker-2', 'p')] },
    { ln: 0, cap: 'Events tell the story: pulled from an unfamiliar registry', add: [C('e', 50, 86, 'Pulled image "evil.io/nginx"', 'r')] }
  ] },
  task: { mode: 'sh', prompt: 'Show the full details and events for the pod named **web-7d4b9c**.',
    accept: ['kubectl describe pod web-7d4b9c', 'kubectl describe pods web-7d4b9c', 'kubectl describe po web-7d4b9c', 'kubectl describe pod/web-7d4b9c'],
    mistakes: [
      [/kubectl\s+get\s+pods?\s+web/, 'get gives a one-line summary. describe gives the full story with events.'],
      [/describe\s+web-7d4b9c/, 'Name the type too: describe pod web-7d4b9c'],
      [/web-7d4b9c\s+pod/, 'Type first, then name: pod web-7d4b9c'],
      [/kubectl\s+logs/, 'logs shows what the app printed. describe shows the pod\'s details and events.']
    ],
    hints: ['Verb, type, name.', 'kubectl describe pod ____'],
    sol: 'kubectl describe pod web-7d4b9c', out: 'Name:     web-7d4b9c\nNode:     worker-2/10.0.2.16\nImage:    nginx:1.27\n...\nEvents:\n  Normal  Pulled   3h  kubelet  Container image "nginx:1.27" already present\n  Normal  Started  3h  kubelet  Started container web' },
  check: [
    { q: 'Where in describe output do you see what recently happened to a pod?', o: ['Labels', 'Events', 'Name'], a: 1, why: 'The Events section at the bottom lists recent actions and errors.' }
  ],
  soc: 'Events can reveal an image pulled from an unfamiliar registry, a red flag for a malicious deployment.' },

{ id: 'k85', topic: 'k8', week: 3, title: 'kubectl logs: last words', min: 12,
  analogy: 'Same flight recorder as docker logs, but Kubernetes finds the right ship for you.',
  learn: [
    '`kubectl logs web-7d4b9c` prints what the pod\'s container wrote. `-f` follows live and `--tail 50` limits lines.',
    'When a container crashes and restarts, the current logs start fresh. `--previous` (or `-p`) shows the run that crashed, its [[last words|Informal term: the final log lines a process wrote before it died. Often the clue you need.]].'
  ],
  steps: ['`kubectl logs`', 'Pod name: `web-7d4b9c`', 'Earlier run: `--previous`'],
  viz: { file: 'shell', lang: 'sh', code: ['kubectl logs web-7d4b9c --previous'], steps: [
    { ln: -1, cap: 'Run 1 crashed', add: [B('r1', 26, 40, 'run 1', 'crashed', 'r')] },
    { ln: -1, cap: 'Kubernetes restarted it: run 2 starts with empty logs', add: [B('r2', 74, 40, 'run 2', 'running', 'g')], e: [['r1', 'r2']] },
    { ln: 0, cap: '--previous reads run 1\'s last words', add: [C('l', 26, 78, 'segfault in /upload', 'r')] }
  ] },
  task: { mode: 'sh', prompt: 'Show logs from the **previous (crashed)** run of pod **web-7d4b9c**.',
    accept: ['kubectl logs web-7d4b9c --previous', 'kubectl logs web-7d4b9c -p', 'kubectl logs --previous web-7d4b9c', 'kubectl logs -p web-7d4b9c', 'kubectl logs pod/web-7d4b9c --previous', 'kubectl logs web-7d4b9c --previous=true'],
    mistakes: [
      [/^kubectl\s+logs\s+web-7d4b9c\s*$/, 'That shows the current run. Add --previous to see the run that crashed.'],
      [/kubectl\s+log\s/, 'It\'s logs, plural.'],
      [/--prev\b|--last|--before/, 'The flag is --previous (or -p).'],
      [/describe/, 'describe shows events. To read what the app printed, use logs.']
    ],
    hints: ['kubectl logs, the pod name, plus a flag meaning "the one before".', 'kubectl logs web-7d4b9c --pr______'],
    sol: 'kubectl logs web-7d4b9c --previous', out: '2026/12/08 03:20:11 POST /upload from 185.220.101.4\n2026/12/08 03:20:11 panic: runtime error: index out of range\ngoroutine 1 [running]: ...' },
  check: [
    { q: 'Why do current logs sometimes look empty after a crash?', o: ['Logs are encrypted', 'The restarted container is a fresh run with new logs', 'kubectl is broken'], a: 1, why: 'Each restart begins a new log. The crash details live in the previous run.' }
  ],
  soc: '--previous is how you read what a container printed right before it crashed, which is often the exploit attempt or error that killed it.' },

{ id: 'k86', topic: 'k8', week: 3, title: 'Manifests: the shipping label', min: 13,
  analogy: 'A manifest is a shipping label: what kind of package, what it\'s called, and what\'s inside.',
  learn: [
    'Kubernetes objects are described in [[YAML|A text format of key: value pairs where indentation matters. Tabs are not allowed, only spaces.]] files called manifests.',
    'Every manifest starts with `apiVersion` and `kind`, then `metadata` (name, labels) and `spec` (what it should contain). Apply one with `kubectl apply -f pod.yaml`.'
  ],
  steps: ['Line 1: `apiVersion: v1`', 'Line 2: `kind: Pod`', 'Note the space after each colon'],
  viz: { file: 'pod.yaml', lang: 'yaml', code: ['apiVersion: v1', 'kind: Pod', 'metadata:', '  name: web', 'spec:', '  containers:', '  - name: web', '    image: nginx:1.27'], steps: [
    { ln: [0, 1], cap: 'What kind of package: a Pod, API version v1', add: [C('k', 22, 18, 'kind: Pod', 'p')] },
    { ln: [2, 3], cap: 'metadata: the label on the box', add: [C('m', 22, 46, 'name: web', 'b')] },
    { ln: [4, 5, 6, 7], cap: 'spec: what\'s inside', add: [B('s', 70, 46, 'container', 'nginx:1.27', 'g')], e: [['k', 's']] },
    { ln: -1, cap: 'kubectl apply -f pod.yaml ships it', add: [C('a', 50, 86, 'kubectl apply -f pod.yaml', 'a')] }
  ] },
  task: { mode: 'yaml', file: 'pod.yaml', rows: 3, prompt: 'Write the first two lines of a Pod manifest: **apiVersion v1** and **kind Pod**.',
    accept: ['apiVersion: v1\nkind: Pod'],
    mistakes: [
      [/apiversion|ApiVersion|api_version/, 'Keys are case-sensitive: apiVersion (lowercase a, capital V).'],
      [/kind:\s*pod\b/, 'Kinds are capitalized: Pod'],
      [/=/, 'YAML uses key: value, not =.'],
      [/:\S/, 'Put a space after the colon: key: value'],
      [/^\s+\S/m, 'Top-level keys start at the very beginning of the line, with no indent.'],
      [/\t/, 'YAML doesn\'t allow tabs. Use spaces.']
    ],
    hints: ['Two lines, each key: value.', 'apiVersion: v1  then on the next line  kind: Pod'],
    sol: 'apiVersion: v1\nkind: Pod', out: '$ kubectl apply -f pod.yaml --dry-run=client\npod/web created (dry run)' },
  check: [
    { q: 'Which manifest setting is a big security red flag?', o: ['replicas: 2', 'privileged: true', 'name: web'], a: 1, why: 'A privileged container can reach the node\'s kernel and devices, which can let an attacker escape to the host.' }
  ],
  soc: 'Reviewing manifests for privileged: true or hostPath mounts is how you catch pods that could break out onto the node.' },

{ id: 'k87', topic: 'k8', week: 4, title: 'Deployments and scaling', min: 13,
  analogy: 'A Deployment is a shift manager: you say "keep 3 cashiers working", and it replaces anyone who leaves.',
  learn: [
    'A [[Deployment|A controller that keeps a set number of identical pods (replicas) running and rolls out updates.]] watches its pods. If one dies, it starts a replacement.',
    '`kubectl scale deployment web --replicas=3` changes how many copies run. You scale the Deployment, not individual pods.'
  ],
  steps: ['`kubectl scale`', 'What: `deployment web`', 'How many: `--replicas=3`'],
  viz: { file: 'shell', lang: 'sh', code: ['kubectl scale deployment web --replicas=3'], steps: [
    { ln: -1, cap: 'The Deployment keeps 1 pod running', add: [B('d', 50, 16, 'deployment', 'web  want: 1', 'p'), N('a', 50, 64, 'P1', 'g')], e: [['d', 'a']] },
    { ln: 0, cap: 'Scale to 3: two more pods appear', set: { d: { l: 'web  want: 3' }, a: { x: 24 } }, add: [N('b', 50, 64, 'P2', 'g'), N('c', 76, 64, 'P3', 'g')], e: [['d', 'a'], ['d', 'b'], ['d', 'c']] },
    { ln: -1, cap: 'Delete one, and the manager replaces it', rm: ['b'], add: [N('b2', 50, 64, 'P4', 'a')], e: [['d', 'a'], ['d', 'b2'], ['d', 'c']] }
  ] },
  task: { mode: 'sh', prompt: 'Scale the deployment **web** to **3** replicas.',
    accept: ['kubectl scale deployment web --replicas=3', 'kubectl scale deployment web --replicas 3', 'kubectl scale deployment/web --replicas=3', 'kubectl scale deploy web --replicas=3', 'kubectl scale deploy/web --replicas=3', 'kubectl scale --replicas=3 deployment web', 'kubectl scale --replicas=3 deployment/web', 'kubectl scale deployments web --replicas=3'],
    mistakes: [
      [/--replica\b|--replica=/, 'The flag is plural: --replicas'],
      [/scale\s+pods?\b/, 'You scale the deployment, not an individual pod.'],
      [/-r\s*=?\s*3|--count|--size/, 'The flag is --replicas=3'],
      [/scale\s+web\s/, 'Say what kind of thing web is: deployment web'],
      [/(^|\s)-replicas/, 'Long options use two dashes: --replicas']
    ],
    hints: ['kubectl scale, the type and name, then how many.', 'kubectl scale deployment web --replicas=_'],
    sol: 'kubectl scale deployment web --replicas=3', out: 'deployment.apps/web scaled' },
  check: [
    { q: 'You delete a malicious pod and it comes right back. Why?', o: ['kubectl is broken', 'A controller such as a Deployment is recreating it', 'The pod is immortal'], a: 1, why: 'Controllers keep the desired count. Find and remove the Deployment (or other controller), not just the pod.' }
  ],
  soc: 'When a bad pod keeps coming back, the fix is to find the controller recreating it. That\'s a key cluster-response move.' },

{ id: 'k88', topic: 'k8', week: 4, title: 'auth can-i: check your badge', min: 12,
  analogy: 'kubectl auth can-i asks the security desk "is my badge allowed through this door?" before you try it.',
  learn: [
    'Kubernetes uses [[RBAC|Role-Based Access Control: permissions go to roles, and roles are given to users or service accounts.]]. Pods act as a [[service account|An identity used by a pod, not a human, to talk to the cluster.]].',
    '`kubectl auth can-i delete pods` answers yes or no. `--list` shows everything you\'re allowed to do.'
  ],
  steps: ['`kubectl auth can-i`', 'The verb: `delete`', 'The thing: `pods`'],
  viz: { file: 'shell', lang: 'sh', code: ['kubectl auth can-i delete pods'], steps: [
    { ln: 0, cap: 'You show your badge and name a door', add: [N('u', 18, 40, 'you', 'b'), B('d', 76, 40, 'door', 'delete pods', 'm')] },
    { ln: 0, cap: 'RBAC checks your roles', add: [N('r', 47, 40, 'RBAC', 'a')], e: [['u', 'r'], ['r', 'd']] },
    { ln: 0, cap: 'Answer: no. The door stays shut', set: { d: { c: 'r', l: 'no' } } }
  ] },
  task: { mode: 'sh', prompt: 'Check whether you are allowed to **delete pods**.',
    accept: ['kubectl auth can-i delete pods', 'kubectl auth can-i delete pod', 'kubectl auth can-i delete po'],
    mistakes: [
      [/^kubectl\s+can-i/, 'can-i lives under auth: kubectl auth can-i ...'],
      [/can-i\s+pods\s+delete/, 'Verb first, then the thing: can-i delete pods'],
      [/can_i|cani|can\s+i/, 'Written with a dash: can-i'],
      [/kubectl\s+delete/, 'Careful! That would actually delete pods. The task is only to check permission.']
    ],
    hints: ['kubectl auth, then a question-like word with a dash.', 'kubectl auth can-i ______ pods'],
    sol: 'kubectl auth can-i delete pods', out: 'no' },
  check: [
    { q: 'You find a stolen service-account token. What should you check first?', o: ['Its creation date', 'What it\'s allowed to do (can-i --list)', 'Its file size'], a: 1, why: 'Its permissions define the blast radius: what an attacker holding it could do.' }
  ],
  soc: 'Checking what a stolen token can do with can-i --list tells you the blast radius of a Kubernetes incident.' }
];

const ROADMAP = {
  py: ['Reading files and logs', 'Regex basics', 'JSON logs', 'Project: failed-login report'],
  lx: ['journalctl and systemd', 'Network: ss and ip', 'cron and persistence', 'Your first bash script'],
  tf: ['Security groups', 'Modules', 'Remote state, safely', 'Scanning with Checkov'],
  dk: ['Volumes', 'Networks', 'Compose files', 'Scanning images'],
  k8: ['Services', 'Secrets', 'Network policies', 'Audit logs']
};

const NEWS = {
  week: 'Week of Dec 7, 2026',
  updated: '2026-12-08',
  items: [
    { tag: 'Zero-day', sev: 'crit', title: 'Exchange Server zero-day under active attack',
      what: 'Microsoft warned on Dec 6 that CVE-2026-145693 (CVSS 9.3) is being exploited in on-premises Exchange Server. A crafted email can run script in the victim\'s Outlook on the web session. There\'s no patch yet, only a mitigation; Exchange Online is not affected.',
      why: 'Expect alerts tied to OWA sessions. Confirm the mitigation is applied on every on-prem server and hunt for odd emails carrying script.',
      src: 'https://www.securityweek.com/microsoft-warns-of-exploited-exchange-zero-day/', srcName: 'SecurityWeek' },
    { tag: 'KEV', sev: 'high', title: 'CISA adds six exploited flaws to its KEV list',
      what: 'Between Nov 30 and Dec 6, CISA\'s Known Exploited Vulnerabilities catalog gained entries for Azure API Management, two for Ping Identity PingIDM, Acronis Backup, Rejetto HFS and TYPO3. KEV means attackers are already using them.',
      why: 'KEV is the "patch these first" list. Analysts cross-check it against asset inventory and raise priority on any match.',
      src: 'https://dev.to/devaland/actively-exploited-this-week-6-new-cisa-kev-entries-30-november-to-6-december-2026-4788', srcName: 'KEV weekly roundup' },
    { tag: 'AI threats', sev: 'high', title: 'FBI warns of fast, AI-driven intrusions',
      what: 'The FBI warned about agent-style attack tools active since October. In some cases researchers saw under three hours between picking a target and getting privileged cloud access.',
      why: 'Detection speed matters more than ever: treat impossible-travel and new admin-role alerts as urgent rather than end-of-shift work.',
      src: 'https://thehackernews.com/2026/12/weekly-recap-exchange-0-day-iphone.html', srcName: 'The Hacker News recap' },
    { tag: 'Supply chain', sev: 'med', title: 'Fake MCP servers on GitHub drop a stealer',
      what: '36 GitHub repositories posed as helper tools for AI coding assistants. Installing them on Windows delivered an info-stealer and a clipboard hijacker that swaps crypto wallet addresses.',
      why: 'Developer machines are targets. Watch for new tools installed from unknown repos and for stealer behavior like browser credential access.',
      src: 'https://thehackernews.com/2026/12/weekly-recap-exchange-0-day-iphone.html', srcName: 'The Hacker News recap' },
    { tag: 'Linux', sev: 'med', title: '"USB2Shell": a USB stick can get root on Linux',
      what: 'CVE-2026-98232 in the Linux kernel lets a malicious USB device gain root without anyone logging in. It made this week\'s list of urgent fixes, so watch for your distribution\'s kernel update.',
      why: 'Physical access attacks are real. Track kernel patch status and flag unexpected USB device events on servers and kiosks.',
      src: 'https://thehackernews.com/2026/12/weekly-recap-exchange-0-day-iphone.html', srcName: 'The Hacker News recap' },
    { tag: 'Policy', sev: 'low', title: 'U.K. moves to ban ransom payments by public bodies',
      what: 'The U.K. plans to stop public-sector bodies and critical infrastructure providers from paying ransomware gangs, including for data-theft-only extortion.',
      why: 'If paying isn\'t an option, early detection and tested backups matter even more. SOC playbooks shift toward containment and recovery.',
      src: 'https://thehackernews.com/2026/12/weekly-recap-exchange-0-day-iphone.html', srcName: 'The Hacker News recap' }
  ]
};

window.COACH = { TOPICS, LABS, ROADMAP, NEWS };
})();
