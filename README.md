# HERPATH
Live demo: https://herpath-production.up.railway.app

**Discover your path. Build your future.**

## Copyright and rights

© 2026 Zoe-Shahid. All rights reserved. This repository is public for viewing. No permission is granted to copy, modify, redistribute, or commercially reuse this work without prior written permission from Zoe-Shahid.

HERPATH is a STEM career discovery and learning platform for people who are curious about technology and want a clearer first step. It brings career exploration, explainable pathway suggestions, beginner roadmaps and links to established learning resources into one place.

This project was prepared for the InnovateHER Hackathon, Education & Opportunity track.

## The problem

Students who are interested in technology can have trouble comparing fields, finding the skills each field uses and choosing a first learning activity. Learning links are scattered, and many roadmaps assume some prior technical knowledge. HERPATH connects career discovery to small, practical steps a learner can try.

## Who it is for

HERPATH is designed primarily for high-school and undergraduate students, girls and young women exploring STEM, and beginners looking for an organized way to learn. The experience welcomes everyone and avoids requiring a technical background to begin.

## Features

- Five distinct pathways: Software Engineering, Artificial Intelligence & Machine Learning, Cybersecurity, Cloud Computing & DevOps, and Robotics & Embedded Systems.
- A five-step assessment with previous and next controls, preserved answers and required-answer validation.
- A server-side, rule-based recommendation engine that returns the three highest-alignment pathways with score breakdowns, matched preferences, explanations and a suggested first step.
- Four-week roadmaps with weekly objectives, skills, tasks, resource links, time suggestions and practical deliverables.
- Roadmap completion tracking, saved career choice and saved learning resources stored in browser localStorage.
- Resource search and filters for pathway and difficulty.
- A small opportunities directory with category filters and official organization links.
- Responsive layouts, mobile navigation, visible focus styles, reduced-motion support and empty/error states.
- An Express server that serves the frontend and JSON API from the same origin.

Recommendations are exploratory suggestions. The Interest Alignment Score describes how closely selected tags match the pathway data. It is not a probability of career success, an employability score or a validated career assessment.

## Technology stack

- **Frontend:** semantic HTML, CSS and vanilla JavaScript.
- **Backend:** Node.js and Express 5.
- **Application content:** structured JSON files.
- **Browser storage:** localStorage for choices and progress; there are no accounts or passwords.
- **Tests:** Node's built-in test runner and Fetch API.

Express 5 requires Node.js 18 or newer. The development script uses Node's built-in watch mode, available from Node.js 18.11. Use a currently supported Node.js LTS release where possible.

## Architecture

The browser requests pathways, resources and opportunities from the Express API. Assessment answers are sent to the recommendation endpoint for validation and scoring. The server returns recommendations and does not save assessment responses. The frontend stores only the learner's preferences, selected pathway, completed task IDs and saved resource IDs in localStorage.

Static frontend files are served from **public/**. The API reads its predefined content from **data/**. Recommendation scoring is isolated in **src/recommendationEngine.js**; **src/server.js** defines routes, JSON size limits, static serving and error responses.

### Recommendation scoring

Every pathway has interest, work-style and goal tags in **data/pathways.json**.

- Interest alignment contributes up to **65 points**. Points are divided evenly across selected interests; a pathway receives points for each matching interest.
- Work-style alignment contributes up to **25 points**, divided evenly across selected working styles.
- Goal alignment contributes **10 points** when the selected goal is supported by the pathway.
- The rounded components are added for a score out of 100. Results are sorted by score, with a stable pathway order for ties.
- Programming experience and weekly hours do not change the score. They shape roadmap guidance instead.

The assessment asks for no name, email address, password or location. It is a lightweight preference exercise, not a scientific measure.

### Personalized roadmaps

Each pathway has a different four-week plan with tasks, learning goals, external learning links and a practical deliverable. Previous project experience can make foundation tasks optional. Weekly availability adjusts the suggested pace and whether stretch tasks are optional. The selected goal adds a focus note to the roadmap. Task completion remains editable and is saved locally.

The plans are starter guides. Completing a four-week roadmap does not promise professional readiness.

## Installation and local setup

Requirements: Node.js 18.11 or newer and either npm or pnpm.

Using npm:

~~~sh
npm install
npm run dev
~~~

Using pnpm (the repository includes `pnpm-lock.yaml`):

~~~sh
pnpm install --frozen-lockfile
pnpm dev
~~~

Open http://localhost:3000. The development script restarts the server when source files change.

Run the automated checks with:

~~~sh
npm test
~~~

With pnpm, run `pnpm test`.

For a production-style local run:

~~~sh
npm start
~~~

With pnpm, use `pnpm start` for a production-style local run. The server uses port **3000** by default and reads **PORT** when set. On macOS or Linux, run another port with **PORT=4000 npm start**. In PowerShell, use **$env:PORT = "4000"** and then **npm start**.

## API

All routes are same-origin:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| **GET** | **/api/health** | Server health response |
| **GET** | **/api/pathways** | All five pathways and their roadmaps |
| **GET** | **/api/pathways/:slug** | One pathway by slug |
| **GET** | **/api/resources** | Learning resource directory |
| **GET** | **/api/opportunities** | Opportunity directory |
| **POST** | **/api/recommendations** | Validates answers and returns the top three ranked recommendations |

