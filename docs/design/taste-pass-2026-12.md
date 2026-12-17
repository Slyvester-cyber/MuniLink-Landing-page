# Taste Skill 2.6 pass on the landing (December 2026)

Prompt (Taste Skill author): "use taste skill to redesign the website. keep the brand". Skill: Leonxlnx/taste-skill v2.6.0 (MIT), `skills/taste-skill/SKILL.md` and `skills/taste-copywriting/SKILL.md`.
Brand kit wins on colour, type and logo (slate-950 ground, one cyan-400 accent per view, Outfit 600 + Inter, chrome-M mark). Taste Skill governs layout, structure, copy and checks.

## Layout picks (style.mjs)

1. `style.mjs site "<audit evidence readiness for SA municipalities ...>" --media data --single`
   offered: playbill, catalogue, manifest, calendar, afterimage, field, dispatch, script, feature, spectrum, sentence, measure.
   Kept five that fit the subject: afterimage (as found / as filed), field (one record among related records), measure (one decisive amount), manifest, sentence. Dropped event, calendar, news and photo picks.
2. `style.mjs ... --from afterimage,field,measure,manifest,sentence --start --type --story --title "Audit evidence, ready before the auditors arrive."`
   drew **field** (seed 3353129597): "Face the active record across the collection. Lead with a finding that changes a decision. Trace it to a source."
   Suggested face Figtree was not used: the brand kit's Outfit + Inter stay.

## What changed and why

| Section | Before (live v2) | After | Taste Skill rule |
|---|---|---|---|
| Opening | Label above the heading; heading and file side by side, heading 3 lines | Heading across the full width in 2 lines at 1440; lede and actions left, the award file right as a light working paper on the dark desk; audience line moved under the actions as a plain sentence | One dominant subject; headline and explanation together; skip eyebrows |
| Primary action | White button | Cyan-400 button, the one accent in the view (hero, intake submit, thank-you) | Brand kit: one cyan accent per view |
| AGSA record | Heading beside a quote | Heading, then the 85% figure at poster scale beside the quote it comes from (figure is `aria-hidden`; the quote still carries it) | Set the first claim beside its source; change scale midway |
| Three gaps | Three equal columns with small labels | A ledger: label column, finding, explanation, under the heading | Line up the facts; heading outside the list |
| How it works | Numbered 1 to 4 badges | Trail dots, no numbers (ordered list keeps the order for assistive tech) | Skip 01/02 numbering |
| Checklist sheet | Dark card, "01" to "06" | Light paper sheet, "1." to "6." | Skip 01/02 numbering; paper = visible surface |
| Status note | Boxed card | Plain ruled block | Skip card look |

Unchanged on purpose: every word of copy (only reordered), every figure, form.js (byte-identical), the form fields and endpoint, the checklist PDF, checklist.html and privacy.html (pixel-identical at 1440 and 390), all ids and data hooks, the as found / as filed motion, the self-check meter.

## Browser checks (look.mjs, views 1440, 390, 1024, 768, 320 with reduced motion and larger type)

Before (live): headline 3 lines; eyebrow over heading; ordinal 01-06; triplet; 28 scattered text groups in the opening; reflow at 320 with 20px type (+28px).
After: hero headline 2 lines at 1440; eyebrow and ordinal gone; 25 text groups; still flagged: triplet (the three gaps, now a ledger; markup kept because an existing test needs it), the offer heading at 3 lines, reflow at 320 with 20px type (+28px, intake section, pre-existing).
Task (keyboard, `--task --motion task`): tap "As found", see 2, Tab to "As filed", Enter, see 8: 6/6 steps at 1440 and 390.
