import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "./server.js";

let server;
let baseUrl;

before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = "http://127.0.0.1:" + server.address().port;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});

async function getJson(pathname) {
  const response = await fetch(baseUrl + pathname);
  return { response, body: await response.json() };
}

test("health, pathway, resource and opportunity endpoints return structured data", async () => {
  const health = await getJson("/api/health");
  const pathwayList = await getJson("/api/pathways");
  const pathway = await getJson("/api/pathways/software-engineering");
  const resources = await getJson("/api/resources");
  const opportunities = await getJson("/api/opportunities");

  assert.deepEqual(health.body, { status: "ok" });
  assert.equal(pathwayList.body.pathways.length, 5);
  assert.equal(pathway.body.pathway.slug, "software-engineering");
  assert.equal(resources.body.resources.length, 15);
  assert.equal(opportunities.body.opportunities.length, 4);
});

test("unknown pathways and API routes return useful 404 responses", async () => {
  const pathway = await getJson("/api/pathways/not-a-path");
  const route = await getJson("/api/not-a-route");

  assert.equal(pathway.response.status, 404);
  assert.equal(pathway.body.error, "Pathway not found.");
  assert.equal(route.response.status, 404);
  assert.equal(route.body.error, "API endpoint not found.");
});

test("recommendations endpoint returns three ranked results and validates invalid input", async () => {
  const validResponse = await fetch(baseUrl + "/api/recommendations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      interests: ["cloud-systems", "building-apps"],
      workStyles: ["configuring-systems", "logical-problems"],
      experience: "new",
      weeklyHours: "1-2",
      goal: "build-project"
    })
  });
  const validBody = await validResponse.json();
  const invalidResponse = await fetch(baseUrl + "/api/recommendations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ interests: ["not-a-real-interest"] })
  });
  const invalidBody = await invalidResponse.json();

  assert.equal(validResponse.status, 200);
  assert.equal(validBody.recommendations.length, 3);
  assert.equal(validBody.recommendations[0].slug, "cloud-devops");
  assert.equal(invalidResponse.status, 400);
  assert.match(invalidBody.error, /interests/);
});

test("malformed JSON receives a JSON error response", async () => {
  const response = await fetch(baseUrl + "/api/recommendations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{"
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.error, "Request body must be valid JSON.");
});
