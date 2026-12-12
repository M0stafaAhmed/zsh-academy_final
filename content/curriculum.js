'use strict';
// Reviewed curriculum; original snapshot remains at 862f4dbd92ba3a6c692a4dc95a0312a870bba185.
const LEVELS = [
  {
    "id": 0,
    "label": "Terminal Survival",
    "color": "#8b949e",
    "bg": "#21262d"
  },
  {
    "id": 1,
    "label": "Command Fluency",
    "color": "#3fb950",
    "bg": "#1b2a1e"
  },
  {
    "id": 2,
    "label": "Shell Syntax",
    "color": "#58a6ff",
    "bg": "#1a2332"
  },
  {
    "id": 3,
    "label": "Automation Scripting",
    "color": "#d2991d",
    "bg": "#2a1f0e"
  },
  {
    "id": 4,
    "label": "Advanced Zsh Engineering",
    "color": "#bc8cff",
    "bg": "#1e1a2e"
  },
  {
    "id": 5,
    "label": "Pentest Automation",
    "color": "#ff7b72",
    "bg": "#2d1515"
  },
  {
    "id": 6,
    "label": "Professional Toolkit",
    "color": "#f0883e",
    "bg": "#2a1a0e"
  }
];
const BRANCHES = {
  "foundation": {
    "label": "Zsh Command Foundation",
    "icon": "⚡",
    "color": "#3fb950"
  },
  "engineering": {
    "label": "Zsh Scripting Engineering",
    "icon": "⚙️",
    "color": "#58a6ff"
  },
  "pentest": {
    "label": "Pentest Automation with Zsh",
    "icon": "🛡️",
    "color": "#ff7b72"
  }
};
const TOPICS = [
  {
    "id": "terminal-basics",
    "level": 0,
    "branch": "foundation",
    "title": "Terminal Survival Basics",
    "description": "Navigation, file ops, and the absolute shell floor.",
    "tags": [
      "navigation",
      "files",
      "basics"
    ],
    "intro": "Before writing a single script you must feel at home in the terminal. This module covers the irreducible minimum — the commands you reach for every single session.",
    "sections": [
      {
        "heading": "Navigation Commands",
        "table": {
          "headers": [
            "Command",
            "What it does",
            "Example"
          ],
          "rows": [
            [
              "pwd",
              "Print working directory",
              "pwd → /home/user"
            ],
            [
              "cd",
              "Change directory",
              "cd /etc  |  cd ~  |  cd -"
            ],
            [
              "ls",
              "List directory contents",
              "ls -lah /var/log"
            ],
            [
              "tree",
              "Directory tree (if installed)",
              "tree -L 2 ."
            ]
          ]
        },
        "review": {
          "status": "Partial verification",
          "note": "Separate shell builtins from external programs; tree is optional. Path examples assume directories exist; external command flags not individually verified.",
          "sources": [
            {
              "name": "builtins",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
            }
          ]
        }
      },
      {
        "heading": "File Operations",
        "table": {
          "headers": [
            "Command",
            "What it does",
            "Example"
          ],
          "rows": [
            [
              "cp",
              "Copy file/dir",
              "cp -r src/ dst/"
            ],
            [
              "mv",
              "Move/rename",
              "mv old.txt new.txt"
            ],
            [
              "rm",
              "Remove",
              "rm -rf /tmp/test"
            ],
            [
              "mkdir",
              "Make directory",
              "mkdir -p a/b/c"
            ],
            [
              "touch",
              "Update timestamps; create an empty file if absent",
              "touch notes.txt"
            ],
            [
              "chmod",
              "Change permissions",
              "chmod 755 script.zsh"
            ],
            [
              "chown",
              "Change ownership",
              "chown user:group file"
            ]
          ]
        },
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "touch updates timestamps and creates an empty file only if absent. Existing file content is not truncated. Destructive and privileged examples require disposable fixtures and explicit permission. Other utility flags not independently checked.",
          "sources": [
            {
              "name": "coreattrs",
              "url": "https://ftp.gnu.org/old-gnu/Manuals/coreutils-4.5.4/html_chapter/coreutils_13.html"
            }
          ]
        }
      },
      {
        "heading": "Reading Files",
        "table": {
          "headers": [
            "Command",
            "Use case"
          ],
          "rows": [
            [
              "cat file",
              "Dump entire file to stdout"
            ],
            [
              "less file",
              "Paginate large files (q to quit)"
            ],
            [
              "head -n 20 f",
              "First 20 lines"
            ],
            [
              "tail -n 20 f",
              "Last 20 lines"
            ],
            [
              "tail -f f",
              "Follow live log output"
            ],
            [
              "wc -l file",
              "Count newline characters (not an unterminated final record)"
            ]
          ]
        },
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "wc -l counts newline characters; a final unterminated line is not counted. less/head/tail examples still require utility-specific verification; log path availability varies.",
          "sources": [
            {
              "name": "corewc",
              "url": "https://ftp.gnu.org/old-gnu/Manuals/coreutils-4.5.4/html_chapter/coreutils_6.html"
            }
          ]
        }
      },
      {
        "heading": "Getting Help",
        "table": {
          "headers": [
            "Command",
            "What you get"
          ],
          "rows": [
            [
              "man ls",
              "Full manual page"
            ],
            [
              "ls --help",
              "Quick flag reference"
            ],
            [
              "type ls",
              "Builtin, alias, or binary?"
            ],
            [
              "whence -v ls",
              "Zsh-native: full origin report"
            ]
          ]
        },
        "tip": "In native Zsh, type and whence -v are equivalent verbose command-identification builtins. Which is equivalent to whence -c; external utilities may differ. --help is utility-specific.",
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "type is equivalent to whence -v in Zsh. Neither is inherently more informative than the other. --help is utility-specific, not a universal shell feature.",
          "sources": [
            {
              "name": "builtins",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "A disposable directory, normal user account, GNU/Linux or stated utility implementation."
  },
  {
    "id": "pipes-redirects",
    "level": 1,
    "branch": "foundation",
    "title": "Pipes, Redirects & I/O",
    "description": "stdin, stdout, stderr, pipes, tee, and process substitution.",
    "tags": [
      "pipes",
      "io",
      "redirect"
    ],
    "intro": "Unix philosophy: small tools that compose. Pipes and redirects are the glue. Mastering I/O turns commands into pipelines — and pipelines into power.",
    "sections": [
      {
        "heading": "Standard Streams",
        "table": {
          "headers": [
            "FD",
            "Name",
            "Default"
          ],
          "rows": [
            [
              "0",
              "stdin",
              "Keyboard"
            ],
            [
              "1",
              "stdout",
              "Terminal"
            ],
            [
              "2",
              "stderr",
              "Terminal"
            ]
          ]
        },
        "review": {
          "status": "Documentation-supported concept; runtime not tested",
          "note": "Descriptors 0, 1 and 2 are conventional standard streams; keyboard and terminal are common interactive endpoints, not universal defaults.",
          "sources": [
            {
              "name": "redirection",
              "url": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
            }
          ]
        }
      },
      {
        "heading": "Redirection Operators",
        "table": {
          "headers": [
            "Operator",
            "Effect",
            "Example"
          ],
          "rows": [
            [
              "> file",
              "Overwrite stdout to file",
              "ls > out.txt"
            ],
            [
              ">> file",
              "Append stdout to file",
              "echo hi >> log.txt"
            ],
            [
              "2> file",
              "Redirect stderr to file",
              "cmd 2> err.txt"
            ],
            [
              "2>&1",
              "Redirect stderr → same as stdout",
              "cmd > all.txt 2>&1"
            ],
            [
              "&> file",
              "Redirect both stdout+stderr",
              "cmd &> all.txt"
            ],
            [
              "< file",
              "Feed file to stdin",
              "sort < data.txt"
            ],
            [
              "<<< \"str\"",
              "Here-string (string plus trailing newline as stdin)",
              "wc -w <<< \"hello world\""
            ]
          ]
        },
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "Redirection ordering matters; MULTIOS and CLOBBER settings affect behavior. A here-string includes a trailing newline. Examples not executed.",
          "sources": [
            {
              "name": "redirection",
              "url": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
            },
            {
              "name": "options",
              "url": "https://zsh.sourceforge.io/Doc/Release/Options.html"
            }
          ]
        }
      },
      {
        "heading": "Pipes & Process Substitution",
        "code": {
          "lang": "zsh",
          "text": "# Classic pipeline\ncat /etc/passwd | cut -d: -f1 | sort | uniq\n\n# Pipe stderr too (Zsh/Bash)\ngcc main.c |& grep error\n\n# Process substitution — treat cmd output as a file\ndiff <(ls dir1) <(ls dir2)\n\n# Tee to multiple consumers simultaneously\ncat big.log > >(grep ERROR > errors.log) \\\n            > >(grep WARN  > warns.log)"
        },
        "tip": "Process substitution provides a file-like interface; implementation and lifetime depend on the form and platform. Some forms use temporary files. Multiple output redirections depend on MULTIOS; asynchronous consumers may finish later.",
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "Process substitution may use descriptors, pipes or temporary files depending on form/platform; asynchronous completion and resource lifetime matter. Multiple output destinations depend on MULTIOS. External commands and process timing untested.",
          "sources": [
            {
              "name": "expansion",
              "url": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
            },
            {
              "name": "redirection",
              "url": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "Basic files, writable disposable directory, file descriptor vocabulary; distinguish interactive defaults from redirected processes."
  },
  {
    "id": "text-tools",
    "level": 1,
    "branch": "foundation",
    "title": "Text Processing Tools",
    "description": "grep, sed, awk, cut, sort, uniq — the operator toolkit.",
    "tags": [
      "grep",
      "sed",
      "awk",
      "text",
      "parsing"
    ],
    "intro": "A shell operator without grep, sed, and awk is like a surgeon without scalpels. These tools transform raw text output into structured, actionable data.",
    "sections": [
      {
        "heading": "grep — Pattern Matching",
        "table": {
          "headers": [
            "Flag",
            "Effect",
            "Example"
          ],
          "rows": [
            [
              "-i",
              "Case-insensitive",
              "grep -i error log.txt"
            ],
            [
              "-r",
              "Recursive directory search",
              "grep -r \"TODO\" src/"
            ],
            [
              "-n",
              "Show line numbers",
              "grep -n \"fail\" app.log"
            ],
            [
              "-v",
              "Invert match",
              "grep -v \"^#\" config"
            ],
            [
              "-E",
              "Extended regex (ERE)",
              "grep -E \"err|warn\" log"
            ],
            [
              "-o",
              "Print only matching part",
              "grep -oE \"[0-9.]+\" log"
            ],
            [
              "-c",
              "Count matching lines",
              "grep -c \"404\" access.log"
            ],
            [
              "-l",
              "List matching filenames",
              "grep -rl \"passwd\" /etc"
            ]
          ]
        },
        "review": {
          "status": "Documentation-supported concept; runtime not tested",
          "note": "Options describe matching, recursion, line counts and output modes; -o emits nonempty matched portions, not entire lines. Recursive examples depend on readable files; no filesystem traversal executed.",
          "sources": [
            {
              "name": "grep",
              "url": "https://man7.org/linux/man-pages/man1/grep.1.html"
            }
          ]
        }
      },
      {
        "heading": "sed & awk",
        "code": {
          "lang": "zsh",
          "text": "# sed – substitute all matches\nsed 's/foo/bar/g' file\n\n# sed – delete comment lines\nsed '/^#/d' config.txt\n\n# awk – print 2nd field\nawk '{print $2}' file\n\n# awk – colon-delimited fields (not a quoted CSV parser)\nawk -F: '{print $1}' /etc/passwd\n\n# awk – sum a column\nawk '{sum += $4} END {print sum}' data.txt"
        },
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "sed examples write transformed output, not an in-place edit. A colon-separated record is not CSV; delimiter handling alone does not parse quoted CSV. Numeric field assumptions require fixtures.",
          "sources": [
            {
              "name": "sed",
              "url": "https://man7.org/linux/man-pages/man1/sed.1.html"
            },
            {
              "name": "awk",
              "url": "https://ftp.gnu.org/old-gnu/Manuals/gawk-3.1.1/html_node/Field-Separators.html"
            }
          ]
        }
      },
      {
        "heading": "cut, sort, uniq",
        "table": {
          "headers": [
            "Command",
            "Usage",
            "Notes"
          ],
          "rows": [
            [
              "cut -d: -f1",
              "Extract field by delimiter",
              "cut -d, -f1,3 file.csv"
            ],
            [
              "sort",
              "Lexicographic sort",
              "sort -n numeric, -r reverse"
            ],
            [
              "uniq -c",
              "Count consecutive dupes",
              "Counts adjacent equal records; sort first only when grouping nonadjacent duplicates is intended"
            ],
            [
              "tr -d \"\\r\"",
              "Delete chars",
              "Windows→Unix line endings"
            ]
          ]
        },
        "tip": "Sorting can group repeated records but changes order and depends on locale. uniq compares adjacent records; choose the ordering appropriate to the task.",
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "uniq compares adjacent records; sorting is needed only for grouping nonadjacent duplicates and can change order. sort is locale-sensitive. cut and tr examples await utility-specific verification.",
          "sources": [
            {
              "name": "sort",
              "url": "https://www.gnu.org/software/coreutils/manual/html_node/The-sort-command.html"
            },
            {
              "name": "uniq",
              "url": "https://ftp.gnu.org/old-gnu/Manuals/coreutils-4.5.4/html_node/coreutils_29.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "Synthetic text files, known encoding/locale, GNU grep/sed and an identified awk implementation."
  },
  {
    "id": "variables",
    "level": 2,
    "branch": "foundation",
    "title": "Variables & Parameter Expansion",
    "description": "Scalar, arrays, assoc arrays, typeset flags, expansion modifiers.",
    "tags": [
      "variables",
      "parameters",
      "expansion",
      "arrays"
    ],
    "intro": "Zsh has one of the richest parameter expansion systems in any shell. Variables aren't just storage — they're the primary data manipulation layer.",
    "sections": [
      {
        "heading": "Variable Types & typeset",
        "table": {
          "headers": [
            "Declaration",
            "Type",
            "Example"
          ],
          "rows": [
            [
              "name=value",
              "Scalar (string)",
              "greeting=\"hello world\""
            ],
            [
              "typeset -i n",
              "Integer",
              "typeset -i count=0; count+=1"
            ],
            [
              "typeset -r V",
              "Readonly",
              "typeset -r MAX=100"
            ],
            [
              "typeset -x V",
              "Exported (env)",
              "typeset -x API_KEY=secret"
            ],
            [
              "typeset -l V",
              "Auto-lowercase",
              "typeset -l s; s=\"HELLO\" → hello"
            ],
            [
              "typeset -a arr",
              "Indexed array",
              "typeset -a hosts=(a b c)"
            ],
            [
              "typeset -A map",
              "Associative array",
              "typeset -A ports=([http]=80)"
            ]
          ]
        },
        "review": {
          "status": "Partial verification",
          "note": "typeset attributes have scope and export semantics. Use dummy values rather than secrets; module examples require native Zsh. Exact attribute behavior not executed.",
          "sources": [
            {
              "name": "builtins",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
            },
            {
              "name": "params",
              "url": "https://zsh.sourceforge.io/Doc/Release/Parameters.html"
            }
          ]
        }
      },
      {
        "heading": "Indexed Arrays (1-indexed in Zsh!)",
        "code": {
          "lang": "zsh",
          "text": "hosts=(kali parrot arch)\n\necho $hosts[1]      # kali  ← Zsh is 1-indexed!\necho $hosts[-1]     # arch  ← last element\necho $hosts[1,2]    # kali parrot  ← slice\necho ${#hosts}      # 3  ← length\n\nhosts+=(ubuntu)     # append\n\nfor h in $hosts; do echo $h; done"
        },
        "review": {
          "status": "Documentation-supported concept; runtime not tested",
          "note": "Array indexing starts at one under native defaults; emulation or KSH_ARRAYS changes indexing. Negative subscripts and ranges are documented; exact output untested.",
          "sources": [
            {
              "name": "params",
              "url": "https://zsh.sourceforge.io/Doc/Release/Parameters.html"
            },
            {
              "name": "invocation",
              "url": "https://zsh.sourceforge.io/Doc/Release/Invocation.html"
            }
          ]
        }
      },
      {
        "heading": "Expansion Flags (The Power Layer)",
        "table": {
          "headers": [
            "Flag",
            "Effect",
            "Example"
          ],
          "rows": [
            [
              "${#var}",
              "Length",
              "${#mystr}"
            ],
            [
              "${var:-default}",
              "Default if unset or empty",
              "${NAME:-anon}"
            ],
            [
              "${var:?msg}",
              "Error if unset or empty",
              "${TARGET:?\"required\"}"
            ],
            [
              "${var##*/}",
              "Remove longest prefix",
              "basename from path"
            ],
            [
              "${var%.gz}",
              "Remove suffix",
              "strip extension"
            ],
            [
              "${var//old/new}",
              "Replace all matches",
              "${str// /_}"
            ],
            [
              "${(U)var}",
              "Uppercase (Zsh)",
              "${(U)hostname}"
            ],
            [
              "${(s:,:)var}",
              "Split on delimiter",
              "${(s:,:)csv_line}"
            ],
            [
              "${(j:,:)arr}",
              "Join array",
              "${(j:,:)hosts}"
            ],
            [
              "${(u)arr}",
              "Unique elements",
              "${(u)ips}"
            ],
            [
              "${(o)arr}",
              "Sort array",
              "${(o)targets}"
            ]
          ]
        },
        "tip": "Zsh expansion flags operate on values and arrays. Pattern removal and replacement use patterns; locale and shell options can affect ordering and expansion.",
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "Colon-bearing default and error expansions test unset OR empty values. Pattern operations are not literal string operations in all cases; sorting depends on locale.",
          "sources": [
            {
              "name": "expansion",
              "url": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "Native Zsh option profile; scalar/array distinction; no real secret in examples."
  },
  {
    "id": "conditionals",
    "level": 2,
    "branch": "foundation",
    "title": "Conditionals & Tests",
    "description": "if/elif/else, case, [[, arithmetic tests, file tests.",
    "tags": [
      "if",
      "case",
      "test",
      "conditional"
    ],
    "intro": "Zsh's test operators go well beyond POSIX. The [[ compound test prevents word-splitting bugs, supports && and || natively, and supports regex with =~.",
    "sections": [
      {
        "heading": "File & String Tests",
        "table": {
          "headers": [
            "Operator",
            "True when"
          ],
          "rows": [
            [
              "-e file",
              "File exists (any type)"
            ],
            [
              "-f file",
              "Regular file"
            ],
            [
              "-d file",
              "Directory"
            ],
            [
              "-x file",
              "Executable"
            ],
            [
              "-s file",
              "Size > 0 (non-empty)"
            ],
            [
              "-z \"$var\"",
              "Variable is empty"
            ],
            [
              "-n \"$var\"",
              "Variable is non-empty"
            ],
            [
              "f1 -nt f2",
              "f1 is newer than f2"
            ]
          ]
        },
        "review": {
          "status": "Documentation-supported concept; runtime not tested",
          "note": "File predicates depend on file type and permissions; -x checks executable/search permission, not necessarily a runnable program.",
          "sources": [
            {
              "name": "conditionals",
              "url": "https://zsh.sourceforge.io/Doc/Release/Conditional-Expressions.html"
            }
          ]
        }
      },
      {
        "heading": "[[ vs (( — When to Use Each",
        "code": {
          "lang": "zsh",
          "text": "# [[ for strings, files, and regex\n[[ $x == \"yes\" ]] && echo ok\n[[ $ip =~ ^[0-9]+\\.[0-9]+\\.[0-9]+\\.[0-9]+$ ]] && echo \"shape matches\"\n[[ -f /etc/passwd ]] && echo \"exists\"\n\n# (( for arithmetic — no $ needed inside\nx=5\n(( x > 3 )) && echo \"greater\"\n(( x % 2 == 0 )) && echo \"even\"\n(( count++ ))"
        },
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "The numeric dotted pattern is only a shape check, not complete address validation. Arithmetic commands return status based on expression truth, which matters for error handling. External examples not executed.",
          "sources": [
            {
              "name": "conditionals",
              "url": "https://zsh.sourceforge.io/Doc/Release/Conditional-Expressions.html"
            },
            {
              "name": "grammar",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
            }
          ]
        }
      },
      {
        "heading": "case Statement",
        "code": {
          "lang": "zsh",
          "text": "case \"$action\" in\n  start)       systemctl start sshd  ;;\n  stop)        systemctl stop sshd   ;;\n  status|stat) systemctl status sshd ;;\n  *)           echo \"Unknown: $action\"; exit 1 ;;\nesac\n\n# Zsh fallthrough with ;&\ncase \"$flag\" in\n  -v|--verbose) VERBOSE=1 ;&   # fallthrough!\n  -d|--debug)   DEBUG=1   ;;\nesac"
        },
        "review": {
          "status": "Partial verification",
          "note": "case supports pattern alternatives and fall-through syntax; service-management example changes system state and was not run. Requires an isolated system and relevant service manager.",
          "sources": [
            {
              "name": "grammar",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "Native Zsh; disposable file fixtures and known variable values."
  },
  {
    "id": "loops",
    "level": 2,
    "branch": "foundation",
    "title": "Loops & Iteration",
    "description": "for, while, until, repeat (Zsh-only), C-style, loop control.",
    "tags": [
      "loops",
      "for",
      "while",
      "iteration"
    ],
    "intro": "Loops are the engine of automation. Zsh adds `repeat` and uniquely safe iteration patterns on top of the POSIX set.",
    "sections": [
      {
        "heading": "for Loop Variants",
        "code": {
          "lang": "zsh",
          "text": "# Over array\nfor host in kali parrot arch; do\n  echo \"Scanning $host\"\ndone\n\n# Over glob\nfor f in /var/log/*.log; do wc -l \"$f\"; done\n\n# C-style\nfor (( i=0; i<10; i++ )); do echo $i; done\n\n# Over file lines safely (Zsh split on newlines)\nfor line in ${(f)\"$(cat hosts.txt)\"}; do\n  nmap -sV \"$line\"\ndone"
        },
        "review": {
          "status": "Partial verification",
          "note": "Array and C-style iteration reviewed as language constructs; unmatched globs and command substitution have option-dependent behavior. Network example not operationally reviewed.",
          "sources": [
            {
              "name": "grammar",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
            },
            {
              "name": "expansion",
              "url": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
            }
          ]
        }
      },
      {
        "heading": "while / until / repeat",
        "code": {
          "lang": "zsh",
          "text": "# while\nwhile [[ -f /tmp/lockfile ]]; do sleep 1; done\n\n# until (runs UNTIL condition becomes true)\nuntil ping -c1 $target &>/dev/null; do\n  echo \"Waiting...\"; sleep 5\ndone\n\n# repeat — Zsh-only, run exactly N times\nrepeat 3 echo \"ping\"\n\n# Read file line by line safely\nwhile IFS= read -r line; do\n  echo \"$line\"\ndone < targets.txt"
        },
        "tip": "Do not assume that unquoted scalar parameters split on whitespace in native Zsh. For newline-delimited local text, read with IFS= and -r preserves spaces and backslashes; handle a final unterminated record explicitly.",
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "Native Zsh does not perform ordinary unquoted scalar word splitting by default. read with IFS control and raw mode is a useful text-record pattern, but final unterminated records and empty records require explicit tests. Network example untested.",
          "sources": [
            {
              "name": "grammar",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
            },
            {
              "name": "builtins",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
            },
            {
              "name": "expansion",
              "url": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "Native Zsh and controlled local input; avoid live network or system-changing examples."
  },
  {
    "id": "functions",
    "level": 3,
    "branch": "engineering",
    "title": "Functions & Scope",
    "description": "Definition, local vars, return values, autoload.",
    "tags": [
      "functions",
      "scope",
      "autoload",
      "local"
    ],
    "intro": "Functions are the primary modularization unit in Zsh scripts. Understanding scope, return values, and autoloading is essential for maintainable tooling.",
    "sections": [
      {
        "heading": "Definition & Arguments",
        "code": {
          "lang": "zsh",
          "text": "greet() { echo \"Hello, $1\"; }\ngreet \"world\"   # → Hello, world\n\nresolve_host() {\n  local host=\"$1\"\n  local ip\n  ip=$(dig +short \"$host\" | head -1)\n  [[ -z $ip ]] && return 1  # failure\n  echo \"$ip\"                # \"return\" via stdout\n}\n\n# Capture returned string value\nip=$(resolve_host example.com) && echo \"Resolved: $ip\""
        },
        "review": {
          "status": "Partial verification",
          "note": "Return status and stdout are distinct interfaces; command substitution captures output. DNS-dependent example and exact result not validated.",
          "sources": [
            {
              "name": "functions",
              "url": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
            },
            {
              "name": "grammar",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
            }
          ]
        }
      },
      {
        "heading": "Scope & Local Variables",
        "code": {
          "lang": "zsh",
          "text": "x=global\n\ndemo() {\n  local x=local\n  local -a items=(a b c)   # local array\n  echo \"Inside: $x\"        # → local\n}\n\ndemo\necho \"Outside: $x\"         # → global  (unchanged!)"
        },
        "tip": "local creates a dynamically scoped binding: called functions can see it. Without a local declaration, assignment may change an enclosing binding or global state.",
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "local creates a dynamically scoped binding, not lexical privacy: called functions may see it. Unqualified assignment can affect enclosing scope, not only global state.",
          "sources": [
            {
              "name": "params",
              "url": "https://zsh.sourceforge.io/Doc/Release/Parameters.html"
            },
            {
              "name": "functions",
              "url": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
            }
          ]
        }
      },
      {
        "heading": "Autoload",
        "code": {
          "lang": "zsh",
          "text": "# .zshrc — add custom functions directory\nfpath=(~/.zsh/functions $fpath)\nautoload -Uz my_function\n\n# ~/.zsh/functions/my_function\n# (file contains ONLY the function body)\nlocal target=\"$1\"\necho \"Processing $target\""
        },
        "review": {
          "status": "Documentation-supported concept; runtime not tested",
          "note": "Autoload resolves function definitions through fpath. -U suppresses alias expansion; mode and file form matter. Installation and invocation not executed.",
          "sources": [
            {
              "name": "functions",
              "url": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
            },
            {
              "name": "builtins",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "Function call/status semantics, native Zsh, isolated function directory."
  },
  {
    "id": "glob-patterns",
    "level": 3,
    "branch": "engineering",
    "title": "Globbing & Glob Qualifiers",
    "description": "Extended globs, recursive **, glob qualifiers — Zsh's superpower.",
    "tags": [
      "glob",
      "wildcard",
      "patterns"
    ],
    "intro": "Zsh globbing is so powerful that many operators requiring `find` in other shells can be done with a single glob. Glob qualifiers are a unique Zsh capability.",
    "sections": [
      {
        "heading": "Glob Patterns",
        "table": {
          "headers": [
            "Pattern",
            "Matches",
            "Example"
          ],
          "rows": [
            [
              "*",
              "Any string (not /)",
              "*.log"
            ],
            [
              "?",
              "Any single char",
              "file?.txt"
            ],
            [
              "[abc]",
              "One of a, b, c",
              "[0-9]*.sh"
            ],
            [
              "**/",
              "Recursive any depth",
              "**/*.conf"
            ],
            [
              "!(pattern)",
              "Negation with KSH_GLOB enabled",
              "!(*.txt)"
            ]
          ]
        },
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "Recursive path glob requires the documented recursive path form; bare ** abbreviation depends on GLOB_STAR_SHORT. ksh-style negation requires KSH_GLOB. Character classes and locale matter.",
          "sources": [
            {
              "name": "expansion",
              "url": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
            },
            {
              "name": "options",
              "url": "https://zsh.sourceforge.io/Doc/Release/Options.html"
            }
          ]
        }
      },
      {
        "heading": "Glob Qualifiers",
        "table": {
          "headers": [
            "Qualifier",
            "Filter"
          ],
          "rows": [
            [
              "*(.)",
              "Regular files only"
            ],
            [
              "*(/)",
              "Directories only"
            ],
            [
              "*(@)",
              "Symbolic links only"
            ],
            [
              "*(x)",
              "Owner-execute bit set (not necessarily executable by the current user)"
            ],
            [
              "*(Lm+1)",
              "Size threshold in MiB units (rounding applies)"
            ],
            [
              "*(mh-1)",
              "Modified in last hour"
            ],
            [
              "*(Om)",
              "Reverse modification-time order (oldest first)"
            ],
            [
              "*(^/)",
              "Not directories"
            ]
          ]
        },
        "code": {
          "lang": "zsh",
          "text": "# 5 largest files (OL=reverse size sort, [1,5]=top 5)\nls -lh *(.OL[1,5])\n\n# Log files modified in last 24 hours\nls /var/log/**/*.log(mh-24)\n\n# All empty files\nls *(.L0)\n\n# Executables only\nprint -l /usr/bin/*(x.)"
        },
        "tip": "Glob qualifiers can express selection and sorting; no general speed advantage over find is guaranteed. A downstream command such as ls may reorder results. Size/time boundary examples require local fixture testing.",
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "Qualifiers include type, size, time and sort modifiers. The existing size/top-five and modification-order examples require independent fixture checks; do not assert ls output ordering follows glob ordering without considering ls sorting. No universal performance advantage over find is established.",
          "sources": [
            {
              "name": "expansion",
              "url": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "Native Zsh and known glob options, controlled files, no production filesystem writes."
  },
  {
    "id": "setopt",
    "level": 3,
    "branch": "engineering",
    "title": "Shell Options (setopt)",
    "description": "Key Zsh options that change shell behavior — know what's on by default.",
    "tags": [
      "setopt",
      "options",
      "configuration"
    ],
    "intro": "Zsh has over 200 shell options. Knowing the impactful ones changes how you write scripts and interact with the shell.",
    "sections": [
      {
        "heading": "Navigation & Safety Options",
        "table": {
          "headers": [
            "Option",
            "Effect"
          ],
          "rows": [
            [
              "AUTO_CD",
              "Type a dir name to cd into it"
            ],
            [
              "AUTO_PUSHD",
              "Every cd pushes to directory stack"
            ],
            [
              "NO_CLOBBER",
              "Prevent > from overwriting files"
            ],
            [
              "RM_STAR_WAIT",
              "Pause 10s before rm * runs"
            ],
            [
              "CORRECT",
              "Suggest corrections for mistyped commands"
            ]
          ]
        },
        "review": {
          "status": "Partial verification",
          "note": "Navigation, clobber and correction options have context-specific effects. RM_STAR_WAIT is not a universal protection for every deletion. Exact interactive behavior untested.",
          "sources": [
            {
              "name": "options",
              "url": "https://zsh.sourceforge.io/Doc/Release/Options.html"
            }
          ]
        }
      },
      {
        "heading": "Scripting Options",
        "table": {
          "headers": [
            "Option",
            "Effect"
          ],
          "rows": [
            [
              "ERR_EXIT",
              "Exit on unhandled nonzero status, with documented exceptions"
            ],
            [
              "PIPE_FAIL",
              "Pipe fails if ANY segment fails"
            ],
            [
              "NO_UNSET",
              "Error on unset variable use"
            ],
            [
              "EXTENDED_GLOB",
              "Enable additional pattern characters #, ~ and ^"
            ],
            [
              "NULL_GLOB",
              "No error if glob matches nothing"
            ],
            [
              "LOCAL_OPTIONS",
              "Options in functions are scoped"
            ],
            [
              "LOCAL_TRAPS",
              "Traps in functions are scoped"
            ]
          ]
        },
        "code": {
          "lang": "zsh",
          "text": "#!/usr/bin/env zsh\n# Example option profile; choose for the script's error contract\nemulate -R zsh\nsetopt ERR_EXIT PIPE_FAIL NO_UNSET"
        },
        "tip": "ERR_EXIT is not universal error handling; conditional lists and other documented contexts have exceptions. PIPE_FAIL changes pipeline status. Establish emulation before setting the intended options; test failure paths.",
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "ERR_EXIT has exceptions; PIPE_FAIL concerns pipeline status. EXTENDED_GLOB adds #, ~ and ^; emulate resets options, so the shown order may undo prior settings. No blanket production recommendation; choose options and verify negative cases.",
          "sources": [
            {
              "name": "options",
              "url": "https://zsh.sourceforge.io/Doc/Release/Options.html"
            },
            {
              "name": "builtins",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "Native Zsh, known option profile, scripts executed in disposable shell sessions only."
  },
  {
    "id": "zle",
    "level": 4,
    "branch": "engineering",
    "title": "Zsh Line Editor (ZLE)",
    "description": "Key bindings, custom widgets, vi-mode, prompt editing internals.",
    "tags": [
      "zle",
      "keybindings",
      "vi-mode"
    ],
    "intro": "ZLE is Zsh's built-in line editor — it handles everything you type at the prompt. Understanding ZLE lets you create powerful custom keybindings and editing widgets.",
    "sections": [
      {
        "heading": "Bindkey & Modes",
        "code": {
          "lang": "zsh",
          "text": "bindkey -e           # Emacs mode (default)\nbindkey -v           # Vi mode\nbindkey              # List all bindings\n\n# Ctrl+X Ctrl+E → edit command in $EDITOR\nautoload -Uz edit-command-line\nzle -N edit-command-line\nbindkey '^X^E' edit-command-line\n\n# Ctrl+R → history search\nbindkey '^R' history-incremental-search-backward"
        },
        "review": {
          "status": "Partial verification",
          "note": "Keymap selection and widget binding are documented; default editor mode can depend on environment/configuration. External editor and terminal escape sequences not exercised.",
          "sources": [
            {
              "name": "zle",
              "url": "https://zsh.sourceforge.io/Doc/Release/Zsh-Line-Editor.html"
            }
          ]
        }
      },
      {
        "heading": "Custom Widgets",
        "code": {
          "lang": "zsh",
          "text": "# Prepend sudo with Alt+S\n_insert_sudo() {\n  BUFFER=\"sudo $BUFFER\"\n  CURSOR=$(( CURSOR + 5 ))\n}\nzle -N _insert_sudo\nbindkey '^[s' _insert_sudo"
        },
        "review": {
          "status": "Partial verification",
          "note": "Widget may edit BUFFER and CURSOR; example changes command text and needs deliberate learner review before execution. Keybinding collision and interactive effects untested.",
          "sources": [
            {
              "name": "zle",
              "url": "https://zsh.sourceforge.io/Doc/Release/Zsh-Line-Editor.html"
            }
          ]
        }
      },
      {
        "heading": "ZLE Special Variables",
        "table": {
          "headers": [
            "Variable",
            "Contains"
          ],
          "rows": [
            [
              "$BUFFER",
              "Full current command line text"
            ],
            [
              "$CURSOR",
              "Cursor position (integer)"
            ],
            [
              "$LBUFFER",
              "Text left of cursor"
            ],
            [
              "$RBUFFER",
              "Text right of cursor"
            ],
            [
              "$WIDGET",
              "Name of currently executing widget"
            ]
          ]
        },
        "tip": "ZLE widgets can read and modify $BUFFER and $CURSOR. This makes them extremely powerful for command-line automation without any subprocess overhead.",
        "review": {
          "status": "Documentation-supported concept; runtime not tested",
          "note": "BUFFER and cursor-side variables are editing-context parameters. CURSOR is an offset bounded by the buffer; widget context required.",
          "sources": [
            {
              "name": "zle",
              "url": "https://zsh.sourceforge.io/Doc/Release/Zsh-Line-Editor.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "Interactive Zsh with a real terminal, known keymap, configuration backup."
  },
  {
    "id": "completion-system",
    "level": 4,
    "branch": "engineering",
    "title": "Completion System (compsys)",
    "description": "compinit, zstyle configuration, writing custom completions.",
    "tags": [
      "completion",
      "compsys",
      "compinit",
      "tab"
    ],
    "intro": "Zsh's completion system (compsys) is the most advanced tab-completion framework in any shell. It is fully programmable and context-aware.",
    "sections": [
      {
        "heading": "Setup & zstyle",
        "code": {
          "lang": "zsh",
          "text": "# .zshrc\nautoload -Uz compinit\ncompinit -d ~/.zcompdump\n\n# Case-insensitive matching\nzstyle ':completion:*' matcher-list 'm:{a-z}={A-Z}'\n\n# Arrow-key browsable menu\nzstyle ':completion:*' menu select\n\n# Color files using LS_COLORS\nzstyle ':completion:*:default' list-colors ${(s.:.)LS_COLORS}\n\n# Enable caching\nzstyle ':completion::complete:*' use-cache on"
        },
        "review": {
          "status": "Partial verification",
          "note": "compinit and zstyle concepts appear in official completion documentation; full setup, permissions, menu dependency, style contexts and cache behavior not verified. Source detail retrieval was incomplete.",
          "sources": [
            {
              "name": "completion",
              "url": "https://zsh.sourceforge.io/Doc/Release/Completion-System.html"
            }
          ]
        }
      },
      {
        "heading": "Writing a Custom Completion",
        "code": {
          "lang": "zsh",
          "text": "#compdef mytool\n# Save as _mytool in a $fpath directory\n\n_mytool() {\n  local -a cmds=(\n    'scan:Run a network scan'\n    'report:Generate a report'\n    'config:Manage configuration'\n  )\n  case $words[2] in\n    scan) _arguments '-t[target]:target:_hosts' ;;\n    *)    _describe 'subcommand' cmds ;;\n  esac\n}\n_mytool \"$@\""
        },
        "review": {
          "status": "Partial verification",
          "note": "Custom completion requires correct discovery, initialization and context. Existing command-specific completion is not operationally validated; exact menu/argument behavior needs interactive fixtures.",
          "sources": [
            {
              "name": "completion",
              "url": "https://zsh.sourceforge.io/Doc/Release/Completion-System.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "Interactive Zsh, fpath configuration, trusted completion directories and completion system initialized."
  },
  {
    "id": "traps",
    "level": 4,
    "branch": "engineering",
    "title": "Traps & Signal Handling",
    "description": "trap, EXIT, ERR, INT, TERM — clean shutdown and error hooks.",
    "tags": [
      "trap",
      "signals",
      "exit",
      "error"
    ],
    "intro": "Professional scripts handle interruptions gracefully. Traps let you register cleanup code for signals and the special EXIT/ERR pseudo-signals.",
    "sections": [
      {
        "heading": "Common Trap Patterns",
        "code": {
          "lang": "zsh",
          "text": "# Cleanup on ordinary shell exit; not every termination path\ntrap 'rm -f /tmp/scan_$$.tmp' EXIT\n\n# Handle Ctrl+C (SIGINT)\ntrap 'echo \"Interrupted\"; exit 130' INT\n\n# Error handler — subject to conditional exceptions\ntrap 'echo \"Error on line $LINENO\"' ERR"
        },
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "EXIT is not guaranteed for all termination paths, and exec replacement does not run TRAPEXIT. ERR has conditional exceptions. Signal behavior and cleanup require separate runtime tests.",
          "sources": [
            {
              "name": "builtins",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
            },
            {
              "name": "grammar",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
            },
            {
              "name": "options",
              "url": "https://zsh.sourceforge.io/Doc/Release/Options.html"
            }
          ]
        }
      },
      {
        "heading": "Professional Cleanup Pattern",
        "code": {
          "lang": "zsh",
          "text": "#!/usr/bin/env zsh\nsetopt ERR_EXIT\n\nTMPDIR=$(mktemp -d)\nLOCKFILE=/var/run/myscript.lock\n\ncleanup() {\n  rm -rf \"$TMPDIR\"\n  rm -f  \"$LOCKFILE\"\n  echo \"Cleaned up\"\n}\n\n# Register BEFORE any resource-creating code\ntrap cleanup EXIT INT TERM\n\ntouch \"$LOCKFILE\"\n# ... rest of script runs here safely ..."
        },
        "tip": "Historical example: not production-safe. It creates a directory before registering cleanup and uses a shared lock path without proving ownership. Do not run this example as written. EXIT is not guaranteed on every termination path.",
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "The example allocates a temporary directory before installing cleanup and uses a shared lock path without demonstrating ownership. Do not treat this as a production-safe cleanup recipe. Interrupted and repeated cleanup behavior untested.",
          "sources": [
            {
              "name": "builtins",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
            },
            {
              "name": "grammar",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "Disposable local files, signal/status basics, explicit resource ownership."
  },
  {
    "id": "advanced-expansion",
    "level": 4,
    "branch": "engineering",
    "title": "Advanced Parameter Expansion",
    "description": "Nested expansions, (f) flag, zparseopts, array operations.",
    "tags": [
      "parameter",
      "expansion",
      "zparseopts"
    ],
    "intro": "This module goes deep on Zsh-specific parameter expansion capabilities with no equivalent in other shells.",
    "sections": [
      {
        "heading": "(f) Flag — Safe Line Splitting",
        "code": {
          "lang": "zsh",
          "text": "# Split command output into array, one element per line\ntypeset -a lines\nlines=( ${(f)\"$(cat /etc/hosts)\"} )\n\nfor line in $lines; do\n  [[ $line =~ ^[0-9] ]] && echo $line\ndone\n\n# Native Zsh does not normally split unquoted scalar parameters on whitespace."
        },
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "Native Zsh does not generally split unquoted scalar expansions on whitespace; newline splitting and empty elements need explicit test cases. Command substitution changes trailing newline behavior.",
          "sources": [
            {
              "name": "expansion",
              "url": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
            },
            {
              "name": "options",
              "url": "https://zsh.sourceforge.io/Doc/Release/Options.html"
            }
          ]
        }
      },
      {
        "heading": "Nested Expansions",
        "code": {
          "lang": "zsh",
          "text": "typeset -a ips=(10.0.0.1 192.168.1.1 10.0.0.1 10.0.0.2)\n\necho ${(uo)ips}          # unique + sorted\necho ${(j:,:)${(u)ips}}  # join unique with commas\necho ${(U)ips}           # uppercase all"
        },
        "review": {
          "status": "Documentation-supported concept; runtime not tested",
          "note": "Unique, order, join and uppercase flags are documented. Nested composition and locale-dependent result ordering need fixture verification.",
          "sources": [
            {
              "name": "expansion",
              "url": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
            }
          ]
        }
      },
      {
        "heading": "zparseopts — Professional Arg Parsing",
        "code": {
          "lang": "zsh",
          "text": "scan_tool() {\n  local -a _t _v _h\n  zparseopts -D -E \\\n    t:=_t -target:=_t \\\n    v=_v  -verbose=_v \\\n    h=_h  -help=_h || return 1\n\n  (( ${+_h[1]} )) && { echo \"Usage: scan_tool -t <target>\"; return }\n\n  local target=${_t[-1]:-\"\"}\n  local verbose=$(( ${+_v[1]} ))\n\n  echo \"Target: $target | Verbose: $verbose\"\n}\nscan_tool -t 10.10.10.1 -v"
        },
        "tip": "zparseopts is the professional way to parse flags in Zsh. It handles -s, --long, required args, and leaves remaining positional args in $@.",
        "review": {
          "status": "Partial verification",
          "note": "zparseopts is documented in zsh/zutil; option extraction/removal and unknown-option handling depend on supplied options. Existing security-tool-specific sample is preserved but not operationally validated.",
          "sources": [
            {
              "name": "modules",
              "url": "https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "Native options, controlled local input and explicit module availability."
  },
  {
    "id": "recon-wrappers",
    "level": 5,
    "branch": "pentest",
    "title": "Recon Wrappers",
    "description": "Wrap nmap, dig, whois, curl into structured Zsh recon scripts.",
    "tags": [
      "recon",
      "nmap",
      "osint",
      "wrapper"
    ],
    "intro": "Raw tool output is noise. Recon wrappers normalize tool output into structured, diffable data that feeds downstream pipeline stages.",
    "sections": [
      {
        "heading": "Host Discovery Wrapper",
        "code": {
          "lang": "zsh",
          "text": "#!/usr/bin/env zsh\nsetopt ERR_EXIT PIPE_FAIL\n\nSWEEP_OUT=\"${RECON_DIR:-/tmp}/hosts_$(date +%Y%m%d_%H%M%S)\"\nmkdir -p \"$SWEEP_OUT\"\n\nsweep_range() {\n  local range=\"$1\"\n  echo \"[*] Sweeping $range\"\n\n  nmap -sn -PE \"$range\" -oG \"$SWEEP_OUT/icmp.gnmap\" 2>/dev/null\n\n  grep \"Up$\" \"$SWEEP_OUT/icmp.gnmap\" \\\n    | awk '{print $2}' | sort -u \\\n    > \"$SWEEP_OUT/live_hosts.txt\"\n\n  echo \"[+] Found $(wc -l < \"$SWEEP_OUT/live_hosts.txt\") hosts\"\n}\nsweep_range \"${1:-192.168.1.0/24}\""
        },
        "review": {
          "status": "Operational review not performed",
          "note": "Shell constructs only; host discovery procedure, parameters and outputs not verified or enhanced.",
          "sources": [
            {
              "name": "grammar",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
            },
            {
              "name": "functions",
              "url": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
            }
          ]
        }
      },
      {
        "heading": "DNS Enumeration Pipeline",
        "code": {
          "lang": "zsh",
          "text": "dns_enum() {\n  local domain=\"$1\"\n  local out=\"/tmp/dns_${domain}\"\n  mkdir -p \"$out\"\n\n  for type in A AAAA MX NS TXT SOA; do\n    dig +noall +answer \"$domain\" \"$type\" > \"$out/${type}.txt\"\n  done\n\n  # Zone transfer attempt\n  local ns=$(dig +short \"$domain\" NS | head -1)\n  [[ -n $ns ]] && dig axfr \"$domain\" @\"$ns\" > \"$out/axfr.txt\" 2>&1\n\n  echo \"=== DNS Summary: $domain ===\"\n  for f in \"$out\"/*.txt; do echo \"  $(basename $f): $(wc -l < $f) records\"; done\n}\ndns_enum \"${1:?Usage: $0 <domain>}\""
        },
        "review": {
          "status": "Operational review not performed",
          "note": "Pipeline concepts only; DNS enumeration procedure and outputs not verified or enhanced.",
          "sources": [
            {
              "name": "grammar",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
            },
            {
              "name": "redirection",
              "url": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
            }
          ]
        }
      },
      {
        "heading": "HTTP Fingerprinter",
        "code": {
          "lang": "zsh",
          "text": "http_finger() {\n  local target=\"$1\" port=\"${2:-80}\" proto=\"${3:-http}\"\n  local headers\n  headers=$(curl -skI --max-time 5 \"${proto}://${target}:${port}/\")\n\n  echo \"$headers\" | grep -iE \"server:|x-powered-by:|x-generator:\" | sed 's/^/  /'\n\n  typeset -A waf_sigs=([cloudflare]=\"CF-Ray\" [akamai]=\"X-Akamai\" [sucuri]=\"X-Sucuri-ID\")\n  for name sig in ${(kv)waf_sigs}; do\n    echo \"$headers\" | grep -qi \"$sig\" && echo \"[!] WAF: $name\"\n  done\n}"
        },
        "review": {
          "status": "Operational review not performed",
          "note": "Function/conditional concepts only; fingerprinting workflow and external utility flags not verified or enhanced.",
          "sources": [
            {
              "name": "grammar",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
            },
            {
              "name": "functions",
              "url": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "Existing security-specific examples; do not run against live targets."
  },
  {
    "id": "port-scanning",
    "level": 5,
    "branch": "pentest",
    "title": "Port Scan Automation",
    "description": "Multi-stage scan pipelines, result parsing, bulk scanning.",
    "tags": [
      "nmap",
      "ports",
      "scanning",
      "pipeline"
    ],
    "intro": "A professional port scan is a staged pipeline: fast sweep → targeted version scan → service-specific scripts. Never run it as a single monolithic command.",
    "sections": [
      {
        "heading": "Two-Stage Scan Pipeline",
        "code": {
          "lang": "zsh",
          "text": "staged_scan() {\n  local target=\"$1\"\n  local out=\"/tmp/scans/${target//\\//_}\"\n  mkdir -p \"$out\"\n\n  # Stage 1: fast all-ports\n  nmap -p- --min-rate 5000 -T4 -oG \"$out/allports.gnmap\" \"$target\"\n\n  local ports\n  ports=$(grep \"Ports:\" \"$out/allports.gnmap\" \\\n    | grep -oP '\\d+(?=/open)' | sort -n | tr '\\n' ',' | sed 's/,$//')\n\n  [[ -z $ports ]] && { echo \"[-] No open ports\"; return 1; }\n  echo \"[*] Open ports: $ports\"\n\n  # Stage 2: version + scripts on open ports only\n  nmap -sV -sC -p \"$ports\" -oN \"$out/services.txt\" \"$target\"\n  echo \"[+] Results: $out/services.txt\"\n}"
        },
        "review": {
          "status": "Operational review not performed",
          "note": "Preserved source; scan procedure, coverage, rates and expected results not verified.",
          "sources": [
            {
              "name": "grammar",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
            },
            {
              "name": "redirection",
              "url": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
            }
          ]
        }
      },
      {
        "heading": "Parallel Bulk Scanner",
        "code": {
          "lang": "zsh",
          "text": "bulk_scan() {\n  local file=\"$1\" max=\"${2:-5}\"\n  local -a pids\n  local count=0\n\n  while IFS= read -r target; do\n    [[ -z $target || $target == \"#\"* ]] && continue\n    staged_scan \"$target\" &\n    pids+=($!)\n    (( ++count ))\n    if (( count % max == 0 )); then\n      wait \"${pids[@]}\"; pids=()\n      echo \"[*] Batch of $max complete\"\n    fi\n  done < \"$file\"\n\n  wait \"${pids[@]}\" 2>/dev/null\n  echo \"[+] All scans complete\"\n}\nbulk_scan targets.txt 5"
        },
        "tip": "Historical example; no guarantee about resource exhaustion or network impact. Operational behavior has not been verified.",
        "review": {
          "status": "Operational review not performed",
          "note": "Background job concepts only. Existing guarantee about resource/network flooding is not established; external workflow not tested.",
          "sources": [
            {
              "name": "grammar",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
            },
            {
              "name": "builtins",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "Existing security-specific examples; operational testing excluded."
  },
  {
    "id": "evidence-reporting",
    "level": 5,
    "branch": "pentest",
    "title": "Evidence Collection & Reporting",
    "description": "Session logging, structured output, Markdown report generation.",
    "tags": [
      "evidence",
      "reporting",
      "logs",
      "documentation"
    ],
    "intro": "An engagement is only as good as its documentation. Automated evidence collection ensures nothing gets lost and reports essentially write themselves.",
    "sections": [
      {
        "heading": "Session Logger",
        "code": {
          "lang": "zsh",
          "text": "#!/usr/bin/env zsh\nENGAGEMENT=\"${ENGAGEMENT:-unnamed}\"\nLOG_ROOT=\"/engagements/${ENGAGEMENT}/logs\"\nmkdir -p \"$LOG_ROOT\"\nLOGFILE=\"$LOG_ROOT/session_$(date +%Y%m%d_%H%M%S).log\"\n\nstart_logging() {\n  exec > >(tee -a \"$LOGFILE\") 2>&1\n  echo \"=== Session Start: $(date) | User: $USER | Target: ${TARGET:-unset} ===\"\n}\n\nannotate() { echo \"\\n### [$(date +%H:%M:%S)] NOTE: $* ###\\n\" | tee -a \"$LOGFILE\"; }\nalias note=annotate\nstart_logging"
        },
        "review": {
          "status": "Partial verification",
          "note": "Redirection/process substitution do not establish capture of all terminal I/O; stdin, terminal behavior, errors and asynchronous completion are separate. Existing script not executed.",
          "sources": [
            {
              "name": "redirection",
              "url": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
            },
            {
              "name": "expansion",
              "url": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
            }
          ]
        }
      },
      {
        "heading": "Markdown Report Generator",
        "code": {
          "lang": "zsh",
          "text": "gen_report() {\n  local scan_dir=\"$1\" out=\"${2:-report.md}\"\n  {\n    echo \"# Penetration Test Report\"\n    echo \"**Date:** $(date +%Y-%m-%d) | **Operator:** $USER\"\n    echo \"\"\n    echo \"## Hosts Discovered\"\n    echo '\\`\\`\\`'\n    cat \"$scan_dir/live_hosts.txt\" 2>/dev/null || echo \"none\"\n    echo '\\`\\`\\`'\n    echo \"## Open Services\"\n    find \"$scan_dir\" -name \"services.txt\" -exec cat {} \\;\n  } > \"$out\"\n  echo \"[+] Report: $out\"\n}"
        },
        "review": {
          "status": "Partial verification",
          "note": "Report generation is a formatting concept; correctness, encoding, missing input, redaction and output integrity require local fixtures. Existing operational context not verified.",
          "sources": [
            {
              "name": "grammar",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
            },
            {
              "name": "redirection",
              "url": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "Local synthetic logs, explicit data ownership and permission; no engagement data used."
  },
  {
    "id": "toolkit-arch",
    "level": 6,
    "branch": "pentest",
    "title": "Toolkit Architecture",
    "description": "Shared libraries, dispatcher pattern, professional toolkit structure.",
    "tags": [
      "architecture",
      "library",
      "toolkit"
    ],
    "intro": "A professional toolkit is not a collection of scripts — it is a framework with shared libraries, a dispatch layer, and consistent I/O conventions.",
    "sections": [
      {
        "heading": "Directory Structure",
        "code": {
          "lang": "zsh",
          "text": "~/.pentools/\n├── bin/pt               # main dispatcher\n├── lib/\n│   ├── common.zsh       # colors, logging, assertions\n│   ├── network.zsh      # resolve, ping, port checks\n│   └── output.zsh       # json_out, table_out, report\n├── modules/\n│   ├── recon/dns.zsh\n│   ├── recon/http.zsh\n│   ├── scan/ports.zsh\n│   └── post/enum.zsh\n└── engagements/\n    └── 2025-client/\n        ├── scope.txt\n        ├── notes.md\n        └── evidence/"
        },
        "review": {
          "status": "Operational review not performed",
          "note": "Structural organization preserved; not an implementation or operational validation.",
          "sources": [
            {
              "name": "functions",
              "url": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
            }
          ]
        }
      },
      {
        "heading": "lib/common.zsh",
        "code": {
          "lang": "zsh",
          "text": "typeset -r C_RED=$'\\e[31m' C_GRN=$'\\e[32m'\ntypeset -r C_YLW=$'\\e[33m' C_RST=$'\\e[0m'\n\nlog_info() { print \"${C_GRN}[*]${C_RST} $*\"; }\nlog_warn() { print \"${C_YLW}[!]${C_RST} $*\" >&2; }\nlog_err()  { print \"${C_RED}[-]${C_RST} $*\" >&2; }\n\nrequire_tool() {\n  command -v \"$1\" &>/dev/null || {\n    log_err \"Required: $1\"; exit 1\n  }\n}\n\nts() { date +%Y%m%d_%H%M%S; }"
        },
        "review": {
          "status": "Operational review not performed",
          "note": "Shell scope concepts only; shared helper behavior not verified or enhanced.",
          "sources": [
            {
              "name": "functions",
              "url": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
            },
            {
              "name": "params",
              "url": "https://zsh.sourceforge.io/Doc/Release/Parameters.html"
            }
          ]
        }
      },
      {
        "heading": "Dispatcher (bin/pt)",
        "code": {
          "lang": "zsh",
          "text": "#!/usr/bin/env zsh\nTOOLKIT=\"${0:A:h:h}\"   # resolve root from symlink\nsource \"$TOOLKIT/lib/common.zsh\"\n\nzparseopts -D -E \\\n  t:=_t -target:=_t \\\n  v=_v  -verbose=_v \\\n  h=_h  -help=_h\n\n(( ${+_h[1]} )) && { usage; exit 0; }\n[[ -n ${_t[-1]:-} ]] && export TARGET=\"${_t[-1]}\"\n\nmodule=\"${1:?Usage: pt <module> <cmd>}\"\ncmd=\"${2:?Usage: pt <module> <cmd>}\"\nshift 2\n\nmod=\"$TOOLKIT/modules/${module}/${cmd}.zsh\"\n[[ -f $mod ]] || { log_err \"Unknown: pt $module $cmd\"; exit 1; }\nsource \"$mod\" && ${cmd//-/_} \"$@\""
        },
        "tip": "Path resolution depends on invocation and filesystem conditions. Historical security-specific dispatcher; operational behavior has not been verified.",
        "review": {
          "status": "Operational review not performed",
          "note": "Path modifiers are documented, but actual invocation and symbolic-link behavior are contextual. Existing security dispatcher not validated or improved.",
          "sources": [
            {
              "name": "expansion",
              "url": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
            },
            {
              "name": "grammar",
              "url": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "Existing architecture example only; source and path ownership prerequisites."
  },
  {
    "id": "zsh-modules",
    "level": 6,
    "branch": "engineering",
    "title": "Zsh Modules (zmodload)",
    "description": "zsh/net/tcp, zsh/datetime, zsh/mathfunc, zsh/stat, zsh/zutil.",
    "tags": [
      "zmodload",
      "modules",
      "tcp",
      "datetime"
    ],
    "intro": "Zsh ships with loadable modules that add capabilities normally requiring external tools. Invaluable in constrained environments.",
    "sections": [
      {
        "heading": "Available Modules",
        "table": {
          "headers": [
            "Module",
            "Adds capability"
          ],
          "rows": [
            [
              "zsh/net/tcp",
              "TCP stream I/O (module availability varies)"
            ],
            [
              "zsh/datetime",
              "strftime and fractional epoch seconds; precision varies"
            ],
            [
              "zsh/mathfunc",
              "sin, cos, log, sqrt — shell math"
            ],
            [
              "zsh/stat",
              "File stat without calling /usr/bin/stat"
            ],
            [
              "zsh/zutil",
              "zparseopts, zformat, zregexparse"
            ],
            [
              "zsh/pcre",
              "Perl-compatible regex (pcre_match)"
            ],
            [
              "zsh/zpty",
              "Pseudo-terminal control (expect-like)"
            ]
          ]
        },
        "review": {
          "status": "Partial verification",
          "note": "Module capability overview reviewed; installation and availability vary. TCP is a byte stream, not raw packet I/O. Individual module commands not executed.",
          "sources": [
            {
              "name": "modules",
              "url": "https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html"
            }
          ]
        }
      },
      {
        "heading": "zsh/net/tcp — TCP Without netcat",
        "code": {
          "lang": "zsh",
          "text": "zmodload zsh/net/tcp\n\nztcp example.com 80\nlocal fd=$REPLY\n\nprint -u $fd \"GET / HTTP/1.0\\r\\nHost: example.com\\r\\n\\r\\n\"\n\nlocal line\nwhile IFS= read -r -u $fd line; do\n  echo \"$line\"\ndone\n\nztcp -c $fd   # close connection"
        },
        "tip": "Historical network example; module availability depends on the Zsh build and environment. Not operationally verified.",
        "review": {
          "status": "Operational review not performed",
          "note": "Existing network example preserved. Availability in restricted environments is not guaranteed; network workflow not verified or enhanced.",
          "sources": [
            {
              "name": "modules",
              "url": "https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html"
            }
          ]
        }
      },
      {
        "heading": "zsh/datetime — High-Resolution Timing",
        "code": {
          "lang": "zsh",
          "text": "zmodload zsh/datetime\n\nstrftime \"%Y-%m-%d %H:%M:%S\" $EPOCHSECONDS\n\n# Time a command precisely\nlocal t0=$EPOCHREALTIME\nnmap -sn 192.168.1.0/24 &>/dev/null\nprintf \"Scan took %.2f seconds\\n\" $(( EPOCHREALTIME - t0 ))"
        },
        "review": {
          "status": "Correction applied; runtime checks open",
          "note": "EPOCHREALTIME represents epoch seconds with fractional precision; actual precision depends on clock, floating-point and scheduling. Existing network timing example not run; use neutral local fixtures in future runtime verification.",
          "sources": [
            {
              "name": "modules",
              "url": "https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html"
            }
          ]
        }
      }
    ],
    "reviewPrerequisites": "Zsh build with installed modules; local neutral fixtures; no live network operations."
  }
];
