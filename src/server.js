import express from "express";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { calculateRecommendations, ValidationError } from "./recommendationEngine.js";

const directory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(directory, "..");
const publicDirectory = path.join(projectRoot, "public");

function readJsonFile(relativePath) {
  return JSON.parse(readFileSync(path.join(projectRoot, relativePath), "utf8"));
}

const pathways = readJsonFile("data/pathways.json");
const resources = readJsonFile("data/resources.json");
const opportunities = readJsonFile("data/opportunities.json");

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use((request, response, next) => {
    response.set("X-Content-Type-Options", "nosniff");
    response.set("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });
  app.use(express.json({ limit: "24kb" }));

  app.get("/api/health", (request, response) => {
    response.json({ status: "ok" });
  });

  app.get("/api/pathways", (request, response) => {
    response.json({ pathways });
  });

  app.get("/api/pathways/:slug", (request, response) => {
    const pathway = pathways.find((item) => item.slug === request.params.slug);
    if (!pathway) {
      return response.status(404).json({ error: "Pathway not found." });
    }
    return response.json({ pathway });
  });

  app.get("/api/resources", (request, response) => {
    response.json({ resources });
  });

  app.get("/api/opportunities", (request, response) => {
    response.json({ opportunities });
  });

  app.post("/api/recommendations", (request, response) => {
    try {
      const recommendations = calculateRecommendations(request.body, pathways);
      return response.json({ recommendations });
    } catch (error) {
      if (error instanceof ValidationError) {
        return response.status(400).json({ error: error.message });
      }
      return response.status(500).json({ error: "Recommendations could not be calculated." });
    }
  });

  app.use("/api", (request, response) => {
    response.status(404).json({ error: "API endpoint not found." });
  });

  app.use(express.static(publicDirectory, { extensions: ["html"] }));
  app.use((request, response) => {
    response.status(404).type("text/plain").send("Page not found.");
  });

  app.use((error, request, response, next) => {
    if (error.type === "entity.too.large") {
      return response.status(413).json({ error: "Request body is too large." });
    }
    if (error instanceof SyntaxError && Object.prototype.hasOwnProperty.call(error, "body")) {
      return response.status(400).json({ error: "Request body must be valid JSON." });
    }
    return response.status(500).json({ error: "The request could not be completed." });
  });

  return app;
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const app = createApp();
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => {
    console.log("HERPATH is listening on port " + port);
  });
}
