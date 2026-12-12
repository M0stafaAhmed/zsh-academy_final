'use strict';
const QUESTION_POOLS = [
  [
    {
      "id": "L0-P01",
      "topicId": "terminal-basics",
      "q": "Which command displays the working directory?",
      "opts": [
        "pwd",
        "cd",
        "mkdir",
        "ls"
      ],
      "ans": 0,
      "exp": "pwd reports the current working directory.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    },
    {
      "id": "L0-P02",
      "topicId": "terminal-basics",
      "q": "What does cd .. select?",
      "opts": [
        "The parent directory",
        "The home directory",
        "The root directory",
        "The previous directory"
      ],
      "ans": 0,
      "exp": ".. names the parent directory.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    },
    {
      "id": "L0-P03",
      "topicId": "terminal-basics",
      "q": "What does touch do to an existing regular file by default?",
      "opts": [
        "Updates timestamps",
        "Truncates contents",
        "Changes ownership",
        "Renames the file"
      ],
      "ans": 0,
      "exp": "touch updates access and modification times without truncating the file.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    },
    {
      "id": "L0-P04",
      "topicId": "terminal-basics",
      "q": "Which ls option includes dot-prefixed names?",
      "opts": [
        "-a",
        "-l",
        "-h",
        "-r"
      ],
      "ans": 0,
      "exp": "-a includes names starting with a dot.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    },
    {
      "id": "L0-P05",
      "topicId": "terminal-basics",
      "q": "A file contains a newline followed by an unterminated record. What does wc -l count?",
      "opts": [
        "1",
        "2",
        "0",
        "3"
      ],
      "ans": 0,
      "exp": "wc -l counts newline characters, not logical records.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    },
    {
      "id": "L0-P06",
      "topicId": "terminal-basics",
      "q": "Which path refers to the current directory?",
      "opts": [
        ".",
        "..",
        "/",
        "~"
      ],
      "ans": 0,
      "exp": "A single dot refers to the current directory.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    },
    {
      "id": "L0-P07",
      "topicId": "terminal-basics",
      "q": "Which command changes the shell working directory?",
      "opts": [
        "cd",
        "pwd",
        "ls",
        "cat"
      ],
      "ans": 0,
      "exp": "cd changes the current shell directory.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    },
    {
      "id": "L0-P08",
      "topicId": "terminal-basics",
      "q": "What does mkdir create?",
      "opts": [
        "A directory",
        "A regular file",
        "A symbolic link",
        "A process"
      ],
      "ans": 0,
      "exp": "mkdir creates directories.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    },
    {
      "id": "L0-P09",
      "topicId": "terminal-basics",
      "q": "Which command displays the first lines of a file?",
      "opts": [
        "head",
        "tail",
        "wc",
        "sort"
      ],
      "ans": 0,
      "exp": "head selects the beginning of input.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    },
    {
      "id": "L0-P10",
      "topicId": "terminal-basics",
      "q": "Which command displays a command manual when installed?",
      "opts": [
        "man",
        "pwd",
        "touch",
        "mkdir"
      ],
      "ans": 0,
      "exp": "man displays manual pages.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    },
    {
      "id": "L0-P11",
      "topicId": "terminal-basics",
      "q": "What does a relative pathname depend on?",
      "opts": [
        "The current working directory",
        "The login shell version",
        "The current time",
        "The process exit code"
      ],
      "ans": 0,
      "exp": "Relative paths are resolved from the current working directory.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    },
    {
      "id": "L0-P12",
      "topicId": "terminal-basics",
      "q": "What does ls -l request?",
      "opts": [
        "Long listing format",
        "Only hidden entries",
        "Recursive traversal",
        "Reverse ordering"
      ],
      "ans": 0,
      "exp": "-l displays the long listing format.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    },
    {
      "id": "L0-P13",
      "topicId": "terminal-basics",
      "q": "Which command copies a regular file?",
      "opts": [
        "cp",
        "mv",
        "cd",
        "pwd"
      ],
      "ans": 0,
      "exp": "cp copies file contents to a destination.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    },
    {
      "id": "L0-P14",
      "topicId": "terminal-basics",
      "q": "What is the conventional meaning of status zero?",
      "opts": [
        "Success",
        "Permission denied",
        "File missing",
        "Interrupted"
      ],
      "ans": 0,
      "exp": "Zero conventionally denotes successful completion.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    },
    {
      "id": "L0-P15",
      "topicId": "terminal-basics",
      "q": "What should happen before trying a destructive file example?",
      "opts": [
        "Use a disposable fixture",
        "Run as root",
        "Use the home directory",
        "Disable confirmation globally"
      ],
      "ans": 0,
      "exp": "A disposable fixture limits unintended changes.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    }
  ],
  [
    {
      "id": "L1-P01",
      "topicId": "pipes-redirects",
      "q": "What is standard output's conventional descriptor?",
      "opts": [
        "1",
        "0",
        "2",
        "3"
      ],
      "ans": 0,
      "exp": "Descriptor 1 is standard output.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
    },
    {
      "id": "L1-P02",
      "topicId": "pipes-redirects",
      "q": "What is standard input's conventional descriptor?",
      "opts": [
        "0",
        "1",
        "2",
        "3"
      ],
      "ans": 0,
      "exp": "Descriptor 0 is standard input.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
    },
    {
      "id": "L1-P03",
      "topicId": "pipes-redirects",
      "q": "What is standard error's conventional descriptor?",
      "opts": [
        "2",
        "0",
        "1",
        "3"
      ],
      "ans": 0,
      "exp": "Descriptor 2 is standard error.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
    },
    {
      "id": "L1-P04",
      "topicId": "pipes-redirects",
      "q": "Which operator normally appends standard output to a file?",
      "opts": [
        ">>",
        ">",
        "<",
        "|"
      ],
      "ans": 0,
      "exp": "Double greater-than appends rather than replacing content.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
    },
    {
      "id": "L1-P05",
      "topicId": "pipes-redirects",
      "q": "What does a here-string supply to stdin?",
      "opts": [
        "A string with a trailing newline",
        "A filename to open",
        "An exit status",
        "A directory listing"
      ],
      "ans": 0,
      "exp": "Zsh here-strings supply expanded text followed by a newline.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
    },
    {
      "id": "L1-P06",
      "topicId": "pipes-redirects",
      "q": "What does a pipe connect by default?",
      "opts": [
        "Output of one command to input of another",
        "Both commands' working directories",
        "Input of both commands to a file",
        "Both commands' exit statuses"
      ],
      "ans": 0,
      "exp": "A normal pipe connects standard output to standard input.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
    },
    {
      "id": "L1-P07",
      "topicId": "pipes-redirects",
      "q": "Which operator redirects input from a file?",
      "opts": [
        "<",
        ">",
        ">>",
        "2>"
      ],
      "ans": 0,
      "exp": "Less-than opens a file for input.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
    },
    {
      "id": "L1-P08",
      "topicId": "pipes-redirects",
      "q": "Can process substitution use temporary files?",
      "opts": [
        "Yes, depending on the form",
        "Never",
        "Only for directories",
        "Only when a command fails"
      ],
      "ans": 0,
      "exp": "Implementation and lifetime vary by substitution form.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
    },
    {
      "id": "L1-P09",
      "topicId": "text-tools",
      "q": "What does uniq compare by default?",
      "opts": [
        "Adjacent records",
        "All records regardless of position",
        "File permissions",
        "Only the first field"
      ],
      "ans": 0,
      "exp": "uniq collapses adjacent repeated lines.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
    },
    {
      "id": "L1-P10",
      "topicId": "text-tools",
      "q": "What does grep -c count?",
      "opts": [
        "Matching lines",
        "All matching substrings",
        "Input bytes",
        "Input files"
      ],
      "ans": 0,
      "exp": "-c counts matching lines per input file.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
    },
    {
      "id": "L1-P11",
      "topicId": "text-tools",
      "q": "What does grep -v select?",
      "opts": [
        "Nonmatching lines",
        "Only matched substrings",
        "Only empty lines",
        "Only filenames"
      ],
      "ans": 0,
      "exp": "-v inverts the match.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
    },
    {
      "id": "L1-P12",
      "topicId": "text-tools",
      "q": "What does sort -n compare?",
      "opts": [
        "Numeric values",
        "Modification times",
        "Line lengths",
        "File permissions"
      ],
      "ans": 0,
      "exp": "-n uses numeric comparison.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
    },
    {
      "id": "L1-P13",
      "topicId": "text-tools",
      "q": "Does sed substitution without an in-place option normally rewrite the input file?",
      "opts": [
        "No, it writes transformed output",
        "Yes, always",
        "Only if the file is empty",
        "Only when there are multiple matches"
      ],
      "ans": 0,
      "exp": "Ordinary sed output goes to stdout.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
    },
    {
      "id": "L1-P14",
      "topicId": "text-tools",
      "q": "Is a simple comma field separator a full quoted CSV parser?",
      "opts": [
        "No",
        "Yes",
        "Only for empty fields",
        "Only with numeric columns"
      ],
      "ans": 0,
      "exp": "Quoted CSV has escaping and quoting rules beyond simple splitting.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
    },
    {
      "id": "L1-P15",
      "topicId": "text-tools",
      "q": "What can influence default lexical sorting?",
      "opts": [
        "Locale",
        "Current directory name only",
        "Exit status",
        "File permissions"
      ],
      "ans": 0,
      "exp": "Collation depends on locale.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
    }
  ],
  [
    {
      "id": "L2-P01",
      "topicId": "variables",
      "q": "In native Zsh, what index selects the first indexed-array element?",
      "opts": [
        "1",
        "0",
        "-1",
        "2"
      ],
      "ans": 0,
      "exp": "Native Zsh arrays start at one; options and emulation may change this.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Parameters.html"
    },
    {
      "id": "L2-P02",
      "topicId": "variables",
      "q": "What does a negative index -1 select in a nonempty native array?",
      "opts": [
        "Last element",
        "First element",
        "Array length",
        "All elements"
      ],
      "ans": 0,
      "exp": "Negative subscripts count from the end.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Parameters.html"
    },
    {
      "id": "L2-P03",
      "topicId": "variables",
      "q": "What does ${name:-fallback} use when name is empty?",
      "opts": [
        "fallback",
        "An empty string",
        "name",
        "An error status"
      ],
      "ans": 0,
      "exp": "The colon form uses the default for unset or empty values.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Parameters.html"
    },
    {
      "id": "L2-P04",
      "topicId": "variables",
      "q": "What does typeset -r declare?",
      "opts": [
        "A readonly parameter",
        "An array only",
        "An exported parameter only",
        "A float only"
      ],
      "ans": 0,
      "exp": "The -r attribute makes a parameter readonly.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Parameters.html"
    },
    {
      "id": "L2-P05",
      "topicId": "variables",
      "q": "What does typeset -A declare?",
      "opts": [
        "An associative array",
        "An integer",
        "An indexed array",
        "A readonly scalar"
      ],
      "ans": 0,
      "exp": "Associative arrays use keys.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Parameters.html"
    },
    {
      "id": "L2-P06",
      "topicId": "variables",
      "q": "What does ${(U)name} request?",
      "opts": [
        "Uppercase expansion",
        "Lowercase expansion",
        "Numeric sorting",
        "Newline splitting"
      ],
      "ans": 0,
      "exp": "The U flag uppercases the expansion.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Parameters.html"
    },
    {
      "id": "L2-P07",
      "topicId": "conditionals",
      "q": "What does [[ -d path ]] test?",
      "opts": [
        "Directory existence/type",
        "Regular file type",
        "Nonempty string",
        "Numeric equality"
      ],
      "ans": 0,
      "exp": "-d tests whether the path names a directory.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Conditional-Expressions.html"
    },
    {
      "id": "L2-P08",
      "topicId": "conditionals",
      "q": "What does [[ -z $name ]] test?",
      "opts": [
        "Empty string",
        "Nonempty string",
        "Directory type",
        "Integer type"
      ],
      "ans": 0,
      "exp": "-z tests zero string length.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Conditional-Expressions.html"
    },
    {
      "id": "L2-P09",
      "topicId": "conditionals",
      "q": "Which compound command evaluates arithmetic truth?",
      "opts": [
        "(( ... ))",
        "case ... esac",
        "{ ... }",
        "( ... )"
      ],
      "ans": 0,
      "exp": "Arithmetic evaluation returns success for a nonzero result.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Conditional-Expressions.html"
    },
    {
      "id": "L2-P10",
      "topicId": "conditionals",
      "q": "Does a dotted numeric shape check prove every address component is valid?",
      "opts": [
        "No",
        "Yes",
        "Only on Zsh",
        "Only with four components"
      ],
      "ans": 0,
      "exp": "Shape alone does not establish valid component ranges.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Conditional-Expressions.html"
    },
    {
      "id": "L2-P11",
      "topicId": "loops",
      "q": "What does repeat 3 do for a normally completing body?",
      "opts": [
        "Runs the body three times",
        "Runs forever",
        "Runs until failure only",
        "Runs once"
      ],
      "ans": 0,
      "exp": "repeat provides a fixed iteration count.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
    },
    {
      "id": "L2-P12",
      "topicId": "loops",
      "q": "What does until do?",
      "opts": [
        "Runs while its condition is unsuccessful",
        "Runs while its condition succeeds",
        "Runs exactly once",
        "Runs only after a signal"
      ],
      "ans": 0,
      "exp": "until continues until the condition succeeds.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
    },
    {
      "id": "L2-P13",
      "topicId": "loops",
      "q": "What does while do?",
      "opts": [
        "Runs while its condition succeeds",
        "Runs until its condition succeeds",
        "Runs exactly twice",
        "Always runs at least once"
      ],
      "ans": 0,
      "exp": "while checks its condition before executing the body.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
    },
    {
      "id": "L2-P14",
      "topicId": "loops",
      "q": "What does read -r preserve?",
      "opts": [
        "Backslashes",
        "Exit status of prior commands",
        "File timestamps",
        "Array indices"
      ],
      "ans": 0,
      "exp": "-r disables backslash interpretation by read.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
    },
    {
      "id": "L2-P15",
      "topicId": "variables",
      "q": "Does native Zsh normally split an unquoted scalar on whitespace?",
      "opts": [
        "No",
        "Yes, always",
        "Only if it contains two words",
        "Only if it is exported"
      ],
      "ans": 0,
      "exp": "Native Zsh does not enable SH_WORD_SPLIT by default.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Parameters.html"
    }
  ],
  [
    {
      "id": "L3-P01",
      "topicId": "functions",
      "q": "What is a function return status distinct from?",
      "opts": [
        "Its stdout text",
        "Its numeric status",
        "Its function name",
        "Its call stack"
      ],
      "ans": 0,
      "exp": "Return status and printed output are separate interfaces.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
    },
    {
      "id": "L3-P02",
      "topicId": "functions",
      "q": "What does local establish in Zsh?",
      "opts": [
        "A dynamically scoped parameter",
        "A lexical private variable",
        "A global export",
        "A permanent alias"
      ],
      "ans": 0,
      "exp": "Called functions can see dynamically scoped locals.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
    },
    {
      "id": "L3-P03",
      "topicId": "functions",
      "q": "What does autoload -U suppress?",
      "opts": [
        "Alias expansion during loading",
        "All function calls",
        "Parameter expansion",
        "Filename generation"
      ],
      "ans": 0,
      "exp": "-U suppresses alias expansion when loading the function.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
    },
    {
      "id": "L3-P04",
      "topicId": "functions",
      "q": "Where does autoload search for definitions?",
      "opts": [
        "fpath",
        "PATH only",
        "PWD only",
        "HOME only"
      ],
      "ans": 0,
      "exp": "fpath lists directories searched for autoloadable functions.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
    },
    {
      "id": "L3-P05",
      "topicId": "functions",
      "q": "When does a local binding ordinarily end?",
      "opts": [
        "When its function returns",
        "When the first command runs",
        "When stdout closes",
        "When the next alias expands"
      ],
      "ans": 0,
      "exp": "The binding is restored or disappears at function return.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
    },
    {
      "id": "L3-P06",
      "topicId": "glob-patterns",
      "q": "Which qualifier denotes regular files?",
      "opts": [
        "(.)",
        "(/)",
        "(@)",
        "(x)"
      ],
      "ans": 0,
      "exp": "The dot qualifier selects regular files.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
    },
    {
      "id": "L3-P07",
      "topicId": "glob-patterns",
      "q": "Which qualifier denotes directories?",
      "opts": [
        "(/)",
        "(.)",
        "(@)",
        "(x)"
      ],
      "ans": 0,
      "exp": "The slash qualifier selects directories.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
    },
    {
      "id": "L3-P08",
      "topicId": "glob-patterns",
      "q": "Which qualifier denotes symbolic links?",
      "opts": [
        "(@)",
        "(.)",
        "(/)",
        "(x)"
      ],
      "ans": 0,
      "exp": "The at-sign qualifier selects symbolic links.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
    },
    {
      "id": "L3-P09",
      "topicId": "glob-patterns",
      "q": "Which option enables ksh-style glob syntax?",
      "opts": [
        "KSH_GLOB",
        "PIPE_FAIL",
        "NO_UNSET",
        "LOCAL_TRAPS"
      ],
      "ans": 0,
      "exp": "KSH_GLOB enables ksh-style glob operators.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
    },
    {
      "id": "L3-P10",
      "topicId": "glob-patterns",
      "q": "Is a glob's ordering guaranteed to be preserved by every consuming command?",
      "opts": [
        "No",
        "Yes",
        "Only for regular files",
        "Only for directories"
      ],
      "ans": 0,
      "exp": "A consumer can reorder its arguments or output.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
    },
    {
      "id": "L3-P11",
      "topicId": "setopt",
      "q": "What does NULL_GLOB change for unmatched patterns?",
      "opts": [
        "Removes the unmatched pattern",
        "Creates a file",
        "Returns a directory",
        "Enables case-insensitive matching"
      ],
      "ans": 0,
      "exp": "NULL_GLOB removes unmatched filename-generation patterns.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Options.html"
    },
    {
      "id": "L3-P12",
      "topicId": "setopt",
      "q": "What does PIPE_FAIL change?",
      "opts": [
        "Pipeline exit status",
        "Filename sorting",
        "Prompt rendering",
        "Array indexing"
      ],
      "ans": 0,
      "exp": "The option affects the status of a pipeline with failed components.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Options.html"
    },
    {
      "id": "L3-P13",
      "topicId": "setopt",
      "q": "Does ERR_EXIT apply without exceptions?",
      "opts": [
        "No",
        "Yes",
        "Only if a pipeline exists",
        "Only if a file exists"
      ],
      "ans": 0,
      "exp": "Conditional contexts and other documented exceptions exist.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Options.html"
    },
    {
      "id": "L3-P14",
      "topicId": "setopt",
      "q": "When should an explicit emulation reset precede custom options?",
      "opts": [
        "Before setting those options",
        "After every command",
        "Only after a failure",
        "After reading a file"
      ],
      "ans": 0,
      "exp": "Resetting later may undo selected options.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Options.html"
    },
    {
      "id": "L3-P15",
      "topicId": "setopt",
      "q": "Which option reports an error on unset parameter use?",
      "opts": [
        "NO_UNSET",
        "AUTO_CD",
        "NULL_GLOB",
        "CORRECT"
      ],
      "ans": 0,
      "exp": "NO_UNSET changes handling of unset parameters.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Options.html"
    }
  ],
  [
    {
      "id": "L4-P01",
      "topicId": "zle",
      "q": "Which variable represents the full editing buffer?",
      "opts": [
        "BUFFER",
        "CURSOR",
        "WIDGET",
        "RBUFFER"
      ],
      "ans": 0,
      "exp": "BUFFER is the full ZLE command line.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Zsh-Line-Editor.html"
    },
    {
      "id": "L4-P02",
      "topicId": "zle",
      "q": "Which variable represents the cursor offset?",
      "opts": [
        "CURSOR",
        "BUFFER",
        "WIDGET",
        "LBUFFER"
      ],
      "ans": 0,
      "exp": "CURSOR is the position within the buffer.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Zsh-Line-Editor.html"
    },
    {
      "id": "L4-P03",
      "topicId": "zle",
      "q": "Which variable represents text to the left of the cursor?",
      "opts": [
        "LBUFFER",
        "RBUFFER",
        "WIDGET",
        "CURSOR"
      ],
      "ans": 0,
      "exp": "LBUFFER contains the left part of the editing buffer.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Zsh-Line-Editor.html"
    },
    {
      "id": "L4-P04",
      "topicId": "zle",
      "q": "Which variable represents text to the right of the cursor?",
      "opts": [
        "RBUFFER",
        "LBUFFER",
        "CURSOR",
        "WIDGET"
      ],
      "ans": 0,
      "exp": "RBUFFER contains the right part of the editing buffer.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Zsh-Line-Editor.html"
    },
    {
      "id": "L4-P05",
      "topicId": "zle",
      "q": "What is needed to test an interactive ZLE binding meaningfully?",
      "opts": [
        "An interactive terminal and known keymap",
        "A static HTML file",
        "A database",
        "A network service"
      ],
      "ans": 0,
      "exp": "Interactive widget behavior depends on the terminal and keymap.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Zsh-Line-Editor.html"
    },
    {
      "id": "L4-P06",
      "topicId": "completion-system",
      "q": "What does compinit initialize?",
      "opts": [
        "The completion system",
        "A numeric array",
        "The current directory",
        "The certificate state"
      ],
      "ans": 0,
      "exp": "compinit initializes the completion framework.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Completion-System.html"
    },
    {
      "id": "L4-P07",
      "topicId": "completion-system",
      "q": "What does zstyle configure in completion contexts?",
      "opts": [
        "Context-dependent styles",
        "File ownership",
        "Kernel scheduling",
        "Process IDs"
      ],
      "ans": 0,
      "exp": "Completion styles control behavior by context.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Completion-System.html"
    },
    {
      "id": "L4-P08",
      "topicId": "completion-system",
      "q": "Why should completion directories be trusted?",
      "opts": [
        "They may contain executable shell functions",
        "They only contain images",
        "They cannot affect the shell",
        "They are always read-only"
      ],
      "ans": 0,
      "exp": "Completion functions are shell code and can affect the session.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Completion-System.html"
    },
    {
      "id": "L4-P09",
      "topicId": "traps",
      "q": "Can EXIT cleanup be assumed for every termination path?",
      "opts": [
        "No",
        "Yes",
        "Only for arrays",
        "Only for empty files"
      ],
      "ans": 0,
      "exp": "Some termination paths bypass shell exit handling.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    },
    {
      "id": "L4-P10",
      "topicId": "traps",
      "q": "What should a cleanup routine know about each resource?",
      "opts": [
        "Whether this process owns it",
        "Its display color",
        "Its filename length only",
        "The system hostname only"
      ],
      "ans": 0,
      "exp": "Ownership helps avoid removing another process's resources.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    },
    {
      "id": "L4-P11",
      "topicId": "traps",
      "q": "Which test is essential for cleanup behavior?",
      "opts": [
        "An interrupted execution fixture",
        "A screenshot of syntax highlighting",
        "A filename count alone",
        "A successful run alone"
      ],
      "ans": 0,
      "exp": "Interruption exercises a distinct failure path.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html"
    },
    {
      "id": "L4-P12",
      "topicId": "advanced-expansion",
      "q": "What does the (f) flag request?",
      "opts": [
        "Newline splitting",
        "Uppercasing",
        "Joining with a comma",
        "Numeric sorting"
      ],
      "ans": 0,
      "exp": "The f flag splits text on newlines.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
    },
    {
      "id": "L4-P13",
      "topicId": "advanced-expansion",
      "q": "What does the (u) flag request?",
      "opts": [
        "Unique array elements",
        "Uppercase text",
        "Reverse sorting",
        "Shell emulation"
      ],
      "ans": 0,
      "exp": "The u flag removes duplicate elements.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
    },
    {
      "id": "L4-P14",
      "topicId": "advanced-expansion",
      "q": "What does the (j:,:) flag request?",
      "opts": [
        "Join with commas",
        "Split at commas",
        "Uppercase values",
        "Reverse array order"
      ],
      "ans": 0,
      "exp": "The j flag joins with the specified separator.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
    },
    {
      "id": "L4-P15",
      "topicId": "advanced-expansion",
      "q": "What can command substitution remove from its output?",
      "opts": [
        "Trailing newline characters",
        "All digits",
        "All spaces",
        "All letters"
      ],
      "ans": 0,
      "exp": "Command substitution removes trailing newlines.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Expansion.html"
    }
  ],
  [
    {
      "id": "L5-P01",
      "topicId": "recon-wrappers",
      "q": "In a local reporting function, what should a returned status communicate?",
      "opts": [
        "Whether its defined operation succeeded",
        "The printed report itself",
        "The user's identity",
        "The current time"
      ],
      "ans": 0,
      "exp": "Return status communicates success or failure, separately from output.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
    },
    {
      "id": "L5-P02",
      "topicId": "recon-wrappers",
      "q": "What makes a local fixture reproducible?",
      "opts": [
        "Known input and expected output",
        "A changing remote service",
        "An unspecified environment",
        "Random unrecorded inputs"
      ],
      "ans": 0,
      "exp": "Controlled fixtures allow comparison with a reference result.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
    },
    {
      "id": "L5-P03",
      "topicId": "recon-wrappers",
      "q": "What should happen when a required input is absent?",
      "opts": [
        "Report the missing prerequisite",
        "Invent an output",
        "Report success unconditionally",
        "Ignore every error"
      ],
      "ans": 0,
      "exp": "Explicit prerequisite failures prevent misleading results.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
    },
    {
      "id": "L5-P04",
      "topicId": "recon-wrappers",
      "q": "What should a report distinguish?",
      "opts": [
        "Observed data and inference",
        "Only font sizes",
        "Only file extensions",
        "Only line numbers"
      ],
      "ans": 0,
      "exp": "Observed evidence and interpretation are different claims.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
    },
    {
      "id": "L5-P05",
      "topicId": "recon-wrappers",
      "q": "What is a function contract?",
      "opts": [
        "Its defined inputs, outputs and failure behavior",
        "A screenshot of its editor",
        "Its indentation alone",
        "Its filename extension"
      ],
      "ans": 0,
      "exp": "A contract describes behavior at the interface.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
    },
    {
      "id": "L5-P06",
      "topicId": "port-scanning",
      "q": "For a neutral local task, what does a background job represent?",
      "opts": [
        "Work running independently of the foreground",
        "A completed certificate",
        "A directory type",
        "A string variable"
      ],
      "ans": 0,
      "exp": "Background execution is distinct from foreground waiting.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
    },
    {
      "id": "L5-P07",
      "topicId": "port-scanning",
      "q": "What does a successful job start prove?",
      "opts": [
        "The job started, not that it finished successfully",
        "All work completed",
        "All output was correct",
        "All errors were impossible"
      ],
      "ans": 0,
      "exp": "Startup and completion are different observations.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
    },
    {
      "id": "L5-P08",
      "topicId": "port-scanning",
      "q": "What should a failed local job contribute to a report?",
      "opts": [
        "Its actual failure status",
        "A fabricated success",
        "No record at all",
        "An invented duration"
      ],
      "ans": 0,
      "exp": "Failures are evidence and should remain visible.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
    },
    {
      "id": "L5-P09",
      "topicId": "port-scanning",
      "q": "Which resource claim requires measurement?",
      "opts": [
        "A claimed reduction in peak memory",
        "A file name",
        "The declared language",
        "The heading text"
      ],
      "ans": 0,
      "exp": "Resource usage needs measured evidence.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
    },
    {
      "id": "L5-P10",
      "topicId": "port-scanning",
      "q": "What makes a timing comparison fair?",
      "opts": [
        "Same workload and environment",
        "Different inputs every time",
        "Only the fastest sample",
        "No record of conditions"
      ],
      "ans": 0,
      "exp": "Matched conditions help isolate the change.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html"
    },
    {
      "id": "L5-P11",
      "topicId": "evidence-reporting",
      "q": "Which conventional descriptor carries standard error?",
      "opts": [
        "2",
        "0",
        "1",
        "3"
      ],
      "ans": 0,
      "exp": "Standard error is descriptor 2.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
    },
    {
      "id": "L5-P12",
      "topicId": "evidence-reporting",
      "q": "Does capturing stdout and stderr establish capture of all terminal activity?",
      "opts": [
        "No",
        "Yes",
        "Only when the file is named log",
        "Only with a timestamp"
      ],
      "ans": 0,
      "exp": "Terminal input and other terminal behavior are separate.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
    },
    {
      "id": "L5-P13",
      "topicId": "evidence-reporting",
      "q": "What should a synthetic report include for a missing input?",
      "opts": [
        "An explicit missing-data status",
        "A guessed value",
        "A success assertion",
        "A blank success field"
      ],
      "ans": 0,
      "exp": "Missing evidence should not be presented as success.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
    },
    {
      "id": "L5-P14",
      "topicId": "evidence-reporting",
      "q": "Which property makes a report auditable?",
      "opts": [
        "Traceable sources and timestamps",
        "Decorative colors alone",
        "A long filename",
        "An unverified total"
      ],
      "ans": 0,
      "exp": "Provenance connects reported claims to evidence.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
    },
    {
      "id": "L5-P15",
      "topicId": "evidence-reporting",
      "q": "What should happen before sharing a log containing private data?",
      "opts": [
        "Review and redact sensitive content",
        "Publish the entire log",
        "Rename it only",
        "Delete all evidence"
      ],
      "ans": 0,
      "exp": "Review protects private data while retaining appropriate evidence.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Redirection.html"
    }
  ],
  [
    {
      "id": "L6-P01",
      "topicId": "toolkit-arch",
      "q": "What is an interface contract?",
      "opts": [
        "Defined inputs, outputs and errors",
        "A file color",
        "A font choice",
        "A timestamp alone"
      ],
      "ans": 0,
      "exp": "An interface contract establishes expected behavior between components.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
    },
    {
      "id": "L6-P02",
      "topicId": "toolkit-arch",
      "q": "What should a module test use as its oracle?",
      "opts": [
        "An independently determined expected result",
        "The same function's output",
        "A random value",
        "A screenshot alone"
      ],
      "ans": 0,
      "exp": "Independent expectations avoid circular testing.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
    },
    {
      "id": "L6-P03",
      "topicId": "toolkit-arch",
      "q": "What should a versioned change preserve when promised?",
      "opts": [
        "Existing public interfaces",
        "Every internal variable name",
        "Every whitespace character",
        "Every comment position"
      ],
      "ans": 0,
      "exp": "Compatibility concerns externally observable contracts.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
    },
    {
      "id": "L6-P04",
      "topicId": "toolkit-arch",
      "q": "Why preserve an original snapshot?",
      "opts": [
        "To compare and roll back changes",
        "To avoid any testing",
        "To create a new dependency",
        "To hide modifications"
      ],
      "ans": 0,
      "exp": "Snapshots support traceability and rollback.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
    },
    {
      "id": "L6-P05",
      "topicId": "toolkit-arch",
      "q": "What should a failure path return?",
      "opts": [
        "A defined failure outcome",
        "An invented success",
        "An unrelated value",
        "No documented behavior"
      ],
      "ans": 0,
      "exp": "Defined failures make callers and tests reliable.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
    },
    {
      "id": "L6-P06",
      "topicId": "toolkit-arch",
      "q": "Which check demonstrates local component integration?",
      "opts": [
        "A representative input-to-output test",
        "Only counting source files",
        "Only reading a heading",
        "Only a screenshot of a directory"
      ],
      "ans": 0,
      "exp": "Integration tests exercise the interface between components.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
    },
    {
      "id": "L6-P07",
      "topicId": "toolkit-arch",
      "q": "What is the purpose of a stable identifier?",
      "opts": [
        "Reference the same entity across revisions",
        "Guarantee faster code",
        "Encrypt the entity",
        "Replace documentation"
      ],
      "ans": 0,
      "exp": "Stable IDs preserve references across changes.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html"
    },
    {
      "id": "L6-P08",
      "topicId": "zsh-modules",
      "q": "What does zmodload manage?",
      "opts": [
        "Zsh modules",
        "External package repositories",
        "File permissions",
        "Desktop themes"
      ],
      "ans": 0,
      "exp": "zmodload manages built-in or dynamically loadable shell modules.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html"
    },
    {
      "id": "L6-P09",
      "topicId": "zsh-modules",
      "q": "Is every Zsh module available in every installation?",
      "opts": [
        "No",
        "Yes",
        "Only if the terminal is open",
        "Only if the prompt is colored"
      ],
      "ans": 0,
      "exp": "Module support depends on the build and installation.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html"
    },
    {
      "id": "L6-P10",
      "topicId": "zsh-modules",
      "q": "Which module provides date/time facilities?",
      "opts": [
        "zsh/datetime",
        "zsh/zle",
        "zsh/stat",
        "zsh/mathfunc"
      ],
      "ans": 0,
      "exp": "zsh/datetime supplies time-related parameters and functions.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html"
    },
    {
      "id": "L6-P11",
      "topicId": "zsh-modules",
      "q": "What does EPOCHREALTIME represent?",
      "opts": [
        "Fractional seconds since the epoch",
        "The current working directory",
        "A process identifier",
        "The shell version"
      ],
      "ans": 0,
      "exp": "EPOCHREALTIME is a fractional epoch-time parameter.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html"
    },
    {
      "id": "L6-P12",
      "topicId": "zsh-modules",
      "q": "Does a fractional time value guarantee microsecond measurement accuracy?",
      "opts": [
        "No",
        "Yes",
        "Only when printed with six digits",
        "Only if the clock is UTC"
      ],
      "ans": 0,
      "exp": "Clock precision, representation and scheduling affect accuracy.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html"
    },
    {
      "id": "L6-P13",
      "topicId": "zsh-modules",
      "q": "Which module provides mathematical functions?",
      "opts": [
        "zsh/mathfunc",
        "zsh/datetime",
        "zsh/zle",
        "zsh/stat"
      ],
      "ans": 0,
      "exp": "zsh/mathfunc provides math functions.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html"
    },
    {
      "id": "L6-P14",
      "topicId": "zsh-modules",
      "q": "Which module provides file-stat facilities?",
      "opts": [
        "zsh/stat",
        "zsh/datetime",
        "zsh/mathfunc",
        "zsh/zle"
      ],
      "ans": 0,
      "exp": "zsh/stat exposes file metadata facilities.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html"
    },
    {
      "id": "L6-P15",
      "topicId": "zsh-modules",
      "q": "What is a reasonable check before relying on a module?",
      "opts": [
        "Confirm its availability and expected behavior",
        "Assume every installation is identical",
        "Ignore its load status",
        "Use a screenshot as proof"
      ],
      "ans": 0,
      "exp": "Availability and behavior are separate prerequisites.",
      "reviewStatus": "New practice item — documentation-aligned; shell runtime not tested",
      "source": "https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html"
    }
  ]
];
const LESSON_PRACTICE = {
  "terminal-basics": {
    "objective": "Distinguish a directory from a file operation",
    "prompt": "A working directory is /home/learner. Predict the absolute path selected by cd .. .",
    "answer": "/home",
    "feedback": ".. selects the parent directory.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html",
    "lab": {
      "task": "In a disposable terminal session, compare the starting directory with the result of changing to its parent inside a subshell.",
      "code": "(cd / && pwd)",
      "expected": "The subshell prints /. The parent shell's working directory remains unchanged."
    }
  },
  "pipes-redirects": {
    "objective": "Predict descriptor behavior",
    "prompt": "Enter the conventional descriptor number for standard error.",
    "answer": "2",
    "feedback": "Descriptor 2 is stderr.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Redirection.html",
    "lab": {
      "task": "Supply two lines to a local pipeline and count newline characters.",
      "code": "printf '%s\\n' alpha beta | wc -l",
      "expected": "2 (surrounding output whitespace can vary by platform)."
    }
  },
  "text-tools": {
    "objective": "Predict adjacent-duplicate processing",
    "prompt": "Given lines A, A, B, A, how many lines remain after ordinary uniq?",
    "answer": "3",
    "feedback": "Only the adjacent A pair collapses.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html",
    "lab": {
      "task": "Try adjacent duplicate reduction with synthetic records.",
      "code": "printf '%s\\n' A A B A | uniq",
      "expected": "A, B, A on separate lines."
    }
  },
  "variables": {
    "objective": "Predict native array indexing",
    "prompt": "For an array (red green blue) in native Zsh, enter the element at index 2.",
    "answer": "green",
    "feedback": "Native indexing starts at one.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Parameters.html",
    "lab": {
      "task": "Use native Zsh defaults in a subshell and inspect an indexed array.",
      "code": "(emulate -R zsh; colors=(red green blue); print -r -- \"$colors[2]\")",
      "expected": "green"
    }
  },
  "conditionals": {
    "objective": "Predict conditional status",
    "prompt": "For arithmetic evaluation (( 3 > 2 )), enter the conventional success status.",
    "answer": "0",
    "feedback": "A true arithmetic expression returns status zero.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Conditional-Expressions.html",
    "lab": {
      "task": "Compare the status of a true arithmetic expression in a subshell.",
      "code": "( (( 3 > 2 )); print -r -- $?)",
      "expected": "0"
    }
  },
  "loops": {
    "objective": "Trace iteration",
    "prompt": "A repeat 4 body completes normally. Enter its number of executions.",
    "answer": "4",
    "feedback": "The body repeats four times.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html",
    "lab": {
      "task": "Print a fixed word using the repeat construct in native Zsh.",
      "code": "repeat 3 print -r -- apple",
      "expected": "apple on three lines."
    }
  },
  "functions": {
    "objective": "Trace local scope",
    "prompt": "An outer variable is blue; a called function declares local variable red. After the function returns, enter the outer value.",
    "answer": "blue",
    "feedback": "The local binding ends at return.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html",
    "lab": {
      "task": "Define a toy function in a subshell; compare inner and outer values.",
      "code": "(color=blue; demo() { local color=red; print -r -- \"$color\"; }; demo; print -r -- \"$color\")",
      "expected": "red, then blue."
    }
  },
  "glob-patterns": {
    "objective": "Identify a file type qualifier",
    "prompt": "Enter the single character inside the qualifier for regular files.",
    "answer": ".",
    "feedback": "The dot qualifier denotes regular files.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Expansion.html",
    "lab": {
      "task": "Draw a directory containing a regular file, directory and symlink. Classify the three using the lesson's type qualifiers.",
      "code": null,
      "expected": "Regular file: dot; directory: slash; symbolic link: at-sign. No filesystem change required."
    }
  },
  "setopt": {
    "objective": "Identify the failure-status option",
    "prompt": "Enter the option name that changes pipeline failure status when a component fails.",
    "answer": "PIPE_FAIL",
    "feedback": "PIPE_FAIL changes pipeline status.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Options.html",
    "lab": {
      "task": "Compare the pipeline status in two disposable native Zsh subshells.",
      "code": "(emulate -R zsh; unsetopt PIPE_FAIL; false | true; print -r -- $?)\n(emulate -R zsh; setopt PIPE_FAIL; false | true; print -r -- $?)",
      "expected": "0, then 1."
    }
  },
  "zle": {
    "objective": "Identify editing state",
    "prompt": "Enter the ZLE variable name for the full command-line buffer, without a dollar sign.",
    "answer": "BUFFER",
    "feedback": "BUFFER contains the full editable line.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Zsh-Line-Editor.html",
    "lab": {
      "task": "On paper, model an editing buffer containing abcDEF with its cursor between c and D. Write the full buffer, left part and right part.",
      "code": null,
      "expected": "BUFFER: abcDEF; LBUFFER: abc; RBUFFER: DEF."
    }
  },
  "completion-system": {
    "objective": "Identify initialization",
    "prompt": "Enter the completion initialization function name.",
    "answer": "compinit",
    "feedback": "compinit initializes the completion system.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Completion-System.html",
    "lab": {
      "task": "Sketch a fictional local command with the subcommands add and list. Identify what a completion initializer and a completion definition would do, without installing any functions.",
      "code": null,
      "expected": "Initialization prepares the framework; the definition supplies context-specific candidates."
    }
  },
  "traps": {
    "objective": "Recognize cleanup limitations",
    "prompt": "Can an EXIT trap guarantee cleanup for every termination path? Enter yes or no.",
    "answer": "no",
    "feedback": "Not every termination path executes shell cleanup.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html",
    "lab": {
      "task": "Sketch three cases for a fictional local job: ordinary success, handled interruption, and abrupt termination. Identify which cases need runtime tests.",
      "code": null,
      "expected": "All three require distinct checks; ordinary EXIT handling does not guarantee cleanup on abrupt termination."
    }
  },
  "advanced-expansion": {
    "objective": "Predict uniqueness",
    "prompt": "The array contains a, b, a. How many distinct elements remain under the unique flag?",
    "answer": "2",
    "feedback": "There are two distinct values.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Expansion.html",
    "lab": {
      "task": "Inspect a unique-element expansion on a synthetic array.",
      "code": "(emulate -R zsh; values=(a b a); print -l -- ${(u)values})",
      "expected": "a and b on separate lines."
    }
  },
  "recon-wrappers": {
    "objective": "Assess a local fixture",
    "prompt": "A local fixture has an expected output but the observed output differs. Enter pass or fail.",
    "answer": "fail",
    "feedback": "A mismatch is a failed check.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html",
    "lab": {
      "task": "Create a paper test fixture for a toy formatter that turns the word blue into BLUE. Compare a deliberately wrong observed output of green with the expected result.",
      "code": null,
      "expected": "Expected BLUE, observed green: fail. This is a neutral local test, not a network exercise."
    }
  },
  "port-scanning": {
    "objective": "Distinguish startup and completion",
    "prompt": "Does a successful start of a neutral local background task prove successful completion? Enter yes or no.",
    "answer": "no",
    "feedback": "Starting and finishing are separate events.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html",
    "lab": {
      "task": "Use a paper timeline for two fictional local computations. The first starts at time 0 and ends at time 4; the second starts at time 1 and ends at time 3. Identify which finished first.",
      "code": null,
      "expected": "The second computation finishes first; startup order does not prove completion order."
    }
  },
  "evidence-reporting": {
    "objective": "Recognize missing evidence",
    "prompt": "A synthetic report has no input record. Enter missing or success.",
    "answer": "missing",
    "feedback": "Missing input must remain explicit.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Redirection.html",
    "lab": {
      "task": "Draft a three-row synthetic evidence table: two inputs have observed outputs, and one input is unavailable. Mark the unavailable item.",
      "code": null,
      "expected": "The unavailable input remains missing, rather than being assigned an invented successful output."
    }
  },
  "toolkit-arch": {
    "objective": "Test a stable interface",
    "prompt": "An expected output is 5 and an observed output is 7. Enter pass or fail.",
    "answer": "fail",
    "feedback": "Independent expected and observed results disagree.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Functions.html",
    "lab": {
      "task": "Sketch a toy calculator interface accepting two integers and producing their sum. Specify one valid fixture and one missing-input failure case.",
      "code": null,
      "expected": "For example, 2 plus 3 produces 5; missing input must produce a defined error, not a fabricated sum."
    }
  },
  "zsh-modules": {
    "objective": "Identify timing facilities",
    "prompt": "Enter the Zsh module name that supplies EPOCHREALTIME.",
    "answer": "zsh/datetime",
    "feedback": "The datetime module supplies time facilities.",
    "source": "https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html",
    "lab": {
      "task": "In a disposable native Zsh subshell, inspect a locally available mathematical module, then evaluate a small arithmetic expression.",
      "code": "(zmodload zsh/mathfunc && print -r -- $(( sqrt(9.0) )))",
      "expected": "Numerically 3 if the module is available; otherwise a load failure is a valid environmental result."
    }
  }
};
