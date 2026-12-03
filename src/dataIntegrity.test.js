import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const pathways = JSON.parse(readFileSync(new URL("../data/pathways.json", import.meta.url), "utf8"));
const resources = JSON.parse(readFileSync(new URL("../data/resources.json", import.meta.url), "utf8"));
const opportunities = JSON.parse(readFileSync(new URL("../data/opportunities.json", import.meta.url), "utf8"));

test("each pathway has four distinct weeks with valid resources and unique task IDs", () => {
  const resourceIds = new Set(resources.map((resource) => resource.id));
  const taskIds = new Set();

  assert.equal(pathways.length, 5);
  assert.equal(new Set(pathways.map((pathway) => pathway.slug)).size, pathways.length);

  pathways.forEach((pathway) => {
    assert.equal(pathway.roadmap.length, 4, pathway.slug + " should have four roadmap weeks");
    pathway.roadmap.forEach((week, index) => {
      assert.equal(week.week, index + 1);
      assert.ok(week.tasks.length >= 2);
      week.resources.forEach((resourceId) => {
        assert.ok(resourceIds.has(resourceId), pathway.slug + " references missing resource " + resourceId);
      });
      week.tasks.forEach((task) => {
        assert.ok(!taskIds.has(task.id), "Task ID must be unique: " + task.id);
        taskIds.add(task.id);
      });
    });
  });
});

test("resource and opportunity links use HTTPS and point to known pathways", () => {
  const pathwaySlugs = new Set(pathways.map((pathway) => pathway.slug));
  const resourceIds = resources.map((resource) => resource.id);

  assert.equal(new Set(resourceIds).size, resources.length);
  resources.forEach((resource) => {
    assert.equal(new URL(resource.url).protocol, "https:");
    assert.ok(resource.pathways.length > 0);
    resource.pathways.forEach((slug) => assert.ok(pathwaySlugs.has(slug)));
  });
  opportunities.forEach((opportunity) => {
    assert.equal(new URL(opportunity.url).protocol, "https:");
    assert.ok(opportunity.eligibilityNote.length > 0);
  });
});

test("homepage internal links resolve to sections and no placeholder href is present", () => {
  const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  const ids = new Set(Array.from(html.matchAll(/\bid="([^"]+)"/g), (match) => match[1]));
  const internalLinks = Array.from(html.matchAll(/href="#([^"]+)"/g), (match) => match[1]);

  assert.ok(!html.includes('href="#"'));
  internalLinks.forEach((id) => assert.ok(ids.has(id), "Missing section for #" + id));
});
