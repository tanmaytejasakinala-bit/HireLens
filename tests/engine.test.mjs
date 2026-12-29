import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import assert from "node:assert/strict";
import { test } from "node:test";

const scope = createContext({});
runInContext(readFileSync(new URL("../engine.js", import.meta.url), "utf8"), scope);
const assess = scope.assess;

test("criterion coverage counts unique criteria rather than repeated mentions", () => {
  const result = assess("Built React with React and React.", ["React", "Python"]);
  assert.equal(result.hits.length, 1);
  assert.equal(result.score, 50);
});
test("Java is not inferred from JavaScript", () => {
  const result = assess("Built a JavaScript dashboard.", ["Java", "JavaScript"]);
  assert.equal(result.evidence[0].quote, undefined);
  assert.ok(result.evidence[1].quote);
});
test("known aliases count as evidence", () => {
  const result = assess("Built a ReactJS dashboard. Used TypeScript.", ["React", "TypeScript"]);
  assert.equal(result.score, 100);
});
test("explicit negative claims do not count as evidence", () => {
  const result = assess("No Python experience. Worked with Java.", ["Python", "Java"]);
  assert.equal(result.score, 50);
  assert.equal(result.evidence[0].quote, undefined);
});
test("empty criteria never return NaN", () => {
  const result = assess("Sample resume", []);
  assert.equal(result.score, 0);
  assert.equal(result.hits.length, 0);
});
