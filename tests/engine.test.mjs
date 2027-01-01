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

const csvCell = scope.csvCell;
const csvDocument = scope.csvDocument;
test("CSV export quotes delimiters, embedded double quotes and line breaks", () => {
  assert.equal(csvCell('A, "B"'), '"A, ""B"""');
  assert.equal(csvCell('line one\nline two'), '"line one\nline two"');
  assert.equal(csvCell(0), '"0"');
  assert.equal(csvCell(false), '"false"');
  assert.equal(csvCell(null), '""');
});
test("CSV export prefixes possible spreadsheet formulas and leading control characters", () => {
  for (const value of ['=1+1', ' +1', '-1', '@SUM(A1)', '\tname', '\rname', '\nname', '\u200B=1+1', '＝1+1']) {
    assert.equal(csvCell(value), '"\'' + value + '"');
  }
  assert.equal(csvCell('ordinary text'), '"ordinary text"');
});
test("CSV document has a UTF-8 BOM and CRLF record separators", () => {
  assert.equal(csvDocument([['Name','Coverage'], ['Fictional, Person',50]]), '\ufeff"Name","Coverage"\r\n"Fictional, Person","50"');
});
