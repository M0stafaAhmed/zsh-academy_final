# Phase 2 — local utility verification evidence

Date: 2026-12-11. Application candidate: `14ce2cefd82ac15a5f522da77392d1ef26e24d44`. Executed in assistant's local Linux container, LC_ALL=C, disposable temporary directory and synthetic records only. GNU Coreutils 9.7; GNU sed 4.9; awk implementation version not certified. No network/engagement examples executed.

| Independent fixture | Expected and observed | Result |
|---|---|---|
| touch existing record | bytes unchanged | PASS |
| touch absent file | empty file | PASS |
| wc -l with unterminated last record | 1 newline for two records | PASS |
| uniq nonadjacent duplicates | only adjacent duplicates collapsed | PASS |
| sort with C locale | deterministic lexical order | PASS |
| cut comma-separated simple fields | first and third fields | PASS |
| tr CR deletion | LF line endings | PASS |
| sed substitution | all matching occurrences replaced in stdout | PASS |
| awk numeric column sum | 5 | PASS |
| ls -la hidden file | hidden file present | PASS |
| tail -f | appended synthetic line observed | PASS |

11/11 local utility checks. These observations supplement the review ledger; they do not certify every utility flag, platform, shell expansion, external example or learner assessment. Direct current GNU manual pages for touch, wc, tail, uniq, cut, tr and ls were inaccessible through the documentation fetch; existing narrow references and local runtime evidence remain explicitly distinguished. Native Zsh absent in this container. No native deployed browser testing performed. Preserve partial and scope-limited notices until their actual verification is complete.

Candidate build logs: both Node suites and packaging PASS; delivered HTML, JS and CSS HTTP 200; actual deployed bundle startup executed in mocked DOM, 7 sidebar groups, 18 home cards, 48 review notices across 18 rendered lessons and 7 first-question review notices. Mocked DOM is not native browser acceptance.
