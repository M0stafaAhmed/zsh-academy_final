# Phase 2 — Technical curriculum review

Baseline: `a601b860e348e848c2479a3d61a15d60b9227a01`. Review date: 2026-12-11. Original curriculum and question bank remain unchanged; this is a correction ledger, not a patched curriculum or runtime certificate. All 18 topics, 48 sections and 28 questions have explicit statuses. No example was executed. Some upstream retrieval was incomplete; cited references may support a specific concept rather than every example. Older GNU manuals are used narrowly and version-specific behavior remains open. Operational security workflows are preserved and explicitly outside operational verification. No new offensive procedures added.

## Status definitions
- **documented**: named concept supported by inspected documentation; exact runtime result not certified.
- **correction**: documented or reasoned correction requiring review before application; remaining runtime checks open.
- **partial**: source/example/prerequisite coverage incomplete.
- **scope-limited**: operational review not performed; existing material retained.

## Inventory

{
  "topics": 18,
  "sections": 48,
  "questions": 28,
  "sectionStatuses": {
    "partial": 14,
    "correction": 18,
    "documented": 7,
    "scope-limited": 9
  },
  "questionStatuses": {
    "correction": 9,
    "partial": 5,
    "documented": 10,
    "scope-limited": 4
  }
}

## Lesson review

### L0 — Terminal Survival Basics (`terminal-basics`)
Prerequisites: A disposable directory, normal user account, GNU/Linux or stated utility implementation.

