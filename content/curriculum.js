'use strict';
/* ── Data ────────────────────────────────────────────── */
const LEVELS = [
  { id: 0, label: 'Terminal Survival',                color: '#8b949e', bg: '#21262d' },
  { id: 1, label: 'Command Fluency',                  color: '#3fb950', bg: '#1b2a1e' },
  { id: 2, label: 'Shell Syntax',                     color: '#58a6ff', bg: '#1a2332' },
  { id: 3, label: 'Automation Scripting',             color: '#d2991d', bg: '#2a1f0e' },
  { id: 4, label: 'Advanced Zsh Engineering',         color: '#bc8cff', bg: '#1e1a2e' },
  { id: 5, label: 'Pentest Automation',               color: '#ff7b72', bg: '#2d1515' },
  { id: 6, label: 'Professional Toolkit',             color: '#f0883e', bg: '#2a1a0e' },
];

const BRANCHES = {
  foundation:  { label: 'Zsh Command Foundation',      icon: '⚡', color: '#3fb950' },
  engineering: { label: 'Zsh Scripting Engineering',   icon: '⚙️',  color: '#58a6ff' },
  pentest:     { label: 'Pentest Automation with Zsh', icon: '🛡️',  color: '#ff7b72' },
};

const TOPICS = [
  /* ── Level 0 ────────────────────────────────────── */
  {
    id: 'terminal-basics', level: 0, branch: 'foundation',
    title: 'Terminal Survival Basics',
    description: 'Navigation, file ops, and the absolute shell floor.',
    tags: ['navigation', 'files', 'basics'],
    intro: 'Before writing a single script you must feel at home in the terminal. This module covers the irreducible minimum — the commands you reach for every single session.',
    sections: [
      {
        heading: 'Navigation Commands',
        table: {
          headers: ['Command', 'What it does', 'Example'],
          rows: [
            ['pwd',  'Print working directory',       'pwd → /home/user'],
            ['cd',   'Change directory',              'cd /etc  |  cd ~  |  cd -'],
            ['ls',   'List directory contents',       'ls -lah /var/log'],
            ['tree', 'Directory tree (if installed)', 'tree -L 2 .'],
          ]
        }
      },
      {
        heading: 'File Operations',
        table: {
          headers: ['Command', 'What it does', 'Example'],
          rows: [
            ['cp',    'Copy file/dir',          'cp -r src/ dst/'],
            ['mv',    'Move/rename',            'mv old.txt new.txt'],
            ['rm',    'Remove',                 'rm -rf /tmp/test'],
            ['mkdir', 'Make directory',         'mkdir -p a/b/c'],
            ['touch', 'Create empty file',      'touch notes.txt'],
            ['chmod', 'Change permissions',     'chmod 755 script.zsh'],
            ['chown', 'Change ownership',       'chown user:group file'],
          ]
        }
      },
      {
        heading: 'Reading Files',
        table: {
          headers: ['Command', 'Use case'],
          rows: [
            ['cat file',     'Dump entire file to stdout'],
            ['less file',    'Paginate large files (q to quit)'],
            ['head -n 20 f', 'First 20 lines'],
            ['tail -n 20 f', 'Last 20 lines'],
            ['tail -f f',    'Follow live log output'],
            ['wc -l file',   'Count lines'],
          ]
        }
      },
      {
        heading: 'Getting Help',
        table: {
          headers: ['Command', 'What you get'],
          rows: [
            ['man ls',       'Full manual page'],
            ['ls --help',    'Quick flag reference'],
            ['type ls',      'Builtin, alias, or binary?'],
            ['whence -v ls', 'Zsh-native: full origin report'],
          ]
        },
        tip: "In Zsh, `whence -v` is more informative than both `which` and `type`. Use it when debugging why a command behaves unexpectedly."
      },
    ]
  },
  /* ── Level 1 ────────────────────────────────────── */
  {
    id: 'pipes-redirects', level: 1, branch: 'foundation',
    title: 'Pipes, Redirects & I/O',
    description: 'stdin, stdout, stderr, pipes, tee, and process substitution.',
    tags: ['pipes', 'io', 'redirect'],
    intro: 'Unix philosophy: small tools that compose. Pipes and redirects are the glue. Mastering I/O turns commands into pipelines — and pipelines into power.',
    sections: [
      {
        heading: 'Standard Streams',
        table: {
          headers: ['FD', 'Name', 'Default'],
          rows: [
            ['0', 'stdin',  'Keyboard'],
            ['1', 'stdout', 'Terminal'],
            ['2', 'stderr', 'Terminal'],
          ]
        }
      },
      {
        heading: 'Redirection Operators',
        table: {
          headers: ['Operator', 'Effect', 'Example'],
          rows: [
            ['> file',    'Overwrite stdout to file',           'ls > out.txt'],
            ['>> file',   'Append stdout to file',              'echo hi >> log.txt'],
            ['2> file',   'Redirect stderr to file',            'cmd 2> err.txt'],
            ['2>&1',      'Redirect stderr → same as stdout',   'cmd > all.txt 2>&1'],
            ['&> file',   'Redirect both stdout+stderr',        'cmd &> all.txt'],
            ['< file',    'Feed file to stdin',                 'sort < data.txt'],
            ['<<< "str"', 'Herestring (string as stdin)',       'wc -w <<< "hello world"'],
          ]
        }
      },
      {
        heading: 'Pipes & Process Substitution',
        code: {
          lang: 'zsh', text:
`# Classic pipeline
cat /etc/passwd | cut -d: -f1 | sort | uniq

# Pipe stderr too (Zsh/Bash)
gcc main.c |& grep error

# Process substitution — treat cmd output as a file
diff <(ls dir1) <(ls dir2)

# Tee to multiple consumers simultaneously
cat big.log > >(grep ERROR > errors.log) \\
            > >(grep WARN  > warns.log)`
        },
        tip: "Process substitution eliminates temp files entirely. No cleanup needed, no race conditions."
      },
    ]
  },
  {
    id: 'text-tools', level: 1, branch: 'foundation',
    title: 'Text Processing Tools',
    description: 'grep, sed, awk, cut, sort, uniq — the operator toolkit.',
    tags: ['grep', 'sed', 'awk', 'text', 'parsing'],
    intro: 'A shell operator without grep, sed, and awk is like a surgeon without scalpels. These tools transform raw text output into structured, actionable data.',
    sections: [
      {
        heading: 'grep — Pattern Matching',
        table: {
          headers: ['Flag', 'Effect', 'Example'],
          rows: [
            ['-i',  'Case-insensitive',           'grep -i error log.txt'],
            ['-r',  'Recursive directory search', 'grep -r "TODO" src/'],
            ['-n',  'Show line numbers',          'grep -n "fail" app.log'],
            ['-v',  'Invert match',               'grep -v "^#" config'],
            ['-E',  'Extended regex (ERE)',        'grep -E "err|warn" log'],
            ['-o',  'Print only matching part',   'grep -oE "[0-9.]+" log'],
            ['-c',  'Count matching lines',       'grep -c "404" access.log'],
            ['-l',  'List matching filenames',    'grep -rl "passwd" /etc'],
          ]
        }
      },
      {
        heading: 'sed & awk',
        code: {
          lang: 'zsh', text:
`# sed – substitute all matches
sed 's/foo/bar/g' file

# sed – delete comment lines
sed '/^#/d' config.txt

# awk – print 2nd field
awk '{print $2}' file

# awk – custom delimiter (CSV)
awk -F: '{print $1}' /etc/passwd

# awk – sum a column
awk '{sum += $4} END {print sum}' data.txt`
        }
      },
      {
        heading: 'cut, sort, uniq',
        table: {
          headers: ['Command', 'Usage', 'Notes'],
          rows: [
            ['cut -d: -f1',  'Extract field by delimiter', 'cut -d, -f1,3 file.csv'],
            ['sort',         'Lexicographic sort',          'sort -n numeric, -r reverse'],
            ['uniq -c',      'Count consecutive dupes',     'Always pipe sort first'],
            ['tr -d "\\r"',  'Delete chars',                'Windows→Unix line endings'],
          ]
        },
        tip: "Holy trinity: grep PATTERN log | sort | uniq -c | sort -rn — frequency-ranked list of matches in one pipeline."
      },
    ]
  },
  /* ── Level 2 ────────────────────────────────────── */
  {
    id: 'variables', level: 2, branch: 'foundation',
    title: 'Variables & Parameter Expansion',
    description: 'Scalar, arrays, assoc arrays, typeset flags, expansion modifiers.',
    tags: ['variables', 'parameters', 'expansion', 'arrays'],
    intro: "Zsh has one of the richest parameter expansion systems in any shell. Variables aren't just storage — they're the primary data manipulation layer.",
    sections: [
      {
        heading: 'Variable Types & typeset',
        table: {
          headers: ['Declaration', 'Type', 'Example'],
          rows: [
            ['name=value',    'Scalar (string)',   'greeting="hello world"'],
            ['typeset -i n',  'Integer',           'typeset -i count=0; count+=1'],
            ['typeset -r V',  'Readonly',          'typeset -r MAX=100'],
            ['typeset -x V',  'Exported (env)',    'typeset -x API_KEY=secret'],
            ['typeset -l V',  'Auto-lowercase',    'typeset -l s; s="HELLO" → hello'],
            ['typeset -a arr','Indexed array',     'typeset -a hosts=(a b c)'],
            ['typeset -A map','Associative array', 'typeset -A ports=([http]=80)'],
          ]
        }
      },
      {
        heading: 'Indexed Arrays (1-indexed in Zsh!)',
        code: {
          lang: 'zsh', text:
`hosts=(kali parrot arch)

echo $hosts[1]      # kali  ← Zsh is 1-indexed!
echo $hosts[-1]     # arch  ← last element
echo $hosts[1,2]    # kali parrot  ← slice
echo \${#hosts}      # 3  ← length

hosts+=(ubuntu)     # append

for h in $hosts; do echo $h; done`
        }
      },
      {
        heading: 'Expansion Flags (The Power Layer)',
        table: {
          headers: ['Flag', 'Effect', 'Example'],
          rows: [
            ['${#var}',         'Length',                  '${#mystr}'],
            ['${var:-default}', 'Default if unset',        '${NAME:-anon}'],
            ['${var:?msg}',     'Error if unset',          '${TARGET:?"required"}'],
            ['${var##*/}',      'Remove longest prefix',   'basename from path'],
            ['${var%.gz}',      'Remove suffix',           'strip extension'],
            ['${var//old/new}', 'Replace all matches',     '${str// /_}'],
            ['${(U)var}',       'Uppercase (Zsh)',         '${(U)hostname}'],
            ['${(s:,:)var}',    'Split on delimiter',      '${(s:,:)csv_line}'],
            ['${(j:,:)arr}',    'Join array',              '${(j:,:)hosts}'],
            ['${(u)arr}',       'Unique elements',         '${(u)ips}'],
            ['${(o)arr}',       'Sort array',              '${(o)targets}'],
          ]
        },
        tip: "The (flags) syntax is unique to Zsh. Learn these and you'll rarely need awk for string manipulation."
      },
    ]
  },
  {
    id: 'conditionals', level: 2, branch: 'foundation',
    title: 'Conditionals & Tests',
    description: 'if/elif/else, case, [[, arithmetic tests, file tests.',
    tags: ['if', 'case', 'test', 'conditional'],
    intro: "Zsh's test operators go well beyond POSIX. The [[ compound test prevents word-splitting bugs, supports && and || natively, and supports regex with =~.",
    sections: [
      {
        heading: 'File & String Tests',
        table: {
          headers: ['Operator', 'True when'],
          rows: [
            ['-e file',   'File exists (any type)'],
            ['-f file',   'Regular file'],
            ['-d file',   'Directory'],
            ['-x file',   'Executable'],
            ['-s file',   'Size > 0 (non-empty)'],
            ['-z "$var"', 'Variable is empty'],
            ['-n "$var"', 'Variable is non-empty'],
            ['f1 -nt f2', 'f1 is newer than f2'],
          ]
        }
      },
      {
        heading: '[[ vs (( — When to Use Each',
        code: {
          lang: 'zsh', text:
`# [[ for strings, files, and regex
[[ $x == "yes" ]] && echo ok
[[ $ip =~ ^[0-9]+\\.[0-9]+\\.[0-9]+\\.[0-9]+$ ]] && echo valid
[[ -f /etc/passwd ]] && echo "exists"

# (( for arithmetic — no $ needed inside
x=5
(( x > 3 )) && echo "greater"
(( x % 2 == 0 )) && echo "even"
(( count++ ))`
        }
      },
      {
        heading: 'case Statement',
        code: {
          lang: 'zsh', text:
`case "$action" in
  start)       systemctl start sshd  ;;
  stop)        systemctl stop sshd   ;;
  status|stat) systemctl status sshd ;;
  *)           echo "Unknown: $action"; exit 1 ;;
esac

# Zsh fallthrough with ;&
case "$flag" in
  -v|--verbose) VERBOSE=1 ;&   # fallthrough!
  -d|--debug)   DEBUG=1   ;;
esac`
        }
      },
    ]
  },
  {
    id: 'loops', level: 2, branch: 'foundation',
    title: 'Loops & Iteration',
    description: 'for, while, until, repeat (Zsh-only), C-style, loop control.',
    tags: ['loops', 'for', 'while', 'iteration'],
    intro: "Loops are the engine of automation. Zsh adds `repeat` and uniquely safe iteration patterns on top of the POSIX set.",
    sections: [
      {
        heading: 'for Loop Variants',
        code: {
          lang: 'zsh', text:
`# Over array
for host in kali parrot arch; do
  echo "Scanning $host"
done

# Over glob
for f in /var/log/*.log; do wc -l "$f"; done

# C-style
for (( i=0; i<10; i++ )); do echo $i; done

# Over file lines safely (Zsh split on newlines)
for line in \${(f)"$(cat hosts.txt)"}; do
  nmap -sV "$line"
done`
        }
      },
      {
        heading: 'while / until / repeat',
        code: {
          lang: 'zsh', text:
`# while
while [[ -f /tmp/lockfile ]]; do sleep 1; done

# until (runs UNTIL condition becomes true)
until ping -c1 $target &>/dev/null; do
  echo "Waiting..."; sleep 5
done

# repeat — Zsh-only, run exactly N times
repeat 3 echo "ping"

# Read file line by line safely
while IFS= read -r line; do
  echo "$line"
done < targets.txt`
        },
        tip: "Never use `for line in $(cat file)` — it breaks on spaces and newlines. Always use `while IFS= read -r line; do ... done < file`."
      },
    ]
  },
  /* ── Level 3 ────────────────────────────────────── */
  {
    id: 'functions', level: 3, branch: 'engineering',
    title: 'Functions & Scope',
    description: 'Definition, local vars, return values, autoload.',
    tags: ['functions', 'scope', 'autoload', 'local'],
    intro: "Functions are the primary modularization unit in Zsh scripts. Understanding scope, return values, and autoloading is essential for maintainable tooling.",
    sections: [
      {
        heading: 'Definition & Arguments',
        code: {
          lang: 'zsh', text:
`greet() { echo "Hello, $1"; }
greet "world"   # → Hello, world

resolve_host() {
  local host="$1"
  local ip
  ip=$(dig +short "$host" | head -1)
  [[ -z $ip ]] && return 1  # failure
  echo "$ip"                # "return" via stdout
}

# Capture returned string value
ip=$(resolve_host example.com) && echo "Resolved: $ip"`
        }
      },
      {
        heading: 'Scope & Local Variables',
        code: {
          lang: 'zsh', text:
`x=global

demo() {
  local x=local
  local -a items=(a b c)   # local array
  echo "Inside: $x"        # → local
}

demo
echo "Outside: $x"         # → global  (unchanged!)`
        },
        tip: "Always use `local` for function-internal variables. Without it, functions silently mutate global state — the source of many subtle script bugs."
      },
      {
        heading: 'Autoload',
        code: {
          lang: 'zsh', text:
`# .zshrc — add custom functions directory
fpath=(~/.zsh/functions $fpath)
autoload -Uz my_function

# ~/.zsh/functions/my_function
# (file contains ONLY the function body)
local target="$1"
echo "Processing $target"`
        }
      },
    ]
  },
  {
    id: 'glob-patterns', level: 3, branch: 'engineering',
    title: 'Globbing & Glob Qualifiers',
    description: "Extended globs, recursive **, glob qualifiers — Zsh's superpower.",
    tags: ['glob', 'wildcard', 'patterns'],
    intro: "Zsh globbing is so powerful that many operators requiring `find` in other shells can be done with a single glob. Glob qualifiers are a unique Zsh capability.",
    sections: [
      {
        heading: 'Glob Patterns',
        table: {
          headers: ['Pattern', 'Matches', 'Example'],
          rows: [
            ['*',         'Any string (not /)',   '*.log'],
            ['?',         'Any single char',      'file?.txt'],
            ['[abc]',     'One of a, b, c',       '[0-9]*.sh'],
            ['**',        'Recursive any depth',  '**/  *.conf'],
            ['!(pattern)','NOT matching (extglob)','!(*.txt)'],
          ]
        }
      },
      {
        heading: 'Glob Qualifiers',
        table: {
          headers: ['Qualifier', 'Filter'],
          rows: [
            ['*(.)',    'Regular files only'],
            ['*(/)',    'Directories only'],
            ['*(@)',    'Symbolic links only'],
            ['*(x)',    'Executable files'],
            ['*(Lm+1)', 'Files larger than 1 MB'],
            ['*(mh-1)', 'Modified in last hour'],
            ['*(Om)',   'Sort by mtime (newest first)'],
            ['*(^/)',   'Not directories'],
          ]
        },
        code: {
          lang: 'zsh', text:
`# 5 largest files (OL=reverse size sort, [1,5]=top 5)
ls -lh *(.OL[1,5])

# Log files modified in last 24 hours
ls /var/log/**/*.log(mh-24)

# All empty files
ls *(.L0)

# Executables only
print -l /usr/bin/*(x.)`
        },
        tip: "Glob qualifiers replace most `find` calls. `*(.x)` is faster and more readable than `find . -type f -executable`."
      },
    ]
  },
  {
    id: 'setopt', level: 3, branch: 'engineering',
    title: 'Shell Options (setopt)',
    description: "Key Zsh options that change shell behavior — know what's on by default.",
    tags: ['setopt', 'options', 'configuration'],
    intro: "Zsh has over 200 shell options. Knowing the impactful ones changes how you write scripts and interact with the shell.",
    sections: [
      {
        heading: 'Navigation & Safety Options',
        table: {
          headers: ['Option', 'Effect'],
          rows: [
            ['AUTO_CD',        'Type a dir name to cd into it'],
            ['AUTO_PUSHD',     'Every cd pushes to directory stack'],
            ['NO_CLOBBER',     'Prevent > from overwriting files'],
            ['RM_STAR_WAIT',   'Pause 10s before rm * runs'],
            ['CORRECT',        'Suggest corrections for mistyped commands'],
          ]
        }
      },
      {
        heading: 'Scripting Options',
        table: {
          headers: ['Option', 'Effect'],
          rows: [
            ['ERR_EXIT',      'set -e: exit on first error'],
            ['PIPE_FAIL',     'Pipe fails if ANY segment fails'],
            ['NO_UNSET',      'Error on unset variable use'],
            ['EXTENDED_GLOB', 'Enable !, ^, # glob patterns'],
            ['NULL_GLOB',     'No error if glob matches nothing'],
            ['LOCAL_OPTIONS', 'Options in functions are scoped'],
            ['LOCAL_TRAPS',   'Traps in functions are scoped'],
          ]
        },
        code: {
          lang: 'zsh', text:
`#!/usr/bin/env zsh
# Recommended script header
setopt ERR_EXIT PIPE_FAIL NO_UNSET
emulate -LR zsh   # reset all options to Zsh defaults first`
        },
        tip: "Always set ERR_EXIT and PIPE_FAIL in production scripts. Ignoring pipeline errors is responsible for a huge class of silent script bugs."
      },
    ]
  },
  /* ── Level 4 ────────────────────────────────────── */
  {
    id: 'zle', level: 4, branch: 'engineering',
    title: 'Zsh Line Editor (ZLE)',
    description: 'Key bindings, custom widgets, vi-mode, prompt editing internals.',
    tags: ['zle', 'keybindings', 'vi-mode'],
    intro: "ZLE is Zsh's built-in line editor — it handles everything you type at the prompt. Understanding ZLE lets you create powerful custom keybindings and editing widgets.",
    sections: [
      {
        heading: 'Bindkey & Modes',
        code: {
          lang: 'zsh', text:
`bindkey -e           # Emacs mode (default)
bindkey -v           # Vi mode
bindkey              # List all bindings

# Ctrl+X Ctrl+E → edit command in $EDITOR
autoload -Uz edit-command-line
zle -N edit-command-line
bindkey '^X^E' edit-command-line

# Ctrl+R → history search
bindkey '^R' history-incremental-search-backward`
        }
      },
      {
        heading: 'Custom Widgets',
        code: {
          lang: 'zsh', text:
`# Prepend sudo with Alt+S
_insert_sudo() {
  BUFFER="sudo $BUFFER"
  CURSOR=$(( CURSOR + 5 ))
}
zle -N _insert_sudo
bindkey '^[s' _insert_sudo`
        }
      },
      {
        heading: 'ZLE Special Variables',
        table: {
          headers: ['Variable', 'Contains'],
          rows: [
            ['$BUFFER',     'Full current command line text'],
            ['$CURSOR',     'Cursor position (integer)'],
            ['$LBUFFER',    'Text left of cursor'],
            ['$RBUFFER',    'Text right of cursor'],
            ['$WIDGET',     'Name of currently executing widget'],
          ]
        },
        tip: "ZLE widgets can read and modify $BUFFER and $CURSOR. This makes them extremely powerful for command-line automation without any subprocess overhead."
      },
    ]
  },
  {
    id: 'completion-system', level: 4, branch: 'engineering',
    title: 'Completion System (compsys)',
    description: 'compinit, zstyle configuration, writing custom completions.',
    tags: ['completion', 'compsys', 'compinit', 'tab'],
    intro: "Zsh's completion system (compsys) is the most advanced tab-completion framework in any shell. It is fully programmable and context-aware.",
    sections: [
      {
        heading: 'Setup & zstyle',
        code: {
          lang: 'zsh', text:
`# .zshrc
autoload -Uz compinit
compinit -d ~/.zcompdump

# Case-insensitive matching
zstyle ':completion:*' matcher-list 'm:{a-z}={A-Z}'

# Arrow-key browsable menu
zstyle ':completion:*' menu select

# Color files using LS_COLORS
zstyle ':completion:*:default' list-colors \${(s.:.)LS_COLORS}

# Enable caching
zstyle ':completion::complete:*' use-cache on`
        }
      },
      {
        heading: 'Writing a Custom Completion',
        code: {
          lang: 'zsh', text:
`#compdef mytool
# Save as _mytool in a $fpath directory

_mytool() {
  local -a cmds=(
    'scan:Run a network scan'
    'report:Generate a report'
    'config:Manage configuration'
  )
  case $words[2] in
    scan) _arguments '-t[target]:target:_hosts' ;;
    *)    _describe 'subcommand' cmds ;;
  esac
}
_mytool "$@"`
        }
      },
    ]
  },
  {
    id: 'traps', level: 4, branch: 'engineering',
    title: 'Traps & Signal Handling',
    description: 'trap, EXIT, ERR, INT, TERM — clean shutdown and error hooks.',
    tags: ['trap', 'signals', 'exit', 'error'],
    intro: "Professional scripts handle interruptions gracefully. Traps let you register cleanup code for signals and the special EXIT/ERR pseudo-signals.",
    sections: [
      {
        heading: 'Common Trap Patterns',
        code: {
          lang: 'zsh', text:
`# Cleanup on any exit (success or failure)
trap 'rm -f /tmp/scan_$$.tmp' EXIT

# Handle Ctrl+C (SIGINT)
trap 'echo "Interrupted"; exit 130' INT

# Error handler — fires on non-zero exit
trap 'echo "Error on line $LINENO"' ERR`
        }
      },
      {
        heading: 'Professional Cleanup Pattern',
        code: {
          lang: 'zsh', text:
`#!/usr/bin/env zsh
setopt ERR_EXIT

TMPDIR=$(mktemp -d)
LOCKFILE=/var/run/myscript.lock

cleanup() {
  rm -rf "$TMPDIR"
  rm -f  "$LOCKFILE"
  echo "Cleaned up"
}

# Register BEFORE any resource-creating code
trap cleanup EXIT INT TERM

touch "$LOCKFILE"
# ... rest of script runs here safely ...`
        },
        tip: "Register your cleanup trap at the TOP of the script, before any code that creates resources. EXIT fires even when ERR_EXIT kills the script."
      },
    ]
  },
  {
    id: 'advanced-expansion', level: 4, branch: 'engineering',
    title: 'Advanced Parameter Expansion',
    description: 'Nested expansions, (f) flag, zparseopts, array operations.',
    tags: ['parameter', 'expansion', 'zparseopts'],
    intro: "This module goes deep on Zsh-specific parameter expansion capabilities with no equivalent in other shells.",
    sections: [
      {
        heading: '(f) Flag — Safe Line Splitting',
        code: {
          lang: 'zsh', text:
`# Split command output into array, one element per line
typeset -a lines
lines=( \${(f)"$(cat /etc/hosts)"} )

for line in $lines; do
  [[ $line =~ ^[0-9] ]] && echo $line
done

# Without (f) you get word-split output — usually wrong`
        }
      },
      {
        heading: 'Nested Expansions',
        code: {
          lang: 'zsh', text:
`typeset -a ips=(10.0.0.1 192.168.1.1 10.0.0.1 10.0.0.2)

echo \${(uo)ips}          # unique + sorted
echo \${(j:,:)\${(u)ips}}  # join unique with commas
echo \${(U)ips}           # uppercase all`
        }
      },
      {
        heading: 'zparseopts — Professional Arg Parsing',
        code: {
          lang: 'zsh', text:
`scan_tool() {
  local -a _t _v _h
  zparseopts -D -E \\
    t:=_t -target:=_t \\
    v=_v  -verbose=_v \\
    h=_h  -help=_h || return 1

  (( \${+_h[1]} )) && { echo "Usage: scan_tool -t <target>"; return }

  local target=\${_t[-1]:-""}
  local verbose=$(( \${+_v[1]} ))

  echo "Target: $target | Verbose: $verbose"
}
scan_tool -t 10.10.10.1 -v`
        },
        tip: "zparseopts is the professional way to parse flags in Zsh. It handles -s, --long, required args, and leaves remaining positional args in \$@."
      },
    ]
  },
  /* ── Level 5 ────────────────────────────────────── */
  {
    id: 'recon-wrappers', level: 5, branch: 'pentest',
    title: 'Recon Wrappers',
    description: 'Wrap nmap, dig, whois, curl into structured Zsh recon scripts.',
    tags: ['recon', 'nmap', 'osint', 'wrapper'],
    intro: "Raw tool output is noise. Recon wrappers normalize tool output into structured, diffable data that feeds downstream pipeline stages.",
    sections: [
      {
        heading: 'Host Discovery Wrapper',
        code: {
          lang: 'zsh', text:
`#!/usr/bin/env zsh
setopt ERR_EXIT PIPE_FAIL

SWEEP_OUT="\${RECON_DIR:-/tmp}/hosts_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$SWEEP_OUT"

sweep_range() {
  local range="$1"
  echo "[*] Sweeping $range"

  nmap -sn -PE "$range" -oG "$SWEEP_OUT/icmp.gnmap" 2>/dev/null

  grep "Up$" "$SWEEP_OUT/icmp.gnmap" \\
    | awk '{print $2}' | sort -u \\
    > "$SWEEP_OUT/live_hosts.txt"

  echo "[+] Found $(wc -l < "$SWEEP_OUT/live_hosts.txt") hosts"
}
sweep_range "\${1:-192.168.1.0/24}"`
        }
      },
      {
        heading: 'DNS Enumeration Pipeline',
        code: {
          lang: 'zsh', text:
`dns_enum() {
  local domain="$1"
  local out="/tmp/dns_\${domain}"
  mkdir -p "$out"

  for type in A AAAA MX NS TXT SOA; do
    dig +noall +answer "$domain" "$type" > "$out/\${type}.txt"
  done

  # Zone transfer attempt
  local ns=$(dig +short "$domain" NS | head -1)
  [[ -n $ns ]] && dig axfr "$domain" @"$ns" > "$out/axfr.txt" 2>&1

  echo "=== DNS Summary: $domain ==="
  for f in "$out"/*.txt; do echo "  $(basename $f): $(wc -l < $f) records"; done
}
dns_enum "\${1:?Usage: $0 <domain>}"`
        }
      },
      {
        heading: 'HTTP Fingerprinter',
        code: {
          lang: 'zsh', text:
`http_finger() {
  local target="$1" port="\${2:-80}" proto="\${3:-http}"
  local headers
  headers=$(curl -skI --max-time 5 "\${proto}://\${target}:\${port}/")

  echo "$headers" | grep -iE "server:|x-powered-by:|x-generator:" | sed 's/^/  /'

  typeset -A waf_sigs=([cloudflare]="CF-Ray" [akamai]="X-Akamai" [sucuri]="X-Sucuri-ID")
  for name sig in \${(kv)waf_sigs}; do
    echo "$headers" | grep -qi "$sig" && echo "[!] WAF: $name"
  done
}`
        }
      },
    ]
  },
  {
    id: 'port-scanning', level: 5, branch: 'pentest',
    title: 'Port Scan Automation',
    description: 'Multi-stage scan pipelines, result parsing, bulk scanning.',
    tags: ['nmap', 'ports', 'scanning', 'pipeline'],
    intro: "A professional port scan is a staged pipeline: fast sweep → targeted version scan → service-specific scripts. Never run it as a single monolithic command.",
    sections: [
      {
        heading: 'Two-Stage Scan Pipeline',
        code: {
          lang: 'zsh', text:
`staged_scan() {
  local target="$1"
  local out="/tmp/scans/\${target//\\//_}"
  mkdir -p "$out"

  # Stage 1: fast all-ports
  nmap -p- --min-rate 5000 -T4 -oG "$out/allports.gnmap" "$target"

  local ports
  ports=$(grep "Ports:" "$out/allports.gnmap" \\
    | grep -oP '\\d+(?=/open)' | sort -n | tr '\\n' ',' | sed 's/,$//')

  [[ -z $ports ]] && { echo "[-] No open ports"; return 1; }
  echo "[*] Open ports: $ports"

  # Stage 2: version + scripts on open ports only
  nmap -sV -sC -p "$ports" -oN "$out/services.txt" "$target"
  echo "[+] Results: $out/services.txt"
}`
        }
      },
      {
        heading: 'Parallel Bulk Scanner',
        code: {
          lang: 'zsh', text:
`bulk_scan() {
  local file="$1" max="\${2:-5}"
  local -a pids
  local count=0

  while IFS= read -r target; do
    [[ -z $target || $target == "#"* ]] && continue
    staged_scan "$target" &
    pids+=($!)
    (( ++count ))
    if (( count % max == 0 )); then
      wait "\${pids[@]}"; pids=()
      echo "[*] Batch of $max complete"
    fi
  done < "$file"

  wait "\${pids[@]}" 2>/dev/null
  echo "[+] All scans complete"
}
bulk_scan targets.txt 5`
        },
        tip: "The modulo batch pattern (wait every N) prevents network flooding. Tune max based on your bandwidth and target environment."
      },
    ]
  },
  {
    id: 'evidence-reporting', level: 5, branch: 'pentest',
    title: 'Evidence Collection & Reporting',
    description: 'Session logging, structured output, Markdown report generation.',
    tags: ['evidence', 'reporting', 'logs', 'documentation'],
    intro: "An engagement is only as good as its documentation. Automated evidence collection ensures nothing gets lost and reports essentially write themselves.",
    sections: [
      {
        heading: 'Session Logger',
        code: {
          lang: 'zsh', text:
`#!/usr/bin/env zsh
ENGAGEMENT="\${ENGAGEMENT:-unnamed}"
LOG_ROOT="/engagements/\${ENGAGEMENT}/logs"
mkdir -p "$LOG_ROOT"
LOGFILE="$LOG_ROOT/session_$(date +%Y%m%d_%H%M%S).log"

start_logging() {
  exec > >(tee -a "$LOGFILE") 2>&1
  echo "=== Session Start: $(date) | User: $USER | Target: \${TARGET:-unset} ==="
}

annotate() { echo "\\n### [$(date +%H:%M:%S)] NOTE: $* ###\\n" | tee -a "$LOGFILE"; }
alias note=annotate
start_logging`
        }
      },
      {
        heading: 'Markdown Report Generator',
        code: {
          lang: 'zsh', text:
`gen_report() {
  local scan_dir="$1" out="\${2:-report.md}"
  {
    echo "# Penetration Test Report"
    echo "**Date:** $(date +%Y-%m-%d) | **Operator:** $USER"
    echo ""
    echo "## Hosts Discovered"
    echo '\\\`\\\`\\\`'
    cat "$scan_dir/live_hosts.txt" 2>/dev/null || echo "none"
    echo '\\\`\\\`\\\`'
    echo "## Open Services"
    find "$scan_dir" -name "services.txt" -exec cat {} \\;
  } > "$out"
  echo "[+] Report: $out"
}`
        }
      },
    ]
  },
  /* ── Level 6 ────────────────────────────────────── */
  {
    id: 'toolkit-arch', level: 6, branch: 'pentest',
    title: 'Toolkit Architecture',
    description: 'Shared libraries, dispatcher pattern, professional toolkit structure.',
    tags: ['architecture', 'library', 'toolkit'],
    intro: "A professional toolkit is not a collection of scripts — it is a framework with shared libraries, a dispatch layer, and consistent I/O conventions.",
    sections: [
      {
        heading: 'Directory Structure',
        code: {
          lang: 'zsh', text:
`~/.pentools/
├── bin/pt               # main dispatcher
├── lib/
│   ├── common.zsh       # colors, logging, assertions
│   ├── network.zsh      # resolve, ping, port checks
│   └── output.zsh       # json_out, table_out, report
├── modules/
│   ├── recon/dns.zsh
│   ├── recon/http.zsh
│   ├── scan/ports.zsh
│   └── post/enum.zsh
└── engagements/
    └── 2025-client/
        ├── scope.txt
        ├── notes.md
        └── evidence/`
        }
      },
      {
        heading: 'lib/common.zsh',
        code: {
          lang: 'zsh', text:
`typeset -r C_RED=$'\\e[31m' C_GRN=$'\\e[32m'
typeset -r C_YLW=$'\\e[33m' C_RST=$'\\e[0m'

log_info() { print "\${C_GRN}[*]\${C_RST} $*"; }
log_warn() { print "\${C_YLW}[!]\${C_RST} $*" >&2; }
log_err()  { print "\${C_RED}[-]\${C_RST} $*" >&2; }

require_tool() {
  command -v "$1" &>/dev/null || {
    log_err "Required: $1"; exit 1
  }
}

ts() { date +%Y%m%d_%H%M%S; }`
        }
      },
      {
        heading: 'Dispatcher (bin/pt)',
        code: {
          lang: 'zsh', text:
`#!/usr/bin/env zsh
TOOLKIT="\${0:A:h:h}"   # resolve root from symlink
source "$TOOLKIT/lib/common.zsh"

zparseopts -D -E \\
  t:=_t -target:=_t \\
  v=_v  -verbose=_v \\
  h=_h  -help=_h

(( \${+_h[1]} )) && { usage; exit 0; }
[[ -n \${_t[-1]:-} ]] && export TARGET="\${_t[-1]}"

module="\${1:?Usage: pt <module> <cmd>}"
cmd="\${2:?Usage: pt <module> <cmd>}"
shift 2

mod="$TOOLKIT/modules/\${module}/\${cmd}.zsh"
[[ -f $mod ]] || { log_err "Unknown: pt $module $cmd"; exit 1; }
source "$mod" && \${cmd//-/_} "$@"`
        },
        tip: "The \${0:A:h:h} pattern resolves the absolute path and traverses two parent dirs — making the toolkit work from any symlink or cwd."
      },
    ]
  },
  {
    id: 'zsh-modules', level: 6, branch: 'engineering',
    title: 'Zsh Modules (zmodload)',
    description: 'zsh/net/tcp, zsh/datetime, zsh/mathfunc, zsh/stat, zsh/zutil.',
    tags: ['zmodload', 'modules', 'tcp', 'datetime'],
    intro: "Zsh ships with loadable modules that add capabilities normally requiring external tools. Invaluable in constrained environments.",
    sections: [
      {
        heading: 'Available Modules',
        table: {
          headers: ['Module', 'Adds capability'],
          rows: [
            ['zsh/net/tcp',  'Raw TCP socket I/O — no netcat needed'],
            ['zsh/datetime', 'strftime, $EPOCHREALTIME (microsecond)'],
            ['zsh/mathfunc', 'sin, cos, log, sqrt — shell math'],
            ['zsh/stat',     'File stat without calling /usr/bin/stat'],
            ['zsh/zutil',    'zparseopts, zformat, zregexparse'],
            ['zsh/pcre',     'Perl-compatible regex (pcre_match)'],
            ['zsh/zpty',     'Pseudo-terminal control (expect-like)'],
          ]
        }
      },
      {
        heading: 'zsh/net/tcp — TCP Without netcat',
        code: {
          lang: 'zsh', text:
`zmodload zsh/net/tcp

ztcp example.com 80
local fd=$REPLY

print -u $fd "GET / HTTP/1.0\\r\\nHost: example.com\\r\\n\\r\\n"

local line
while IFS= read -r -u $fd line; do
  echo "$line"
done

ztcp -c $fd   # close connection`
        },
        tip: "Pure Zsh TCP I/O — works in locked-down environments where netcat, curl, and wget are all unavailable."
      },
      {
        heading: 'zsh/datetime — High-Resolution Timing',
        code: {
          lang: 'zsh', text:
`zmodload zsh/datetime

strftime "%Y-%m-%d %H:%M:%S" $EPOCHSECONDS

# Time a command precisely
local t0=$EPOCHREALTIME
nmap -sn 192.168.1.0/24 &>/dev/null
printf "Scan took %.2f seconds\\n" $(( EPOCHREALTIME - t0 ))`
        }
      },
    ]
  },
];

