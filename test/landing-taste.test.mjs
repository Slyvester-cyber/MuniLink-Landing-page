// Taste Skill 2.6 pass on the landing (Dec 2026). Mechanical checks for the rules the redesign follows,
// so the next agent cannot quietly undo them. Dependency-free: reads the files as text.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (p) => readFile(new URL(`../${p}`, import.meta.url), "utf8");
const html = await read("index.html");
const css = await read("styles.css");
const form = await readFile(new URL("../form.js", import.meta.url));
const visible = html.replace(/<head>[\s\S]*?<\/head>/, "").replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, " ");

test("intake behaviour is untouched: form.js is byte-identical to the live Production file", () => {
  // sha256 of https://munilink-check.pages.dev/form.js, fetched 2026-12-18
  assert.equal(createHash("sha256").update(form).digest("hex"), "9afeb47ec0c4dbe3b4f144d810862d73a46cee3db353b2ad638bfd158d5887f7");
  assert.match(html, /<form class="intake-form" id="intake-form" data-intake-form novalidate/);
});

test("every sourced AGSA figure and honest qualifier from the live page is still on the page", () => {
  for (const fact of ["10&nbsp;830", "R65,12&nbsp;billion", "216 municipalities (85%)", "R145,21&nbsp;billion", "87%</span> of it", "executive summary, page 5",
    "No audit outcomes promised", "There is no public price list", "Guidance only, not an audit opinion.", "No testimonials yet. No invented results.", "Nothing has been delivered yet"]) {
    assert.ok(html.includes(fact), `missing: ${fact}`);
  }
  assert.equal((html.match(/SAMPLE DATA: Sample Bay Local Municipality is fictional/g) || []).length, 2);
});

test("opening: no label above the heading, no accent italics", () => {
  assert.match(html, /<div class="hero-title-wrap">\s*<h1 id="hero-title">/);
  assert.match(css, /\.hero h1 em \{ font-style: normal; color: inherit; \}/);
});

test("no decorative 01/02 numbering and no numbered step badges", () => {
  assert.doesNotMatch(html, /class="ml-num">0\d</);
  assert.doesNotMatch(html, /step-no/);
});

test("one cyan accent per view: hero action, intake submit, thank-you action; never the header", () => {
  assert.equal((html.match(/button--accent/g) || []).length, 3);
  assert.match(html.match(/<div class="hero-actions">[\s\S]*?<\/div>/)[0], /button button--accent/);
  assert.doesNotMatch(html.match(/<header[\s\S]*?<\/header>/)[0], /button--accent/);
});

test("copy rules: no em dashes in visible text; no banned effects in the stylesheet", () => {
  assert.doesNotMatch(visible, /\u2014/);
  assert.doesNotMatch(css, /background-clip:\s*text|text-shadow|animation:[^;]*infinite|cursor:\s*url|perspective\(/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});
