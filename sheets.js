/* Cheat sheets: one-page references for SOC work and TryHackMe rooms.
   Row shape: [what you type or look for, what it means, optional SOC tip]. code:true rows can be copied. */
(function () {
const SHEETS = [
{
  id: 'evt', title: 'Windows Event IDs', badge: 'ID', color: '#5cc8ff',
  blurb: 'The numbers you filter on in Security, System and Sysmon logs.',
  sections: [
    { h: 'Logons and accounts (Security log)', rows: [
      ['4624', 'Successful logon', 'Check the Logon Type and source IP. Type 10 from an outside IP is worth a look.'],
      ['4625', 'Failed logon', 'Many from one IP = brute force. Many users from one IP = password spraying.'],
      ['4634 / 4647', 'Logoff / user started logoff'],
      ['4648', 'Logon using explicit credentials', 'Seen with runas and some lateral movement tools.'],
      ['4672', 'Special privileges assigned to new logon', 'An admin-level logon. Expected for admins, odd for normal users.'],
      ['4720', 'User account created', 'New accounts at 3 AM are a classic persistence trick.'],
      ['4722 / 4725', 'Account enabled / disabled'],
      ['4723 / 4724', 'Password change attempt / password reset by someone else'],
      ['4726', 'User account deleted'],
      ['4728 / 4732 / 4756', 'Member added to a global / local / universal security group', 'Someone added to Domain Admins or Administrators? Escalate.'],
      ['4738', 'User account changed'],
      ['4740', 'Account locked out', 'Often follows a burst of 4625s.'],
      ['4768', 'Kerberos TGT requested'],
      ['4769', 'Kerberos service ticket requested', 'Lots of these with RC4 encryption can mean Kerberoasting.'],
      ['4771', 'Kerberos pre-authentication failed', 'The Kerberos version of a failed password.'],
      ['4776', 'NTLM credential validation']
    ] },
    { h: 'Logon types (inside 4624 / 4625)', rows: [
      ['2', 'Interactive: someone at the keyboard'],
      ['3', 'Network: file share, SMB, many remote tools'],
      ['4', 'Batch: scheduled task'],
      ['5', 'Service: a service started'],
      ['7', 'Unlock: screen unlocked'],
      ['8', 'NetworkCleartext: password sent in clear text', 'Rare and risky.'],
      ['10', 'RemoteInteractive: RDP', 'RDP from the internet straight to a workstation is a red flag.'],
      ['11', 'CachedInteractive: laptop logon with cached creds']
    ] },
    { h: 'Processes, services, tasks', rows: [
      ['4688', 'New process created', 'Turn on command-line logging so you see the full command.'],
      ['4697', 'Service installed (Security log)'],
      ['7045', 'New service installed (System log)', 'PsExec and lots of malware show up here.'],
      ['4698', 'Scheduled task created', 'Common persistence. Read the task\'s command.'],
      ['4699 / 4702', 'Scheduled task deleted / updated'],
      ['4104', 'PowerShell script block logged', 'Shows the decoded script, even if it ran as -enc.'],
      ['4103', 'PowerShell module logging']
    ] },
    { h: 'Tampering and access', rows: [
      ['1102', 'Security audit log was cleared', 'Almost never innocent. Escalate.'],
      ['104', 'System log was cleared (System log)'],
      ['4719', 'Audit policy changed'],
      ['4663', 'An object (file, folder) was accessed'],
      ['5140 / 5145', 'Network share accessed / share object checked']
    ] },
    { h: 'Sysmon (Microsoft-Windows-Sysmon/Operational)', rows: [
      ['1', 'Process create, with hashes and parent process', 'Check the parent: Word starting PowerShell is bad.'],
      ['3', 'Network connection'],
      ['7', 'Image (DLL) loaded'],
      ['8', 'CreateRemoteThread', 'Code injection into another process.'],
      ['10', 'Process access', 'Something opening lsass.exe = possible credential dumping.'],
      ['11', 'File created'],
      ['12 / 13', 'Registry key created or deleted / value set', 'Run keys are a favourite persistence spot.'],
      ['22', 'DNS query']
    ] }
  ]
},
{
  id: 'ports', title: 'Common ports', badge: ':80', color: '#4ade9b',
  blurb: 'What usually lives on each port, and which ones should make you look twice.',
  sections: [
    { h: 'Everyday services', rows: [
      ['20 / 21', 'FTP data / control', 'Clear text. Credentials can be sniffed.'],
      ['22', 'SSH', 'Brute-force target number one on Linux.'],
      ['23', 'Telnet', 'Clear text. Should not be open in 2026.'],
      ['25', 'SMTP (mail between servers)'],
      ['53', 'DNS (UDP, and TCP for big answers)', 'Huge or odd TXT queries can hide tunnels.'],
      ['67 / 68', 'DHCP server / client'],
      ['80', 'HTTP'],
      ['110 / 995', 'POP3 / POP3 over TLS'],
      ['123', 'NTP (time)'],
      ['143 / 993', 'IMAP / IMAP over TLS'],
      ['443', 'HTTPS', 'Most C2 traffic hides here too, so look at the destination, not just the port.'],
      ['465 / 587', 'SMTP for sending mail (TLS / submission)'],
      ['514', 'Syslog']
    ] },
    { h: 'Windows and directory', rows: [
      ['88', 'Kerberos'],
      ['135', 'Microsoft RPC'],
      ['137-139', 'NetBIOS'],
      ['389 / 636', 'LDAP / LDAPS'],
      ['445', 'SMB (file shares)', 'Should never face the internet. Big for lateral movement and worms.'],
      ['3389', 'RDP', 'Exposed RDP is a top way into networks.'],
      ['5985 / 5986', 'WinRM HTTP / HTTPS', 'Remote PowerShell. Watch for it between workstations.']
    ] },
    { h: 'Databases and apps', rows: [
      ['1433', 'Microsoft SQL Server'],
      ['1521', 'Oracle DB'],
      ['3306', 'MySQL / MariaDB'],
      ['5432', 'PostgreSQL'],
      ['6379', 'Redis', 'Often left open with no password.'],
      ['9200', 'Elasticsearch', 'Open ones leak data.'],
      ['8080 / 8443', 'Alternate HTTP / HTTPS'],
      ['5900', 'VNC']
    ] },
    { h: 'Look twice', rows: [
      ['4444', 'Metasploit\'s default listener', 'Traffic to 4444 deserves a look.'],
      ['High random port outbound', 'Could be normal, could be a reverse shell', 'Check the process that opened it.'],
      ['Regular beats every N seconds', 'Beaconing to a C2 server', 'Same size, same interval, same IP = suspicious.']
    ] }
  ]
},
{
  id: 'spl', title: 'Splunk SPL', badge: 'SPL', color: '#2dd4bf',
  blurb: 'Search, tally, sort, trim. The shape of most SOC searches.',
  sections: [
    { h: 'Finding events', rows: [
      ['index=main "Failed password"', 'Search one index for a phrase', null, 1],
      ['index=main sourcetype=linux_secure host=web01', 'Narrow by data type and machine', 'Fields are field=value with no spaces.', 1],
      ['index=* src_ip=203.0.113.50', 'Pivot: find an IP everywhere', 'index=* is slow. Fine in labs, use carefully at work.', 1],
      ['earliest=-24h latest=now', 'Time window', 'Also -15m, -7d, @d (start of today).', 1],
      ['user=admin OR user=root', 'Either value. AND is implied between terms.', null, 1],
      ['NOT status=200', 'Exclude matches', null, 1],
      ['"*powershell*"', 'Wildcard match', null, 1]
    ] },
    { h: 'Shaping results', rows: [
      ['| stats count by src_ip', 'One row per IP with a count', null, 1],
      ['| stats dc(user) by src_ip', 'Distinct count: how many different users per IP', 'High dc(user) from one IP = password spraying.', 1],
      ['| sort -count', 'Biggest first (the minus means descending)', null, 1],
      ['| head 10', 'Keep the first 10 rows', null, 1],
      ['| top limit=5 src_ip', 'Most common values, with percentages', null, 1],
      ['| rare user', 'Least common values: good for odd one out', null, 1],
      ['| table _time host user src_ip', 'Pick columns to show', null, 1],
      ['| where count > 10', 'Filter on a calculated field', null, 1],
      ['| dedup user', 'One event per user', null, 1],
      ['| timechart span=1h count', 'Count over time: spot spikes', null, 1],
      ['| eval mb=bytes/1024/1024', 'Make a new field', null, 1],
      ['| rex "user (?<user>\\w+)"', 'Pull a field out of raw text', null, 1]
    ] },
    { h: 'Ready-made hunts', rows: [
      ['index=main "Failed password" | stats count by src_ip | where count > 10 | sort -count', 'Brute-force sources', null, 1],
      ['index=wineventlog EventCode=4625 | stats dc(TargetUserName) as users by IpAddress | where users > 5', 'Password spraying', null, 1],
      ['index=wineventlog EventCode=4688 ParentProcessName="*winword.exe"', 'Office starting other programs', null, 1],
      ['index=wineventlog EventCode=1102', 'Who cleared the logs?', null, 1]
    ] }
  ]
},
{
  id: 'kql', title: 'KQL (Sentinel, Defender)', badge: 'KQL', color: '#b69cff',
  blurb: 'Table first, then pipe it through filters. Case-sensitive names.',
  sections: [
    { h: 'Basics', rows: [
      ['SecurityEvent | where EventID == 4625', 'Start from a table, keep matching rows', 'Use == for equals. Table and column names are case-sensitive.', 1],
      ['| where TimeGenerated > ago(1h)', 'Last hour. Also ago(24h), ago(7d).', null, 1],
      ['| where Account has "admin"', 'Whole-word match, fast', null, 1],
      ['| where CommandLine contains "-enc"', 'Substring match, slower', null, 1],
      ['| where Computer in ("WS01", "WS02")', 'Match a list', null, 1],
      ['| where Account !has "svc_"', 'Does not contain the word', null, 1],
      ['=~', 'Case-insensitive equals', null, 1]
    ] },
    { h: 'Shaping', rows: [
      ['| summarize count() by Account', 'One row per account with a count', null, 1],
      ['| summarize dcount(Account) by IpAddress', 'Distinct count', null, 1],
      ['| summarize count() by bin(TimeGenerated, 1h)', 'Count per hour', null, 1],
      ['| project TimeGenerated, Account, IpAddress', 'Pick columns', null, 1],
      ['| extend Hour = datetime_part("hour", TimeGenerated)', 'Add a calculated column', null, 1],
      ['| sort by count_ desc', 'Biggest first (count_ is what summarize names it)', null, 1],
      ['| take 10', 'Any 10 rows (quick peek)', null, 1],
      ['| top 5 by count_', 'Top 5 rows by a column', null, 1]
    ] },
    { h: 'Common tables', rows: [
      ['SecurityEvent', 'Windows Security log events'],
      ['SigninLogs', 'Entra ID (Azure AD) sign-ins'],
      ['DeviceProcessEvents', 'Defender for Endpoint: processes'],
      ['DeviceNetworkEvents', 'Defender for Endpoint: network connections'],
      ['EmailEvents', 'Defender for Office 365: mail'],
      ['Syslog', 'Linux syslog']
    ] },
    { h: 'SPL to KQL', rows: [
      ['search / filter → where', 'Filtering rows'],
      ['stats count by → summarize count() by', 'Tallying'],
      ['table → project', 'Choosing columns'],
      ['sort -x → sort by x desc', 'Ordering'],
      ['head → take / top', 'Trimming'],
      ['eval → extend', 'New fields']
    ] }
  ]
},
{
  id: 'linux', title: 'Linux for SOC', badge: '$_', color: '#f5c451',
  blurb: 'The commands you reach for when a Linux box is involved. Practice them in WSL.',
  sections: [
    { h: 'Reading logs', rows: [
      ['tail -n 50 /var/log/auth.log', 'Last 50 lines', 'Ubuntu/Debian auth log. On RHEL it is /var/log/secure.', 1],
      ['tail -f /var/log/syslog', 'Follow a log live (Ctrl+C to stop)', null, 1],
      ['grep "Failed password" /var/log/auth.log', 'Lines with a phrase', null, 1],
      ['grep -i -c "invalid user" /var/log/auth.log', 'Case-insensitive count', null, 1],
      ['zcat /var/log/auth.log.2.gz | grep sshd', 'Search an old compressed log', null, 1],
      ['journalctl -u ssh --since today', 'systemd journal for one service', null, 1],
      ['last -n 10', 'Recent logins', null, 1],
      ['lastb', 'Failed logins (needs sudo)', null, 1]
    ] },
    { h: 'Slicing text', rows: [
      ['awk \'{print $1}\' access.log', 'First column (often the client IP)', null, 1],
      ['cut -d: -f1 /etc/passwd', 'First field split on colons: usernames', null, 1],
      ['sort | uniq -c | sort -rn | head', 'Count and rank anything', 'The SOC one-liner. Pipe a column into it.', 1],
      ['wc -l', 'Count lines', null, 1]
    ] },
    { h: 'What is running and listening', rows: [
      ['ps aux', 'Every process with its user', null, 1],
      ['ps -ef --forest', 'Process tree: who started what', null, 1],
      ['ss -tlnp', 'Listening TCP ports and the program behind each', null, 1],
      ['ss -tnp', 'Open TCP connections', null, 1],
      ['systemctl status ssh', 'Is a service running?', null, 1],
      ['systemctl list-timers', 'Scheduled systemd timers', null, 1],
      ['crontab -l', 'This user\'s scheduled jobs', 'Also look in /etc/cron.d/ and /etc/crontab.', 1]
    ] },
    { h: 'Files and users', rows: [
      ['find / -mtime -1 -type f 2>/dev/null', 'Files changed in the last day', null, 1],
      ['find /tmp -perm -u+x -type f', 'Executable files in /tmp', 'Attackers love dropping tools in /tmp.', 1],
      ['ls -la', 'All files, with owners and permissions', null, 1],
      ['sha256sum file', 'Hash a file to look it up (VirusTotal and similar)', null, 1],
      ['cat ~/.bash_history', 'Commands a user typed', null, 1],
      ['id; whoami', 'Who am I, which groups', null, 1],
      ['cat /etc/passwd | grep -v nologin', 'Accounts that can log in', null, 1]
    ] }
  ]
},
{
  id: 'mitre', title: 'Triage and MITRE', badge: 'T#', color: '#f472b6',
  blurb: 'How to work an alert, plus the ATT&CK tactics and techniques you will see most.',
  sections: [
    { h: 'Working an alert', rows: [
      ['1. Read it', 'What fired, on which host and user, and when?'],
      ['2. Gather context', 'Is this host or user normal for this? Has it happened before?'],
      ['3. Investigate', 'Pivot on IP, user, host, hash. Build the timeline.'],
      ['4. Decide', 'True positive (real and bad), false positive (rule misfired), or benign true positive (real but allowed).'],
      ['5. Act', 'Escalate a true positive. Close a false positive with a short reason.'],
      ['6. Write it up', 'What happened, evidence, impact, actions, recommendations.']
    ] },
    { h: 'Case report checklist', rows: [
      ['Who', 'Affected user(s) and host(s)'],
      ['What', 'What happened, in one or two plain sentences'],
      ['When', 'First and last malicious event, with time zone'],
      ['Where', 'Source and destination IPs and domains'],
      ['How', 'The steps, mapped to ATT&CK if you can'],
      ['Evidence', 'Log lines, hashes, IoCs (indicators of compromise)'],
      ['Verdict and next steps', 'TP or FP, escalation, containment advice']
    ] },
    { h: 'ATT&CK tactics (the why)', rows: [
      ['TA0043', 'Reconnaissance'], ['TA0042', 'Resource Development'], ['TA0001', 'Initial Access'],
      ['TA0002', 'Execution'], ['TA0003', 'Persistence'], ['TA0004', 'Privilege Escalation'],
      ['TA0005', 'Defense Evasion'], ['TA0006', 'Credential Access'], ['TA0007', 'Discovery'],
      ['TA0008', 'Lateral Movement'], ['TA0009', 'Collection'], ['TA0011', 'Command and Control'],
      ['TA0010', 'Exfiltration'], ['TA0040', 'Impact']
    ] },
    { h: 'Techniques you will meet (the how)', rows: [
      ['T1566.001', 'Phishing: spearphishing attachment'],
      ['T1204.002', 'User execution: malicious file'],
      ['T1059.001', 'Command and scripting: PowerShell'],
      ['T1027', 'Obfuscated files or information (like -enc)'],
      ['T1105', 'Ingress tool transfer (downloading tools)'],
      ['T1053.005', 'Scheduled task'],
      ['T1547.001', 'Registry Run keys / Startup folder'],
      ['T1110', 'Brute force'],
      ['T1078', 'Valid accounts'],
      ['T1003.001', 'OS credential dumping: LSASS memory'],
      ['T1021.001', 'Remote services: RDP'],
      ['T1136', 'Create account'],
      ['T1071.001', 'Application layer protocol: web (C2 over HTTP/S)'],
      ['T1560.001', 'Archive collected data: archive via utility (7-Zip, rar)'],
      ['T1567.002', 'Exfiltration to cloud storage'],
      ['T1070.001', 'Indicator removal: clear Windows event logs'],
      ['T1486', 'Data encrypted for impact (ransomware)']
    ] }
  ]
}
];
window.COACH.SHEETS = SHEETS;
})();
