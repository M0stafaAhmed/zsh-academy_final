# Phase 4 — Signal Workspace visual identity
Baseline 572a8129208ca20a82fd7377c280102f8e77c441. Owner requested creative animated dark/light UI using 0xFieldBook and PwnRef as references. Actual source reference: 0xFieldBook public/theme.js b2249b7332c10cc75a29b15d51fa2869962925b2 and src/styles/theme.css 71248555317787c3d58604d1bbced4756b50a9c5; PwnRef site/ui.js afda20201c542a973304bd87c094ab2429cfe0c0 and styles.css c1b71425b9d6daa5858fc61d314756ff9d65054b. Original Signal Workspace identity: graphite/teal dark, warm mineral light, custom terminal mark and signal SVG, actual dashboard, curriculum and assessment destinations, lesson workspace with desktop outline, contextual pagination, keyboard search, back to top, compact sidebar home access, responsive layout and accessible controls. Theme radial native view-transition from toggle (720ms), hover signal preview, finite fallback curtain, early preference hydration, persisted local theme, reduced-motion immediate handoff. No continuous animation loop; finite hero trace. Existing content, learner engine and scoring unchanged. Tests cover geometry and contracts; full browser, visual contrast sweep, 320–1440 overflow, interaction and performance measurements remain separate Phase 5 gates. No main merge.

Polish follow-up: asymmetric theme motion (720 ms radial daylight, 850 ms descending night signal curtain), mobile outline, skip-link routing fix, mobile nav closure, focus restoration after quiz, tokenized old quiz/terminal colors. Palette pair contrast checks (WCAG relative luminance math, not a full rendered accessibility audit):
- dark text/surface: 13.01:1
- dark muted/surface: 6.75:1
- dark accent/surface: 10.36:1
- dark on/accent: 9.89:1
- dark muted/bg: 7.49:1
- light text/surface: 11.89:1
- light muted/surface: 5.50:1
- light accent/surface: 6.44:1
- light on/accent: 6.49:1
- light muted/bg: 5.06:1


Revision after owner rejection: live ordinary DOM signal wash/ripple and dark curtain, with timed palette handoff and cleanup (no dependence on View Transition snapshots). Reduced motion still immediate. Root cause of owner's observed failure not independently reproduced; old transition error path silently applied palette. Rebuilt sidebar as separate permanent icon rail and selected-level navigator with progress, compact state persistence, assessment access, local lesson state. Command palette searches titles, descriptions, tags and section headings/body, ranks title matches, offers scopes, section deep links and keyboard navigation. Source references: MDN ViewTransition.ready and WAI-ARIA APG combobox/modal patterns. Actual browser acceptance remains required. No curriculum/assessment data mutation.


Owner screenshot/video revision (2026-12-11): 29.2s recording showed abrupt real palette handoff (e.g. between 4.00 and 4.03s), even when decoration animated. Replaced colored covering wash with actual inherited registered color-property transitions and independent transparent concentric signal rings / descending circuit trace. Typed CSS color interpolation reference: https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Properties_and_values_API/Registering_properties ; selected option visibility reference: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-scrollable/. Browser acceptance checks intermediate body colors, moving accent geometry, cleanup, top rail collapse, absent close button, 70 non-overlapping rows across multiple viewport sizes and selected option scrolling. Move collapse directly below brand; permanent master rail desktop, same top control dismisses mobile. Search uses a scrollable flex column, fixed minimum row height, non-shrinking result entries, query highlighting, one active selection. Native user Brave and subjective visual smoothness remain separate acceptance.
