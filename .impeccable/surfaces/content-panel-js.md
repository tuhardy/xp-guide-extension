---
version: 1
slug: "content-panel-js"
primary_target: "content/panel.js"
related_targets: ["content/guide.css","content/tour.js","content/i18n.js"]
---

# XP guide panel

Scope: `content/panel.js`, `content/guide.css`, `content/tour.js`, `content/i18n.js`. Mode: Operate/Read. Audience: device users learning the current XP gateway page. Preserve all existing functions, bilingual content, search, right/bottom docking, safe click interception, local editing and import/export. Do not change device content or navigation behavior.

Selected direction: layered guide as the global structure, with step companionship on pages that already have `steps`; pages without steps fall back to the illustrated guide. The home view and module taxonomy remain unchanged.

## Direction contract

THESIS: Put the current page's meaning and available demonstration before the manual, then separate reading, field help and resources into predictable tabs; refuse the old equal-weight stack of documentation, selectors and management controls.

OWN-WORLD: Inherit the incumbent Argon language: white work surface, cool gray separators, indigo state color, compact system sans, 6–8px radii and standard web controls. The signature move is a numbered step sequence whose current item follows the real driver.js highlight.

STORY: The user recognizes the current page, reads a concise summary, starts the real tour when available, then chooses illustrated guidance, field explanations or original resources without losing page context.

FIRST VIEWPORT: Existing title and search stay at the top. The scroll area opens with summary and a full-width tour CTA; configured steps appear immediately below with their true titles and descriptions. Sticky tabs lead to the real Markdown guide, field count and resources. Edit/export/import sit in one footer More actions menu.

FORM: User-selected combination of dealt candidate 7 (layered guide) and candidate 5 (step companionship), replacing their separate shells with one adaptive structure. seed:31978825c5f8056b

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
