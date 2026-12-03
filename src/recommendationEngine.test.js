import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calculateRecommendations, validateAssessment, ValidationError } from "./recommendationEngine.js";

const pathways = JSON.parse(readFileSync(new URL("../data/pathways.json", import.meta.url), "utf8"));

const completeAnswers = {
  interests: ["building-apps", "digital-security"],
  workStyles: ["designing-building", "logical-problems"],
  experience: "new",
  weeklyHours: "3-5",
  goal: "build-project"
};

test("recommendations are ranked from the selected interests and preferences", () => {
  const results = calculateRecommendations(completeAnswers, pathways);

  assert.equal(results.length, 3);
  assert.equal(results[0].slug, "software-engineering");
  assert.equal(results[0].score, 68);
  assert.deepEqual(results[0].matchedInterests, ["building websites and applications"]);
  assert.deepEqual(results[0].matchedWorkStyles, [
    "designing and building things",
    "solving logical problems"
  ]);
  assert.ok(results[0].explanation.includes("building websites and applications"));
  assert.ok(results[0].suggestedFirstStep.length > 0);
});

test("experience and weekly hours do not lower a pathway score", () => {
  const beginnerResults = calculateRecommendations(completeAnswers, pathways);
  const experiencedResults = calculateRecommendations({
    ...completeAnswers,
    experience: "some-experience",
    weeklyHours: "6+"
  }, pathways);

  assert.deepEqual(
    beginnerResults.map((item) => [item.slug, item.score]),
    experiencedResults.map((item) => [item.slug, item.score])
  );
});

test("assessment validation rejects missing, repeated and unsupported choices", () => {
  assert.throws(() => validateAssessment({}), ValidationError);
  assert.throws(() => validateAssessment({
    ...completeAnswers,
    interests: ["building-apps", "building-apps"]
  }), /invalid or repeated/);
  assert.throws(() => validateAssessment({
    ...completeAnswers,
    weeklyHours: "all-day"
  }), /weeklyHours is missing or invalid/);
});