The recommendation request must include one or two supported interest values, one or two supported work-style values, one experience value, one weekly-hours value and one goal value. Invalid or malformed JSON receives a JSON error response. Request bodies are limited to 24 KB.

## Project structure

~~~text
herpath/
├── public/
│   ├── assets/
│   │   ├── favicon.svg
│   │   └── herpath-logo.svg
│   ├── api.js
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── src/
│   ├── recommendationEngine.js
│   ├── recommendationEngine.test.js
│   ├── dataIntegrity.test.js
│   ├── server.js
│   └── server.test.js
├── data/
│   ├── opportunities.json
│   ├── pathways.json
│   └── resources.json
├── .gitignore
├── package.json
└── README.md
~~~

## Learning resources and attribution

The resource directory links to official provider pages. Providers control the content, account requirements and access terms; check those pages for current details.

- [freeCodeCamp](https://www.freecodecamp.org/learn), [MDN Web Docs](https://developer.mozilla.org/en-US/docs/Learn_web_development) and [GitHub Skills](https://skills.github.com/).
- [The Python Tutorial](https://docs.python.org/3/tutorial/), [Google Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course) and [Kaggle Learn](https://www.kaggle.com/learn).
- [Cisco Skills for All](https://skillsforall.com/), [CyLab Security Academy](https://cylabacademy.org/) and the [OWASP Top 10](https://owasp.org/www-project-top-ten/).
- [AWS Skill Builder](https://skillbuilder.aws/), [Google Skills](https://www.skills.google/) and [Microsoft Learn](https://learn.microsoft.com/en-us/training/).
- [Arduino Documentation](https://docs.arduino.cc/), [Tinkercad Circuits](https://www.tinkercad.com/circuits) and [Wokwi](https://wokwi.com/).

The opportunities directory links to [Technovation](https://www.technovation.org/), [Girls Who Code](https://girlswhocode.com/programs), [NCWIT Aspirations in Computing](https://www.aspirations.org/) and [FIRST Robotics Competition](https://www.firstinspires.org/programs/frc/). Eligibility, locations, costs and application periods can change; the application points learners to official program information instead of inventing deadlines.

## Privacy approach

- Assessment answers are sent to the server only to calculate the current response and are not stored on the server.
- Pathway choice, selected assessment preferences, completed task IDs and saved resource IDs are stored in the browser's localStorage on that device.
- There is no account system, password collection, analytics service or external AI API.
- Clearing browser storage removes saved progress.

## Deployment

Deploy to a hosting platform that runs Node.js applications and can serve an Express process. GitHub Pages is static hosting and cannot run this Express backend.

1. After reviewing the repository changes, push the project to a GitHub repository.
2. Connect that repository to a Node.js-compatible host and choose a currently supported Node.js LTS release that meets the **engines** requirement.
3. Use **npm install** as the install command. No separate frontend build command is needed.
4. Use **npm start** as the start command.
5. Let the host supply **PORT**, or set it to an available port in the host's environment configuration.
6. Confirm **/api/health** and the homepage after deployment.

Hosting plans and pricing change. Check the selected provider's current terms before deployment. HERPATH itself requires no paid API or secret key.

## Known limitations

- Recommendation tags are intentionally simple and are not a validated career instrument.
- The four-week roadmaps are static starter plans and cannot account for every learner's course schedule, accessibility needs or local opportunities.
- Opportunity availability and external resource content can change; the directory links to official sources but does not track deadlines.
- Progress is local to one browser and device; there is no account-based sync or backup.
- Cloud-provider labs may require an account, and some activities may have terms or costs set by the provider. The core HERPATH experience does not require a provider account.

## Future improvements

- Add a learner-controlled export and import of local progress.
- Expand roadmap adjustments while preserving the simple scoring explanation.
- Add periodic link and opportunity reviews with maintainer notes.
- Improve multilingual support and test with learners who use assistive technologies.
- Add optional educator tools without collecting student personal data.

  ## AI assistance

HERPATH was built with AI coding assistance (OpenAI Codex and ChatGPT). I defined the concept, the pathway content and the scoring approach, reviewed the generated code, and tested the application.
