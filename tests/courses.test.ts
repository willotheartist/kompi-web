import assert from "node:assert/strict";
import { test } from "node:test";
import { blocksToText, parseLesson } from "../src/lib/lesson-text";
import { courseContentIssues, courseOfferSchema, courseSaveSchema } from "../src/lib/courses";
import { coverImageUrl, isCourseCover, readCover } from "../src/lib/course-covers";
import { COURSE_TEMPLATES } from "../src/lib/course-templates";

const round = (t: string) => blocksToText(parseLesson(t));

test("older plain notes read as paragraphs, unchanged", () => {
  const old = "First line\nsecond line\n\nNew paragraph with snake_case and https://a.test/x_y_z.";
  assert.equal(round(old), old);
  const [a, b] = parseLesson(old);
  assert.deepEqual(a, { type: "p", runs: [{ text: "First line\nsecond line" }] });
  assert.equal(b.type === "p" && b.runs[1].href, "https://a.test/x_y_z");
});

test("formatting survives a round trip", () => {
  for (const t of [
    "## Heading\n\nSome **bold**, _italic_ and **_both_** words.",
    "- one\n- two **strong**\n\n1. first\n2. second",
    "Read [the guide](https://x.test/a_b?c=1) today.",
  ]) {
    assert.equal(round(t), t);
  }
});

test("typed symbols stay as typed", () => {
  for (const text of ["2 * 3 * 4 = 24", "_not italic_", "[x](https://y.test)", "a \\ b", "**loud**", "# not a heading", "1. not a list", "- dash"]) {
    const stored = blocksToText([{ type: "p", runs: [{ text }] }]);
    const back = parseLesson(stored);
    assert.equal(back.length, 1);
    assert.equal(back[0].type, "p");
    assert.equal(back[0].type === "p" && back[0].runs.map((r) => r.text).join(""), text);
  }
});

test("only https links become links", () => {
  const runs = parseLesson("[x](javascript:alert(1)) http://a.test")[0];
  assert.ok(runs.type === "p" && runs.runs.every((r) => !r.href));
});

test("covers are a preset or an uploaded image", () => {
  assert.ok(isCourseCover("knot"));
  assert.ok(isCourseCover("data:image/jpeg;base64,AAAA"));
  assert.ok(!isCourseCover("https://evil.test/x.png"));
  assert.ok(!isCourseCover("data:image/svg+xml;base64,AAAA"));
  assert.ok(!isCourseCover("toString"));
  assert.equal(readCover(null), "scene");
  assert.match(coverImageUrl("knot"), /^https?:\/\/.+\/course-art\/covers\/knot\.jpg$/);
});

test("prices and course content are checked before a sale", () => {
  assert.ok(courseOfferSchema.safeParse({ free: true }).success);
  assert.ok(!courseOfferSchema.safeParse({ free: false, priceCents: 0 }).success);
  assert.ok(courseOfferSchema.safeParse({ free: false, priceCents: 2900 }).success);
  assert.deepEqual(courseContentIssues({ title: "A", lessons: [{ title: "L", body: "x", video: null }] }), []);
  assert.equal(courseContentIssues({ title: "A", lessons: [{ title: "L", body: " ", video: null }] }).length, 1);
});

test("templates fit the course limits", () => {
  for (const t of COURSE_TEMPLATES) assert.ok(courseSaveSchema.safeParse({ ...t, lessons: t.lessons }).success, t.id);
});