- **1. Navigation Commands — partial**: Separate shell builtins from external programs; tree is optional. Path examples assume directories exist; external command flags not individually verified. [builtins](https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html)
- **2. File Operations — correction**: touch updates timestamps and creates an empty file only if absent. Existing file content is not truncated. Destructive and privileged examples require disposable fixtures and explicit permission. Other utility flags not independently checked. [coreattrs](https://ftp.gnu.org/old-gnu/Manuals/coreutils-4.5.4/html_chapter/coreutils_13.html)
- **3. Reading Files — correction**: wc -l counts newline characters; a final unterminated line is not counted. less/head/tail examples still require utility-specific verification; log path availability varies. [corewc](https://ftp.gnu.org/old-gnu/Manuals/coreutils-4.5.4/html_chapter/coreutils_6.html)
- **4. Getting Help — correction**: type is equivalent to whence -v in Zsh. Neither is inherently more informative than the other. --help is utility-specific, not a universal shell feature. [builtins](https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html)

### L1 — Pipes, Redirects & I/O (`pipes-redirects`)
Prerequisites: Basic files, writable disposable directory, file descriptor vocabulary; distinguish interactive defaults from redirected processes.

- **1. Standard Streams — documented**: Descriptors 0, 1 and 2 are conventional standard streams; keyboard and terminal are common interactive endpoints, not universal defaults. [redirection](https://zsh.sourceforge.io/Doc/Release/Redirection.html)
- **2. Redirection Operators — correction**: Redirection ordering matters; MULTIOS and CLOBBER settings affect behavior. A here-string includes a trailing newline. Examples not executed. [redirection](https://zsh.sourceforge.io/Doc/Release/Redirection.html) · [options](https://zsh.sourceforge.io/Doc/Release/Options.html)
- **3. Pipes & Process Substitution — correction**: Process substitution may use descriptors, pipes or temporary files depending on form/platform; asynchronous completion and resource lifetime matter. Multiple output destinations depend on MULTIOS. External commands and process timing untested. [expansion](https://zsh.sourceforge.io/Doc/Release/Expansion.html) · [redirection](https://zsh.sourceforge.io/Doc/Release/Redirection.html)

### L1 — Text Processing Tools (`text-tools`)
Prerequisites: Synthetic text files, known encoding/locale, GNU grep/sed and an identified awk implementation.

- **1. grep — Pattern Matching — documented**: Options describe matching, recursion, line counts and output modes; -o emits nonempty matched portions, not entire lines. Recursive examples depend on readable files; no filesystem traversal executed. [grep](https://man7.org/linux/man-pages/man1/grep.1.html)
- **2. sed & awk — correction**: sed examples write transformed output, not an in-place edit. A colon-separated record is not CSV; delimiter handling alone does not parse quoted CSV. Numeric field assumptions require fixtures. [sed](https://man7.org/linux/man-pages/man1/sed.1.html) · [awk](https://ftp.gnu.org/old-gnu/Manuals/gawk-3.1.1/html_node/Field-Separators.html)
- **3. cut, sort, uniq — correction**: uniq compares adjacent records; sorting is needed only for grouping nonadjacent duplicates and can change order. sort is locale-sensitive. cut and tr examples await utility-specific verification. [sort](https://www.gnu.org/software/coreutils/manual/html_node/The-sort-command.html) · [uniq](https://ftp.gnu.org/old-gnu/Manuals/coreutils-4.5.4/html_node/coreutils_29.html)

### L2 — Variables & Parameter Expansion (`variables`)
Prerequisites: Native Zsh option profile; scalar/array distinction; no real secret in examples.

- **1. Variable Types & typeset — partial**: typeset attributes have scope and export semantics. Use dummy values rather than secrets; module examples require native Zsh. Exact attribute behavior not executed. [builtins](https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html) · [params](https://zsh.sourceforge.io/Doc/Release/Parameters.html)
- **2. Indexed Arrays (1-indexed in Zsh!) — documented**: Array indexing starts at one under native defaults; emulation or KSH_ARRAYS changes indexing. Negative subscripts and ranges are documented; exact output untested. [params](https://zsh.sourceforge.io/Doc/Release/Parameters.html) · [invocation](https://zsh.sourceforge.io/Doc/Release/Invocation.html)
- **3. Expansion Flags (The Power Layer) — correction**: Colon-bearing default and error expansions test unset OR empty values. Pattern operations are not literal string operations in all cases; sorting depends on locale. [expansion](https://zsh.sourceforge.io/Doc/Release/Expansion.html)

### L2 — Conditionals & Tests (`conditionals`)
Prerequisites: Native Zsh; disposable file fixtures and known variable values.

- **1. File & String Tests — documented**: File predicates depend on file type and permissions; -x checks executable/search permission, not necessarily a runnable program. [conditionals](https://zsh.sourceforge.io/Doc/Release/Conditional-Expressions.html)
- **2. [[ vs (( — When to Use Each — correction**: The numeric dotted pattern is only a shape check, not complete address validation. Arithmetic commands return status based on expression truth, which matters for error handling. External examples not executed. [conditionals](https://zsh.sourceforge.io/Doc/Release/Conditional-Expressions.html) · [grammar](https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html)
- **3. case Statement — partial**: case supports pattern alternatives and fall-through syntax; service-management example changes system state and was not run. Requires an isolated system and relevant service manager. [grammar](https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html)

### L2 — Loops & Iteration (`loops`)
Prerequisites: Native Zsh and controlled local input; avoid live network or system-changing examples.

- **1. for Loop Variants — partial**: Array and C-style iteration reviewed as language constructs; unmatched globs and command substitution have option-dependent behavior. Network example not operationally reviewed. [grammar](https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html) · [expansion](https://zsh.sourceforge.io/Doc/Release/Expansion.html)
- **2. while / until / repeat — correction**: Native Zsh does not perform ordinary unquoted scalar word splitting by default. read with IFS control and raw mode is a useful text-record pattern, but final unterminated records and empty records require explicit tests. Network example untested. [grammar](https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html) · [builtins](https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html) · [expansion](https://zsh.sourceforge.io/Doc/Release/Expansion.html)

### L3 — Functions & Scope (`functions`)
Prerequisites: Function call/status semantics, native Zsh, isolated function directory.

- **1. Definition & Arguments — partial**: Return status and stdout are distinct interfaces; command substitution captures output. DNS-dependent example and exact result not validated. [functions](https://zsh.sourceforge.io/Doc/Release/Functions.html) · [grammar](https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html)
- **2. Scope & Local Variables — correction**: local creates a dynamically scoped binding, not lexical privacy: called functions may see it. Unqualified assignment can affect enclosing scope, not only global state. [params](https://zsh.sourceforge.io/Doc/Release/Parameters.html) · [functions](https://zsh.sourceforge.io/Doc/Release/Functions.html)
- **3. Autoload — documented**: Autoload resolves function definitions through fpath. -U suppresses alias expansion; mode and file form matter. Installation and invocation not executed. [functions](https://zsh.sourceforge.io/Doc/Release/Functions.html) · [builtins](https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html)

### L3 — Globbing & Glob Qualifiers (`glob-patterns`)
Prerequisites: Native Zsh and known glob options, controlled files, no production filesystem writes.

- **1. Glob Patterns — correction**: Recursive path glob requires the documented recursive path form; bare ** abbreviation depends on GLOB_STAR_SHORT. ksh-style negation requires KSH_GLOB. Character classes and locale matter. [expansion](https://zsh.sourceforge.io/Doc/Release/Expansion.html) · [options](https://zsh.sourceforge.io/Doc/Release/Options.html)
- **2. Glob Qualifiers — correction**: Qualifiers include type, size, time and sort modifiers. The existing size/top-five and modification-order examples require independent fixture checks; do not assert ls output ordering follows glob ordering without considering ls sorting. No universal performance advantage over find is established. [expansion](https://zsh.sourceforge.io/Doc/Release/Expansion.html)

### L3 — Shell Options (setopt) (`setopt`)
Prerequisites: Native Zsh, known option profile, scripts executed in disposable shell sessions only.

- **1. Navigation & Safety Options — partial**: Navigation, clobber and correction options have context-specific effects. RM_STAR_WAIT is not a universal protection for every deletion. Exact interactive behavior untested. [options](https://zsh.sourceforge.io/Doc/Release/Options.html)
- **2. Scripting Options — correction**: ERR_EXIT has exceptions; PIPE_FAIL concerns pipeline status. EXTENDED_GLOB adds #, ~ and ^; emulate resets options, so the shown order may undo prior settings. No blanket production recommendation; choose options and verify negative cases. [options](https://zsh.sourceforge.io/Doc/Release/Options.html) · [builtins](https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html)

### L4 — Zsh Line Editor (ZLE) (`zle`)
Prerequisites: Interactive Zsh with a real terminal, known keymap, configuration backup.

- **1. Bindkey & Modes — partial**: Keymap selection and widget binding are documented; default editor mode can depend on environment/configuration. External editor and terminal escape sequences not exercised. [zle](https://zsh.sourceforge.io/Doc/Release/Zsh-Line-Editor.html)
- **2. Custom Widgets — partial**: Widget may edit BUFFER and CURSOR; example changes command text and needs deliberate learner review before execution. Keybinding collision and interactive effects untested. [zle](https://zsh.sourceforge.io/Doc/Release/Zsh-Line-Editor.html)
- **3. ZLE Special Variables — documented**: BUFFER and cursor-side variables are editing-context parameters. CURSOR is an offset bounded by the buffer; widget context required. [zle](https://zsh.sourceforge.io/Doc/Release/Zsh-Line-Editor.html)

### L4 — Completion System (compsys) (`completion-system`)
Prerequisites: Interactive Zsh, fpath configuration, trusted completion directories and completion system initialized.

- **1. Setup & zstyle — partial**: compinit and zstyle concepts appear in official completion documentation; full setup, permissions, menu dependency, style contexts and cache behavior not verified. Source detail retrieval was incomplete. [completion](https://zsh.sourceforge.io/Doc/Release/Completion-System.html)
- **2. Writing a Custom Completion — partial**: Custom completion requires correct discovery, initialization and context. Existing command-specific completion is not operationally validated; exact menu/argument behavior needs interactive fixtures. [completion](https://zsh.sourceforge.io/Doc/Release/Completion-System.html)

### L4 — Traps & Signal Handling (`traps`)
Prerequisites: Disposable local files, signal/status basics, explicit resource ownership.

- **1. Common Trap Patterns — correction**: EXIT is not guaranteed for all termination paths, and exec replacement does not run TRAPEXIT. ERR has conditional exceptions. Signal behavior and cleanup require separate runtime tests. [builtins](https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html) · [grammar](https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html) · [options](https://zsh.sourceforge.io/Doc/Release/Options.html)
- **2. Professional Cleanup Pattern — correction**: The example allocates a temporary directory before installing cleanup and uses a shared lock path without demonstrating ownership. Do not treat this as a production-safe cleanup recipe. Interrupted and repeated cleanup behavior untested. [builtins](https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html) · [grammar](https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html)

### L4 — Advanced Parameter Expansion (`advanced-expansion`)
Prerequisites: Native options, controlled local input and explicit module availability.

- **1. (f) Flag — Safe Line Splitting — correction**: Native Zsh does not generally split unquoted scalar expansions on whitespace; newline splitting and empty elements need explicit test cases. Command substitution changes trailing newline behavior. [expansion](https://zsh.sourceforge.io/Doc/Release/Expansion.html) · [options](https://zsh.sourceforge.io/Doc/Release/Options.html)
- **2. Nested Expansions — documented**: Unique, order, join and uppercase flags are documented. Nested composition and locale-dependent result ordering need fixture verification. [expansion](https://zsh.sourceforge.io/Doc/Release/Expansion.html)
- **3. zparseopts — Professional Arg Parsing — partial**: zparseopts is documented in zsh/zutil; option extraction/removal and unknown-option handling depend on supplied options. Existing security-tool-specific sample is preserved but not operationally validated. [modules](https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html)

### L5 — Recon Wrappers (`recon-wrappers`)
Prerequisites: Existing security-specific examples; do not run against live targets.

- **1. Host Discovery Wrapper — scope-limited**: Shell constructs only; host discovery procedure, parameters and outputs not verified or enhanced. [grammar](https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html) · [functions](https://zsh.sourceforge.io/Doc/Release/Functions.html)
- **2. DNS Enumeration Pipeline — scope-limited**: Pipeline concepts only; DNS enumeration procedure and outputs not verified or enhanced. [grammar](https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html) · [redirection](https://zsh.sourceforge.io/Doc/Release/Redirection.html)
- **3. HTTP Fingerprinter — scope-limited**: Function/conditional concepts only; fingerprinting workflow and external utility flags not verified or enhanced. [grammar](https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html) · [functions](https://zsh.sourceforge.io/Doc/Release/Functions.html)

### L5 — Port Scan Automation (`port-scanning`)
Prerequisites: Existing security-specific examples; operational testing excluded.

- **1. Two-Stage Scan Pipeline — scope-limited**: Preserved source; scan procedure, coverage, rates and expected results not verified. [grammar](https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html) · [redirection](https://zsh.sourceforge.io/Doc/Release/Redirection.html)
- **2. Parallel Bulk Scanner — scope-limited**: Background job concepts only. Existing guarantee about resource/network flooding is not established; external workflow not tested. [grammar](https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html) · [builtins](https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html)

### L5 — Evidence Collection & Reporting (`evidence-reporting`)
Prerequisites: Local synthetic logs, explicit data ownership and permission; no engagement data used.

- **1. Session Logger — partial**: Redirection/process substitution do not establish capture of all terminal I/O; stdin, terminal behavior, errors and asynchronous completion are separate. Existing script not executed. [redirection](https://zsh.sourceforge.io/Doc/Release/Redirection.html) · [expansion](https://zsh.sourceforge.io/Doc/Release/Expansion.html)
- **2. Markdown Report Generator — partial**: Report generation is a formatting concept; correctness, encoding, missing input, redaction and output integrity require local fixtures. Existing operational context not verified. [grammar](https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html) · [redirection](https://zsh.sourceforge.io/Doc/Release/Redirection.html)

### L6 — Toolkit Architecture (`toolkit-arch`)
Prerequisites: Existing architecture example only; source and path ownership prerequisites.

- **1. Directory Structure — scope-limited**: Structural organization preserved; not an implementation or operational validation. [functions](https://zsh.sourceforge.io/Doc/Release/Functions.html)
- **2. lib/common.zsh — scope-limited**: Shell scope concepts only; shared helper behavior not verified or enhanced. [functions](https://zsh.sourceforge.io/Doc/Release/Functions.html) · [params](https://zsh.sourceforge.io/Doc/Release/Parameters.html)
- **3. Dispatcher (bin/pt) — scope-limited**: Path modifiers are documented, but actual invocation and symbolic-link behavior are contextual. Existing security dispatcher not validated or improved. [expansion](https://zsh.sourceforge.io/Doc/Release/Expansion.html) · [grammar](https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html)

### L6 — Zsh Modules (zmodload) (`zsh-modules`)
Prerequisites: Zsh build with installed modules; local neutral fixtures; no live network operations.

- **1. Available Modules — partial**: Module capability overview reviewed; installation and availability vary. TCP is a byte stream, not raw packet I/O. Individual module commands not executed. [modules](https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html)
- **2. zsh/net/tcp — TCP Without netcat — scope-limited**: Existing network example preserved. Availability in restricted environments is not guaranteed; network workflow not verified or enhanced. [modules](https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html)
- **3. zsh/datetime — High-Resolution Timing — correction**: EPOCHREALTIME represents epoch seconds with fractional precision; actual precision depends on clock, floating-point and scheduling. Existing network timing example not run; use neutral local fixtures in future runtime verification. [modules](https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html)

## Assessment review
Question numbers refer to original level-local array order; no question was removed or altered.
- L0 Q1 — **correction**: Ambiguous question: type and whence -v are equivalent. Revise question before new assessment release. [builtins](https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html)
- L0 Q2 — **partial**: Following output is the intended concept; tail-specific behavior and platform log path need direct source verification. [corewc](https://ftp.gnu.org/old-gnu/Manuals/coreutils-4.5.4/html_chapter/coreutils_6.html)
- L0 Q3 — **partial**: Common GNU ls flags; direct ls documentation not recovered in this review. 
- L0 Q4 — **correction**: Zero conventionally indicates success; nonzero may represent a false predicate or other defined outcome, not necessarily an error. [grammar](https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html)
- L1 Q1 — **documented**: Both output streams redirected; distinguish option-dependent multios behavior. [redirection](https://zsh.sourceforge.io/Doc/Release/Redirection.html)
- L1 Q2 — **correction**: Process substitution is correct; remove unconditional claim that it eliminates temporary files. [expansion](https://zsh.sourceforge.io/Doc/Release/Expansion.html)
- L1 Q3 — **documented**: Matching nonempty fragments are emitted. [grep](https://man7.org/linux/man-pages/man1/grep.1.html)
- L1 Q4 — **partial**: Field-based accumulation concept plausible; exact arithmetic and missing-field behavior not verified. [awk](https://ftp.gnu.org/old-gnu/Manuals/gawk-3.1.1/html_node/Field-Separators.html)
- L2 Q1 — **documented**: Default native mode is one-based; qualify emulation options. [invocation](https://zsh.sourceforge.io/Doc/Release/Invocation.html) · [params](https://zsh.sourceforge.io/Doc/Release/Parameters.html)
- L2 Q2 — **correction**: Example answer correct for given input; not universally equivalent to basename. [expansion](https://zsh.sourceforge.io/Doc/Release/Expansion.html)
- L2 Q3 — **documented**: Compound conditional supports regex; engine/options matter. [conditionals](https://zsh.sourceforge.io/Doc/Release/Conditional-Expressions.html)
- L2 Q4 — **partial**: Useful record-reading idiom; qualify final unterminated record behavior. [builtins](https://zsh.sourceforge.io/Doc/Release/Shell-Builtin-Commands.html)
- L3 Q1 — **documented**: repeat is a Zsh loop form; avoid universal claims about every other shell. [grammar](https://zsh.sourceforge.io/Doc/Release/Shell-Grammar.html)
- L3 Q2 — **documented**: Regular-file qualifier supported. [expansion](https://zsh.sourceforge.io/Doc/Release/Expansion.html)
- L3 Q3 — **documented**: Pipeline nonzero status depends on failed component; no claim about automatic recovery. [options](https://zsh.sourceforge.io/Doc/Release/Options.html)
- L3 Q4 — **correction**: local declares dynamically scoped parameters; explanation overstates global mutation. [params](https://zsh.sourceforge.io/Doc/Release/Parameters.html)
- L4 Q1 — **documented**: BUFFER concept supported. [zle](https://zsh.sourceforge.io/Doc/Release/Zsh-Line-Editor.html)
- L4 Q2 — **documented**: LOCAL_TRAPS scopes traps; test actual function restoration. [options](https://zsh.sourceforge.io/Doc/Release/Options.html)
- L4 Q3 — **documented**: zparseopts supports specified short/long options; module and specification required. [modules](https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html)
- L4 Q4 — **correction**: Newline splitting concept supported; empty/trailing fields require qualification. [expansion](https://zsh.sourceforge.io/Doc/Release/Expansion.html)
- L5 Q1 — **scope-limited**: Existing operational scanning assessment not verified or enhanced. 
- L5 Q2 — **scope-limited**: Existing operational batching assessment not verified or enhanced; absolute resource guarantee unsupported. 
- L5 Q3 — **correction**: Capturing stdout/stderr does not mean all terminal activity; clarify I/O boundary. [redirection](https://zsh.sourceforge.io/Doc/Release/Redirection.html) · [expansion](https://zsh.sourceforge.io/Doc/Release/Expansion.html)
- L5 Q4 — **scope-limited**: Existing DNS-transfer assessment preserved; protocol-specific operational claim not reviewed. 
- L6 Q1 — **partial**: Path-modifier concept supported; invocation and path conditions need tests. [expansion](https://zsh.sourceforge.io/Doc/Release/Expansion.html)
- L6 Q2 — **correction**: TCP stream I/O is not raw packet I/O; no availability guarantee. [modules](https://zsh.sourceforge.io/Doc/Release/Zsh-Modules.html)
- L6 Q3 — **scope-limited**: Generic separation-of-concerns concept only; operational dispatcher not verified. 
- L6 Q4 — **correction**: Question stem is inaccurate: -U suppresses alias expansion during loading, not function-name collisions. [functions](https://zsh.sourceforge.io/Doc/Release/Functions.html)

## Release implications
Apply approved corrections before publishing a revised learning/assessment version. Retain historic question IDs/order and completion semantics; do not silently invalidate learner state. Phase 1 full-browser acceptance is still pending, despite owner authorization to begin Phase 2. Full curriculum accuracy and native Zsh runtime tests are not claimed. See content-review.json for machine-readable traceability.
