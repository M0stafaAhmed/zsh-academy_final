'use strict';
// Stable question order and answer indices; revised wording from Phase 2 ledger.
const QUIZZES = {
  "0": [
    {
      "q": "Which listed Zsh invocation is equivalent to `type ls`?",
      "opts": [
        "which ls",
        "type -a ls",
        "whence -v ls",
        "help ls"
      ],
      "ans": 2,
      "exp": "In Zsh, type ls is equivalent to whence -v ls; whence -v describes command resolution. type -a requests all occurrences.",
      "reviewStatus": "Correction applied; runtime checks open"
    },
    {
      "q": "What does `tail -f /var/log/auth.log` do?",
      "opts": [
        "Print the last 10 lines once",
        "Follow the file — print new lines as they appear",
        "Print the first 10 lines",
        "Search for auth errors"
      ],
      "ans": 1,
      "exp": "`tail -f` continuously streams new lines written to the file — essential for live log monitoring.",
      "reviewStatus": "Partial verification"
    },
    {
      "q": "Which command shows all files including hidden ones with details?",
      "opts": [
        "ls -l",
        "ls -la",
        "ls -h",
        "ls -r"
      ],
      "ans": 1,
      "exp": "`ls -la` combines `-l` (long format) and `-a` (all files, including dot-files).",
      "reviewStatus": "Partial verification"
    },
    {
      "q": "What does exit code 0 mean in Unix?",
      "opts": [
        "Error",
        "Success",
        "Permission denied",
        "Not found"
      ],
      "ans": 1,
      "exp": "Zero conventionally represents success; nonzero can indicate a false predicate, failure, or another command-defined outcome.",
      "reviewStatus": "Correction applied; runtime checks open"
    }
  ],
  "1": [
    {
      "q": "Which operator redirects BOTH stdout and stderr to a file?",
      "opts": [
        "2> file",
        "> file",
        "&> file",
        ">> file"
      ],
      "ans": 2,
      "exp": "`&>` is Zsh/Bash shorthand for redirecting both stdout (1) and stderr (2) to the same file.",
      "reviewStatus": "Documentation-supported concept"
    },
    {
      "q": "What does `diff <(ls dir1) <(ls dir2)` use?",
      "opts": [
        "Heredoc",
        "Process substitution",
        "Pipe",
        "Herestring"
      ],
      "ans": 1,
      "exp": "This is process substitution. It provides file-like access to command output; other forms may use temporary files, and lifetime depends on context.",
      "reviewStatus": "Correction applied; runtime checks open"
    },
    {
      "q": "What grep flag prints ONLY the matching part of a line?",
      "opts": [
        "-n",
        "-v",
        "-c",
        "-o"
      ],
      "ans": 2,
      "exp": "`grep -o` prints only the portion of the line that matched the pattern.",
      "reviewStatus": "Documentation-supported concept"
    },
    {
      "q": "Which awk invocation sums column 4 of every line?",
      "opts": [
        "awk '{sum += $4} END {print sum}'",
        "awk '{print $4}'",
        "awk -F4 '{sum}'",
        "awk 'NR==4 {sum}'"
      ],
      "ans": 0,
      "exp": "The END block runs after all input. Accumulating into `sum` during main block then printing in END is the canonical awk sum pattern.",
      "reviewStatus": "Partial verification"
    }
  ],
  "2": [
    {
      "q": "In Zsh, what index does the FIRST element of an array have?",
      "opts": [
        "0",
        "1",
        "-1",
        "It depends on the shell mode"
      ],
      "ans": 1,
      "exp": "Zsh arrays are 1-indexed by default (unlike Bash which is 0-indexed). This catches many Bash converts off guard.",
      "reviewStatus": "Documentation-supported concept"
    },
    {
      "q": "What does `${path##*/}` return when path='/home/user/file.txt'?",
      "opts": [
        "/home/user",
        "file.txt",
        "/home/user/file",
        "file"
      ],
      "ans": 1,
      "exp": "The longest prefix matching */ is removed, giving file.txt for this input. This is not a universal replacement for basename.",
      "reviewStatus": "Correction applied; runtime checks open"
    },
    {
      "q": "Which Zsh conditional supports regex matching with `=~`?",
      "opts": [
        "[ ]",
        "test",
        "[[ ]]",
        "(( ))"
      ],
      "ans": 2,
      "exp": "`[[ ]]` is the Zsh/Bash compound test that supports `=~` for regex, `==` for glob, and `&&`/`||` without escaping.",
      "reviewStatus": "Documentation-supported concept"
    },
    {
      "q": "What is the correct way to read a file line by line safely (handles spaces)?",
      "opts": [
        "for line in $(cat file); do ...",
        "while IFS= read -r line; do ... done < file",
        "cat file | for line in; do ...",
        "read file | while line; do ..."
      ],
      "ans": 1,
      "exp": "`while IFS= read -r line` is the safe pattern. `IFS=` prevents trimming, `-r` prevents backslash interpretation.",
      "reviewStatus": "Partial verification"
    }
  ],
  "3": [
    {
      "q": "What is the Zsh-only loop that runs a block exactly N times?",
      "opts": [
        "loop N { }",
        "repeat N { }",
        "times N do",
        "for i in N; do"
      ],
      "ans": 1,
      "exp": "`repeat N { command }` is unique to Zsh. It runs the block exactly N times with no counter variable needed.",
      "reviewStatus": "Documentation-supported concept"
    },
    {
      "q": "Which glob qualifier selects only regular files (not dirs or symlinks)?",
      "opts": [
        "*(/)",
        "*(f)",
        "*(.)",
        "*(@)"
      ],
      "ans": 2,
      "exp": "`*(.)` selects regular files only. `*(/)` = directories, `*(@)` = symlinks.",
      "reviewStatus": "Documentation-supported concept"
    },
    {
      "q": "What does `setopt PIPE_FAIL` change?",
      "opts": [
        "Pipes always succeed regardless of errors",
        "The pipe exits with the status of the last command only",
        "The pipe fails if ANY command in it fails",
        "Pipes run in the background automatically"
      ],
      "ans": 2,
      "exp": "By default, a pipeline's exit status is the last command's status. PIPE_FAIL makes the pipeline fail if any segment fails.",
      "reviewStatus": "Documentation-supported concept"
    },
    {
      "q": "Which keyword declares a dynamically scoped local parameter in a Zsh function?",
      "opts": [
        "private",
        "local",
        "readonly",
        "scoped"
      ],
      "ans": 1,
      "exp": "local declares a function-local binding that can be visible to called functions. Its scope ends when the function returns.",
      "reviewStatus": "Correction applied; runtime checks open"
    }
  ],
  "4": [
    {
      "q": "What ZLE variable contains the full current command line text?",
      "opts": [
        "$LINE",
        "$BUFFER",
        "$CMD",
        "$PROMPT"
      ],
      "ans": 1,
      "exp": "`$BUFFER` is the ZLE variable containing the full text of the current command line. Widgets modify it directly.",
      "reviewStatus": "Documentation-supported concept"
    },
    {
      "q": "Which setopt option scopes traps to their enclosing function?",
      "opts": [
        "TRAP_SCOPE",
        "LOCAL_TRAPS",
        "FUNCTION_TRAPS",
        "ERR_SCOPE"
      ],
      "ans": 1,
      "exp": "`setopt LOCAL_TRAPS` causes traps set inside a function to be restored to their outer values when the function returns.",
      "reviewStatus": "Documentation-supported concept"
    },
    {
      "q": "What does `zparseopts` do compared to `getopts`?",
      "opts": [
        "They are identical",
        "zparseopts only handles short flags",
        "zparseopts handles both short and long options natively",
        "zparseopts is slower but more portable"
      ],
      "ans": 2,
      "exp": "`zparseopts` is Zsh-specific and handles `-s`, `--long`, required args, and optional args natively. `getopts` only handles short POSIX flags.",
      "reviewStatus": "Documentation-supported concept"
    },
    {
      "q": "What does the `(f)` parameter flag do in `${(f)var}`?",
      "opts": [
        "Forces float conversion",
        "Splits value on newlines into an array",
        "Makes the variable readonly",
        "Applies file expansion"
      ],
      "ans": 1,
      "exp": "The (f) flag requests newline splitting. Empty elements and trailing newlines need explicit consideration, especially with command substitution.",
      "reviewStatus": "Correction applied; runtime checks open"
    }
  ],
  "5": [
    {
      "q": "What is the advantage of two-stage port scanning over scanning all ports with -sV directly?",
      "opts": [
        "No advantage — two-stage is slower",
        "Stage 1 finds open ports fast; Stage 2 runs expensive -sV only on open ports",
        "Two-stage avoids firewall detection completely",
        "It scans UDP and TCP simultaneously"
      ],
      "ans": 1,
      "exp": "Running -sV (version detection) on all 65535 ports is extremely slow. A fast first pass with --min-rate finds open ports, then -sV only on those.",
      "reviewStatus": "Operational review not performed"
    },
    {
      "q": "In the bulk scanner, why wait every N background jobs instead of all at once?",
      "opts": [
        "Zsh cannot wait for more than 5 jobs",
        "To prevent flooding the network and exhausting system resources",
        "Background jobs cannot be tracked otherwise",
        "Each job must finish before the next starts"
      ],
      "ans": 1,
      "exp": "Batching wait() calls limits the maximum number of concurrent scanners, preventing network flooding and file descriptor exhaustion.",
      "reviewStatus": "Operational review not performed"
    },
    {
      "q": "Which listed example redirects the shell's standard output and standard error to a log while retaining visible output?",
      "opts": [
        "exec > log.txt",
        "exec > >(tee -a log.txt) 2>&1",
        "script log.txt",
        "cmd | tee log.txt"
      ],
      "ans": 1,
      "exp": "The selected example concerns standard output and standard error. It is not a complete terminal recording or a guarantee of capture, ordering or durability.",
      "reviewStatus": "Correction applied; runtime checks open"
    },
    {
      "q": "What does `dig axfr domain.com @ns1.domain.com` attempt?",
      "opts": [
        "A regular DNS A record lookup",
        "DNS zone transfer — copying all records from a nameserver",
        "Reverse DNS lookup",
        "DNSSEC validation"
      ],
      "ans": 1,
      "exp": "AXFR is the DNS zone transfer request. If the nameserver allows it, you receive ALL DNS records for the domain — a major information disclosure.",
      "reviewStatus": "Operational review not performed"
    }
  ],
  "6": [
    {
      "q": "What does `${0:A:h:h}` resolve to in a Zsh script?",
      "opts": [
        "The script filename without extension",
        "The script's directory",
        "Two directory levels above the script's resolved absolute path",
        "The home directory"
      ],
      "ans": 2,
      "exp": "`${0:A}` resolves symlinks to absolute path. `:h` is dirname (one level up). `:h:h` goes up two levels — useful for resolving toolkit root.",
      "reviewStatus": "Partial verification"
    },
    {
      "q": "Which listed Zsh module is associated with TCP byte-stream I/O?",
      "opts": [
        "zsh/socket",
        "zsh/net/tcp",
        "zsh/io",
        "zsh/connect"
      ],
      "ans": 1,
      "exp": "TCP is a byte-stream protocol, not raw packet I/O. Module availability depends on the installed Zsh build.",
      "reviewStatus": "Correction applied; runtime checks open"
    },
    {
      "q": "In a modular toolkit, what is the main advantage of a dispatcher pattern (bin/pt)?",
      "opts": [
        "It makes all modules faster",
        "Single entry point: common flag parsing, env setup, and module dispatch in one place",
        "It encrypts module code automatically",
        "It allows modules to run in parallel automatically"
      ],
      "ans": 1,
      "exp": "A dispatcher handles global concerns (auth, env, flag parsing) once, then routes to modules. Modules stay focused on their task.",
      "reviewStatus": "Operational review not performed"
    },
    {
      "q": "Which autoload option suppresses alias expansion when loading a function?",
      "opts": [
        "-U (suppress alias expansion)",
        "-z (zsh mode)",
        "-k (ksh mode)",
        "-p (protect)"
      ],
      "ans": 0,
      "exp": "-U suppresses alias expansion during loading. It does not prevent function-name collisions.",
      "reviewStatus": "Correction applied; runtime checks open"
    }
  ]
};
