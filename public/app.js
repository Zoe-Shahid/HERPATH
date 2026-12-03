(function () {
  "use strict";

  const questionData = [
    {
      key: "interests",
      type: "multiple",
      limit: 2,
      kicker: "A LITTLE ABOUT WHAT DRAWS YOU IN",
      title: "What interests you most?",
      help: "Choose up to two. There is no wrong answer, and you can change your choices before finishing.",
      options: [
        { value: "building-apps", label: "Building websites and applications", detail: "Make digital tools people can use." },
        { value: "artificial-intelligence", label: "Exploring artificial intelligence", detail: "Look for patterns and ways software can assist." },
        { value: "digital-security", label: "Protecting computers and digital systems", detail: "Help people and systems stay safer." },
        { value: "cloud-systems", label: "Understanding cloud technology and servers", detail: "See how services connect and stay available." },
        { value: "robotics", label: "Creating robots and physical technology", detail: "Connect code, sensors and real-world actions." }
      ]
    },
    {
      key: "workStyles",
      type: "multiple",
      limit: 2,
      kicker: "HOW YOU LIKE TO WORK",
      title: "Which activities sound most interesting?",
      help: "Choose up to two. Think about the kinds of tasks you would enjoy trying.",
      options: [
        { value: "designing-building", label: "Designing and building things", detail: "Shape an idea into a useful result." },
        { value: "logical-problems", label: "Solving logical problems", detail: "Break a puzzle into smaller steps." },
        { value: "finding-patterns", label: "Finding patterns and understanding data", detail: "Ask what the evidence may show." },
        { value: "configuring-systems", label: "Setting up systems and making them work", detail: "Connect parts and improve reliability." },
        { value: "experimenting-testing", label: "Experimenting, assembling and testing", detail: "Try a change, observe and refine." }
      ]
    },
    {
      key: "experience",
      type: "single",
      kicker: "YOUR STARTING POINT",
      title: "How familiar are you with programming?",
      help: "This shapes the roadmap starting level. It does not change your recommendation score.",
      options: [
        { value: "new", label: "I am completely new", detail: "I have not learned to code yet." },
        { value: "basics", label: "I understand some basics", detail: "I have tried a few concepts or lessons." },
        { value: "small-projects", label: "I have built small projects", detail: "I have made something simple work." },
        { value: "some-experience", label: "I have some experience and want to improve", detail: "I am ready to practice more advanced ideas." }
      ]
    },
    {
      key: "weeklyHours",
      type: "single",
      kicker: "A PACE THAT WORKS FOR YOU",
      title: "How much time can you realistically dedicate each week?",
      help: "Your answer adjusts suggested workload, not your career match.",
      options: [
        { value: "1-2", label: "1–2 hours", detail: "A light pace with optional stretch tasks." },
        { value: "3-5", label: "3–5 hours", detail: "A few short practice sessions." },
        { value: "6+", label: "6 or more hours", detail: "Extra time for deeper experiments." }
      ]
    },
    {
      key: "goal",
      type: "single",
      kicker: "WHAT YOU WANT TO DO NEXT",
      title: "What would you most like to achieve?",
      help: "Choose the next step that feels most useful right now.",
      options: [
        { value: "explore-careers", label: "Explore different technology careers", detail: "Compare roles and day-to-day work." },
        { value: "learn-programming", label: "Learn programming fundamentals", detail: "Build confidence with core concepts." },
        { value: "build-project", label: "Build my first technical project", detail: "Turn a small idea into a working result." },
        { value: "develop-portfolio", label: "Develop a portfolio", detail: "Collect projects and explain what you learned." },
        { value: "internship-prep", label: "Prepare for internships and future opportunities", detail: "Learn about roles and ways to get ready." }
      ]
    }
  ];

  const goalFocus = {
    "explore-careers": "Use each week's notes to compare the kinds of work and questions that interest you.",
    "learn-programming": "Give the foundations time; small practice sessions help new ideas stick.",
    "build-project": "Keep the weekly deliverable in view and let it guide your practice.",
    "develop-portfolio": "Save a short reflection or a screenshot of what you learned each week.",
    "internship-prep": "Notice the skills and project examples that appear in roles you may explore later."
  };

  const experienceGuidance = {
    new: "Foundations first: take the introductory tasks one at a time; no prior coding is expected.",
    basics: "Build on what you know: use the foundation tasks as a quick review and spend time practicing.",
    "small-projects": "Project mode: foundation tasks are optional refreshers, so you can move into the activity sooner.",
    "some-experience": "Extension mode: foundation tasks are optional refreshers; use the stretch work to deepen a project."
  };

  const hoursGuidance = {
    "1-2": "1–2 hours a week · focus on the core tasks and keep stretch tasks optional.",
    "3-5": "3–5 hours a week · spread the tasks across a few short sessions.",
    "6+": "6 or more hours a week · use stretch tasks for a deeper experiment."
  };

  function readStorage(key, fallback) {
    try {
      const saved = window.localStorage.getItem(key);
      return saved === null ? fallback : JSON.parse(saved);
    } catch (error) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      showStatus("Your browser could not save this update. Check local storage settings.");
    }
  }

  function defaultAnswers() {
    return {
      interests: [],
      workStyles: [],
      experience: "",
      weeklyHours: "",
      goal: ""
    };
  }

  function normalizeAnswers(saved) {
    const answers = defaultAnswers();
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return answers;

    questionData.forEach(function (question) {
      const allowed = question.options.map(function (option) { return option.value; });
      if (question.type === "multiple") {
        const value = Array.isArray(saved[question.key]) ? saved[question.key] : [];
        answers[question.key] = value.filter(function (item, index) {
          return allowed.includes(item) && value.indexOf(item) === index;
        }).slice(0, question.limit);
      } else if (allowed.includes(saved[question.key])) {
        answers[question.key] = saved[question.key];
      }
    });
    return answers;
  }

  function normalizeProgress(saved) {
    const clean = {};
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return clean;

    Object.keys(saved).forEach(function (slug) {
      const taskIds = saved[slug];
      if (!Array.isArray(taskIds)) return;
      clean[slug] = taskIds.filter(function (id, index) {
        return typeof id === "string" && /^[a-z0-9-]{3,80}$/.test(id) && taskIds.indexOf(id) === index;
      });
    });
    return clean;
  }

  const savedAnswers = normalizeAnswers(readStorage("herpath.assessment.v1", {}));
  const rawSavedResources = readStorage("herpath.saved-resources.v1", []);
  const state = {
    pathways: [],
    resources: [],
    opportunities: [],
    selectedPath: readStorage("herpath.pathway.v1", ""),
    completedTasks: normalizeProgress(readStorage("herpath.progress.v1", {})),
    savedResources: new Set(Array.isArray(rawSavedResources) ? rawSavedResources.filter(function (id) {
      return typeof id === "string";
    }) : []),
    answers: savedAnswers,
    questionIndex: 0,
    recommendations: [],
    submitting: false
  };

  const elements = {
    pathwayGrid: document.getElementById("pathway-grid"),
    pathwayDetail: document.getElementById("pathway-detail"),
    roadmapWorkspace: document.getElementById("roadmap-workspace"),
    resourceGrid: document.getElementById("resource-grid"),
    resourceCount: document.getElementById("resource-count"),
    opportunityGrid: document.getElementById("opportunity-grid"),
    resourceSearch: document.getElementById("resource-search"),
    resourcePathway: document.getElementById("resource-pathway"),
    resourceDifficulty: document.getElementById("resource-difficulty"),
    savedOnly: document.getElementById("saved-only"),
    opportunityCategory: document.getElementById("opportunity-category"),
    dialog: document.getElementById("assessment-dialog"),
    formView: document.getElementById("assessment-form-view"),
    resultsView: document.getElementById("assessment-results"),
    form: document.getElementById("assessment-form"),
    fieldset: document.getElementById("assessment-fieldset"),
    options: document.getElementById("assessment-options"),
    kicker: document.getElementById("assessment-kicker"),
    questionTitle: document.getElementById("assessment-dialog-title"),
    questionHelp: document.getElementById("assessment-help"),
    selectionHint: document.getElementById("assessment-selection-hint"),
    error: document.getElementById("assessment-error"),
    stepLabel: document.getElementById("assessment-step-label"),
    progressPercent: document.getElementById("assessment-progress-percent"),
    progressBar: document.getElementById("assessment-progress-bar"),
    backButton: document.getElementById("assessment-back"),
    nextButton: document.getElementById("assessment-next"),
    recommendationList: document.getElementById("recommendation-list"),
    siteStatus: document.getElementById("site-status"),
    menuToggle: document.getElementById("menu-toggle"),
    navigation: document.getElementById("main-navigation")
  };

  let statusTimer = null;

  function createElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = String(text);
    return element;
  }

  function addTextElement(parent, tagName, className, text) {
    const element = createElement(tagName, className, text);
    parent.appendChild(element);
    return element;
  }

  function showStatus(message) {
    elements.siteStatus.textContent = message;
    elements.siteStatus.hidden = false;
    window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(function () {
      elements.siteStatus.hidden = true;
    }, 2500);
  }

  function getPathway(slug) {
    return state.pathways.find(function (pathway) { return pathway.slug === slug; }) || null;
  }

  function pathwayName(slug) {
    const pathway = getPathway(slug);
    return pathway ? pathway.shortTitle : "Technology";
  }

  function externalLink(url, label, className) {
    const link = createElement("a", className, label);
    if (typeof url !== "string" || !url.startsWith("https://")) {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
      return link;
    }
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  function saveAnswers() {
    writeStorage("herpath.assessment.v1", state.answers);
  }

  function saveProgress() {
    writeStorage("herpath.progress.v1", state.completedTasks);
  }

  function closeNavigation() {
    elements.menuToggle.setAttribute("aria-expanded", "false");
    elements.menuToggle.setAttribute("aria-label", "Open navigation");
    elements.navigation.classList.remove("is-open");
  }

  function renderPathways() {
    elements.pathwayGrid.replaceChildren();
    state.pathways.forEach(function (pathway, index) {
      const card = createElement("article", "pathway-card");
      card.dataset.tone = pathway.tone;
      if (pathway.slug === state.selectedPath) card.classList.add("is-selected");

      const topline = createElement("div", "path-card-topline");
      addTextElement(topline, "span", "path-card-index", "0" + (index + 1) + " / 05");
      const symbol = createElement("span", "path-card-symbol");
      symbol.setAttribute("aria-hidden", "true");
      topline.appendChild(symbol);
      card.appendChild(topline);

      addTextElement(card, "p", "eyebrow", pathway.eyebrow);
      addTextElement(card, "h3", "", pathway.title);
      addTextElement(card, "p", "", pathway.description);

      const skillList = createElement("div", "path-card-skills");
      pathway.skills.slice(0, 3).forEach(function (skill) {
        addTextElement(skillList, "span", "skill-chip", skill);
      });
      card.appendChild(skillList);

      const foot = createElement("div", "path-card-foot");
      addTextElement(foot, "span", "", "Example: " + pathway.exampleProject);
      const button = createElement("button", "", "");
      button.type = "button";
      button.dataset.viewPath = pathway.slug;
      button.setAttribute("aria-label", "Explore " + pathway.title);
      button.appendChild(document.createTextNode("Explore "));
      const arrow = createElement("span", "", "→");
      arrow.setAttribute("aria-hidden", "true");
      button.appendChild(arrow);
      foot.appendChild(button);
      card.appendChild(foot);
      elements.pathwayGrid.appendChild(card);
    });
  }

  function createFact(title, content, listItems) {
    const fact = createElement("div", "detail-fact");
    addTextElement(fact, "h4", "", title);
    if (listItems) {
      const list = createElement("ul", "");
      listItems.forEach(function (item) {
        addTextElement(list, "li", "", item);
      });
      fact.appendChild(list);
    } else {
      addTextElement(fact, "p", "", content);
    }
    return fact;
  }

  function renderPathwayDetail(slug) {
    const pathway = getPathway(slug);
    if (!pathway) {
      elements.pathwayDetail.hidden = true;
      elements.pathwayDetail.replaceChildren();
      return;
    }

    elements.pathwayGrid.querySelectorAll(".pathway-card").forEach(function (card) {
      card.classList.toggle("is-selected", card.querySelector("[data-view-path]").dataset.viewPath === slug);
    });
    elements.pathwayDetail.replaceChildren();
    elements.pathwayDetail.dataset.tone = pathway.tone;

    const header = createElement("div", "detail-header");
    const titleBlock = createElement("div", "");
    addTextElement(titleBlock, "p", "eyebrow", pathway.eyebrow + " / PATHWAY GUIDE");
    addTextElement(titleBlock, "h3", "", pathway.title);
    header.appendChild(titleBlock);
    addTextElement(header, "p", "", pathway.whatYouDo);
    elements.pathwayDetail.appendChild(header);

    const facts = createElement("div", "detail-facts");
    facts.appendChild(createFact("Core skills", "", pathway.skills));
    facts.appendChild(createFact("Example roles", "", pathway.roles));
    facts.appendChild(createFact("Before you begin", pathway.prerequisites));
    facts.appendChild(createFact("Example project", pathway.exampleProject));
    facts.appendChild(createFact("Recommended first step", pathway.firstStep));
    elements.pathwayDetail.appendChild(facts);

    const roadmap = createElement("div", "detail-roadmap");
    addTextElement(roadmap, "h4", "", "A four-week learning shape");
    const weeks = createElement("div", "mini-weeks");
    pathway.roadmap.forEach(function (week) {
      const miniWeek = createElement("div", "mini-week");
      addTextElement(miniWeek, "span", "", "Week " + week.week);
      addTextElement(miniWeek, "strong", "", week.title);
      weeks.appendChild(miniWeek);
    });
    roadmap.appendChild(weeks);
    elements.pathwayDetail.appendChild(roadmap);

    const bottom = createElement("div", "detail-bottom");
    addTextElement(bottom, "p", "detail-difficulty", pathway.difficulty);
    const selectButton = createElement("button", "button", "Use this pathway in my roadmap");
    selectButton.type = "button";
    selectButton.dataset.selectRoadmap = pathway.slug;
    const arrow = createElement("span", "", "→");
    arrow.setAttribute("aria-hidden", "true");
    selectButton.appendChild(arrow);
    bottom.appendChild(selectButton);
    elements.pathwayDetail.appendChild(bottom);
    elements.pathwayDetail.hidden = false;
  }

  function renderRoadmapEmpty() {
    const empty = createElement("div", "roadmap-empty");
    const stamp = createElement("div", "empty-stamp");
    stamp.setAttribute("aria-hidden", "true");
    for (let index = 0; index < 3; index += 1) stamp.appendChild(createElement("span", ""));
    empty.appendChild(stamp);
    addTextElement(empty, "p", "eyebrow", "YOUR ROADMAP WILL LIVE HERE");
    addTextElement(empty, "h3", "", "Choose a path to get started.");
    addTextElement(empty, "p", "", "Explore the five pathways or find a match with the short assessment. You can change your selection at any time.");
    const actions = createElement("div", "inline-actions");
    const explore = createElement("a", "button button-outline", "Explore paths →");
    explore.href = "#paths";
    actions.appendChild(explore);
    const assess = createElement("button", "text-link", "Find My Path ↗");
    assess.type = "button";
    assess.dataset.openAssessment = "";
    actions.appendChild(assess);
    empty.appendChild(actions);
    elements.roadmapWorkspace.appendChild(empty);
  }

  function completedFor(slug) {
    return Array.isArray(state.completedTasks[slug]) ? state.completedTasks[slug] : [];
  }

  function getRoadmapPreferences() {
    return {
      experience: state.answers.experience || "new",
      weeklyHours: state.answers.weeklyHours || "3-5",
      goal: state.answers.goal || "build-project"
    };
  }

  function renderRoadmap() {
    elements.roadmapWorkspace.replaceChildren();
    const pathway = getPathway(state.selectedPath);
    if (!pathway) {
      renderRoadmapEmpty();
      return;
    }

    const preferences = getRoadmapPreferences();
    const roadmapHeader = createElement("div", "roadmap-header");
    const titleGroup = createElement("div", "roadmap-title-group");
    addTextElement(titleGroup, "p", "eyebrow", "YOUR FOUR-WEEK ROADMAP");
    addTextElement(titleGroup, "h3", "", pathway.title);
    addTextElement(titleGroup, "p", "", pathway.description);
    roadmapHeader.appendChild(titleGroup);

    const selectLabel = createElement("label", "roadmap-select-wrap");
    const selectCaption = createElement("span", "", "Selected pathway");
    selectCaption.id = "roadmap-path-label";
    const pathSelect = createElement("select", "");
    pathSelect.id = "roadmap-path-select";
    pathSelect.setAttribute("aria-labelledby", "roadmap-path-label");
    state.pathways.forEach(function (item) {
      const option = createElement("option", "", item.title);
      option.value = item.slug;
      option.selected = item.slug === pathway.slug;
      pathSelect.appendChild(option);
    });
    selectLabel.appendChild(selectCaption);
    selectLabel.appendChild(pathSelect);
    roadmapHeader.appendChild(selectLabel);
    elements.roadmapWorkspace.appendChild(roadmapHeader);

    const tasks = pathway.roadmap.flatMap(function (week) { return week.tasks; });
    const completedIds = completedFor(pathway.slug);
    const completedCount = tasks.filter(function (task) { return completedIds.includes(task.id); }).length;
    const progressBlock = createElement("div", "roadmap-progress-block");
    const progressCopy = createElement("div", "roadmap-progress-copy");
    const counts = createElement("span", "");
    counts.appendChild(document.createTextNode("Completed "));
    const countStrong = createElement("strong", "", String(completedCount) + " of " + tasks.length + " tasks");
    countStrong.id = "completed-count";
    counts.appendChild(countStrong);
    const percent = createElement("strong", "", String(Math.round((completedCount / tasks.length) * 100)) + "%");
    percent.id = "progress-percent";
    progressCopy.appendChild(counts);
    progressCopy.appendChild(percent);
    progressBlock.appendChild(progressCopy);

    const progressTrack = createElement("div", "progress-track");
    progressTrack.setAttribute("role", "progressbar");
    progressTrack.setAttribute("aria-label", "Roadmap completion");
    progressTrack.setAttribute("aria-valuemin", "0");
    progressTrack.setAttribute("aria-valuemax", String(tasks.length));
    progressTrack.setAttribute("aria-valuenow", String(completedCount));
    const progressBar = createElement("span", "");
    progressBar.id = "progress-bar";
    progressBar.style.width = Math.round((completedCount / tasks.length) * 100) + "%";
    progressTrack.appendChild(progressBar);
    progressBlock.appendChild(progressTrack);
    addTextElement(progressBlock, "p", "roadmap-next-up", nextWeekSummary(pathway, completedIds));
    const resetButton = createElement("button", "roadmap-reset", "Reset progress");
    resetButton.type = "button";
    resetButton.dataset.resetRoadmap = "";
    progressBlock.appendChild(resetButton);
    elements.roadmapWorkspace.appendChild(progressBlock);

    const focusGrid = createElement("div", "roadmap-focus");
    const schedule = createElement("p", "focus-note");
    addTextElement(schedule, "strong", "", "Suggested pace");
    schedule.appendChild(document.createTextNode(hoursGuidance[preferences.weeklyHours] || hoursGuidance["3-5"]));
    focusGrid.appendChild(schedule);
    const starting = createElement("p", "focus-note");
    addTextElement(starting, "strong", "", "Starting level");
    starting.appendChild(document.createTextNode(experienceGuidance[preferences.experience] || experienceGuidance.new));
    focusGrid.appendChild(starting);
    const goal = createElement("p", "focus-note");
    addTextElement(goal, "strong", "", "Your focus");
    goal.appendChild(document.createTextNode(goalFocus[preferences.goal] || goalFocus["build-project"]));
    focusGrid.appendChild(goal);
    elements.roadmapWorkspace.appendChild(focusGrid);

    const resourceById = new Map(state.resources.map(function (resource) { return [resource.id, resource]; }));
    pathway.roadmap.forEach(function (week) {
      const article = createElement("article", "roadmap-week");
      const marker = createElement("div", "week-marker", String(week.week).padStart(2, "0"));
      addTextElement(marker, "span", "", "Week");
      article.appendChild(marker);

      const main = createElement("div", "week-main");
      addTextElement(main, "h4", "", week.title);
      addTextElement(main, "p", "week-objective", week.objective);
      const skills = createElement("div", "week-skills");
      week.skills.forEach(function (skill) { addTextElement(skills, "span", "", skill); });
      main.appendChild(skills);

      const taskList = createElement("ul", "task-list");
      week.tasks.forEach(function (task) {
        const completed = completedIds.includes(task.id);
        const optionalFoundation = task.foundation && ["small-projects", "some-experience"].includes(preferences.experience);
        const optionalStretch = task.stretch && preferences.weeklyHours === "1-2";
        const label = createElement("label", "task-item" + (completed ? " is-complete" : ""));
        const checkbox = createElement("input", "");
        checkbox.type = "checkbox";
        checkbox.checked = completed;
        checkbox.dataset.taskId = task.id;
        checkbox.setAttribute("aria-label", task.text);
        label.appendChild(checkbox);
        addTextElement(label, "span", "task-copy", task.text);
        if (optionalFoundation || optionalStretch || task.stretch) {
          const badgeText = optionalFoundation || optionalStretch ? "Optional" : "Stretch";
          addTextElement(label, "span", "task-badge" + ((optionalFoundation || optionalStretch) ? " is-optional" : ""), badgeText);
        }
        taskList.appendChild(createElement("li", ""));
        taskList.lastElementChild.appendChild(label);
      });
      main.appendChild(taskList);
      article.appendChild(main);

      const side = createElement("aside", "week-side");
      addTextElement(side, "span", "week-side-label", "Practical deliverable");
      addTextElement(side, "p", "week-deliverable", week.deliverable);
      addTextElement(side, "span", "week-side-label", "Estimated time");
      const suggestedTime = preferences.weeklyHours === "1-2"
        ? "1–2 hours at your selected pace"
        : preferences.weeklyHours === "6+"
          ? "6+ hours at your selected pace"
          : week.estimatedHours;
      addTextElement(side, "p", "week-time", suggestedTime);
      addTextElement(side, "span", "week-side-label", "Related resources");
      const related = createElement("div", "week-resource-list");
      week.resources.forEach(function (resourceId) {
        const resource = resourceById.get(resourceId);
        if (resource) related.appendChild(externalLink(resource.url, resource.title, ""));
      });
      side.appendChild(related);
      article.appendChild(side);
      elements.roadmapWorkspace.appendChild(article);
    });

    const feedback = createElement("p", "roadmap-feedback");
    feedback.id = "roadmap-feedback";
    feedback.setAttribute("role", "status");
    elements.roadmapWorkspace.appendChild(feedback);
  }

  function nextWeekSummary(pathway, completedIds) {
    const nextWeek = pathway.roadmap.find(function (week) {
      return week.tasks.some(function (task) { return !completedIds.includes(task.id); });
    });
    return nextWeek ? "Week " + nextWeek.week + " is next" : "All roadmap tasks are complete";
  }

  function updateRoadmapProgress() {
    const pathway = getPathway(state.selectedPath);
    if (!pathway) return;
    const tasks = pathway.roadmap.flatMap(function (week) { return week.tasks; });
    const completedIds = completedFor(pathway.slug);
    const completedCount = tasks.filter(function (task) { return completedIds.includes(task.id); }).length;
    const progressPercent = Math.round((completedCount / tasks.length) * 100);
    const count = document.getElementById("completed-count");
    const percent = document.getElementById("progress-percent");
    const bar = document.getElementById("progress-bar");
    const track = bar ? bar.parentElement : null;
    const nextUp = document.querySelector(".roadmap-next-up");
    if (count) count.textContent = completedCount + " of " + tasks.length + " tasks";
    if (percent) percent.textContent = progressPercent + "%";
    if (bar) bar.style.width = progressPercent + "%";
    if (track) track.setAttribute("aria-valuenow", String(completedCount));
    if (nextUp) nextUp.textContent = nextWeekSummary(pathway, completedIds);
  }

  function renderResourceFilters() {
    const currentValue = elements.resourcePathway.value || "all";
    elements.resourcePathway.replaceChildren();
    const allOption = createElement("option", "", "All pathways");
    allOption.value = "all";
    elements.resourcePathway.appendChild(allOption);
    state.pathways.forEach(function (pathway) {
      const option = createElement("option", "", pathway.shortTitle);
      option.value = pathway.slug;
      elements.resourcePathway.appendChild(option);
    });
    elements.resourcePathway.value = state.pathways.some(function (pathway) {
      return pathway.slug === currentValue;
    }) ? currentValue : "all";
  }

  function renderResources() {
    const query = elements.resourceSearch.value.trim().toLowerCase();
    const pathwayFilter = elements.resourcePathway.value;
    const difficultyFilter = elements.resourceDifficulty.value;
    const savedOnly = elements.savedOnly.checked;
    const filtered = state.resources.filter(function (resource) {
      const searchText = [resource.title, resource.provider, resource.description, resource.format].join(" ").toLowerCase();
      const matchesSearch = !query || searchText.includes(query);
      const matchesPathway = pathwayFilter === "all" || resource.pathways.includes(pathwayFilter);
      const matchesDifficulty = difficultyFilter === "all" || resource.difficulty === difficultyFilter;
      const matchesSaved = !savedOnly || state.savedResources.has(resource.id);
      return matchesSearch && matchesPathway && matchesDifficulty && matchesSaved;
    });

    elements.resourceGrid.replaceChildren();
    elements.resourceCount.textContent = filtered.length + (filtered.length === 1 ? " resource" : " resources") +
      (state.savedResources.size > 0 ? " · " + state.savedResources.size + " saved" : "");

    if (filtered.length === 0) {
      addTextElement(elements.resourceGrid, "p", "empty-state", savedOnly
        ? "No saved resources match these filters. Try another pathway or save a resource for later."
        : "No resources match these filters. Try a different search or pathway.");
      return;
    }

    filtered.forEach(function (resource) {
      const card = createElement("article", "resource-card");
      const top = createElement("div", "resource-card-topline");
      addTextElement(top, "span", "resource-provider", resource.provider);
      const saved = state.savedResources.has(resource.id);
      const saveButton = createElement("button", "save-resource", saved ? "✓" : "+");
      saveButton.type = "button";
      saveButton.dataset.saveResource = resource.id;
      saveButton.setAttribute("aria-pressed", saved ? "true" : "false");
      saveButton.setAttribute("aria-label", (saved ? "Remove " : "Save ") + resource.title + (saved ? " from saved resources" : " to saved resources"));
      top.appendChild(saveButton);
      card.appendChild(top);
      addTextElement(card, "h3", "", resource.title);
      addTextElement(card, "p", "", resource.description);

      const meta = createElement("div", "resource-meta");
      addTextElement(meta, "span", "", resource.difficulty);
      addTextElement(meta, "span", "", resource.format);
      card.appendChild(meta);

      const foot = createElement("div", "resource-card-foot");
      addTextElement(foot, "span", "resource-pathway-label", resource.pathways.map(pathwayName).join(" · "));
      foot.appendChild(externalLink(resource.url, "Open official resource →", ""));
      card.appendChild(foot);
      elements.resourceGrid.appendChild(card);
    });
  }

  function renderOpportunityFilter() {
    const selected = elements.opportunityCategory.value || "all";
    const categories = Array.from(new Set(state.opportunities.map(function (item) { return item.category; })));
    elements.opportunityCategory.replaceChildren();
    const allOption = createElement("option", "", "All categories");
    allOption.value = "all";
    elements.opportunityCategory.appendChild(allOption);
    categories.forEach(function (category) {
      const option = createElement("option", "", category);
      option.value = category;
      elements.opportunityCategory.appendChild(option);
    });
    elements.opportunityCategory.value = categories.includes(selected) ? selected : "all";
  }

  function renderOpportunities() {
    const category = elements.opportunityCategory.value;
    const opportunities = state.opportunities.filter(function (item) {
      return category === "all" || item.category === category;
    });
    elements.opportunityGrid.replaceChildren();
    if (opportunities.length === 0) {
      addTextElement(elements.opportunityGrid, "p", "empty-state", "No opportunities in this category yet.");
      return;
    }

    opportunities.forEach(function (opportunity) {
      const card = createElement("article", "opportunity-card");
      addTextElement(card, "span", "opportunity-category", opportunity.category);
      addTextElement(card, "h3", "", opportunity.name);
      addTextElement(card, "p", "opportunity-organization", opportunity.organization);
      addTextElement(card, "p", "", opportunity.description);
      const useful = createElement("p", "opportunity-useful");
      addTextElement(useful, "strong", "", "Could suit: ");
      useful.appendChild(document.createTextNode(opportunity.usefulFor));
      card.appendChild(useful);
      addTextElement(card, "p", "opportunity-note", opportunity.eligibilityNote);
      card.appendChild(externalLink(opportunity.url, "Visit official site →", ""));
      elements.opportunityGrid.appendChild(card);
    });
  }

  function currentQuestionValue(question) {
    return state.answers[question.key];
  }

  function isQuestionAnswered(question) {
    const value = currentQuestionValue(question);
    return question.type === "multiple" ? value.length > 0 : Boolean(value);
  }

  function updateSelectionHint(question) {
    if (question.type !== "multiple") {
      elements.selectionHint.textContent = "Select one option to continue.";
      return;
    }
    const count = currentQuestionValue(question).length;
    elements.selectionHint.textContent = count + " of " + question.limit + " selected · choose at least one.";
  }

  function renderAssessmentStep() {
    const question = questionData[state.questionIndex];
    const stepNumber = state.questionIndex + 1;
    const progress = Math.round((stepNumber / questionData.length) * 100);
    elements.formView.hidden = false;
    elements.resultsView.hidden = true;
    elements.dialog.setAttribute("aria-labelledby", "assessment-dialog-title");
    elements.kicker.textContent = question.kicker;
    elements.questionTitle.textContent = question.title;
    elements.questionHelp.textContent = question.help;
    elements.stepLabel.textContent = "STEP " + stepNumber + " OF " + questionData.length;
    elements.progressPercent.textContent = progress + "%";
    elements.progressBar.style.width = progress + "%";
    elements.backButton.disabled = state.questionIndex === 0 || state.submitting;
    elements.nextButton.textContent = state.questionIndex === questionData.length - 1 ? "See recommendations →" : "Continue →";
    elements.error.hidden = true;
    elements.error.textContent = "";
    elements.options.replaceChildren();

    question.options.forEach(function (option, index) {
      const label = createElement("label", "option-card");
      const input = createElement("input", "");
      input.type = question.type === "multiple" ? "checkbox" : "radio";
      input.name = question.key;
      input.value = option.value;
      input.checked = question.type === "multiple"
        ? currentQuestionValue(question).includes(option.value)
        : currentQuestionValue(question) === option.value;
      const inputId = "assessment-" + question.key + "-" + index;
      input.id = inputId;
      label.setAttribute("for", inputId);
      input.addEventListener("change", function () {
        if (question.type === "multiple") {
          const selected = currentQuestionValue(question);
          if (input.checked && selected.length >= question.limit) {
            input.checked = false;
            elements.selectionHint.textContent = "Choose up to two. Remove a choice before adding another.";
            return;
          }
          state.answers[question.key] = input.checked
            ? selected.concat(option.value)
            : selected.filter(function (value) { return value !== option.value; });
        } else {
          state.answers[question.key] = option.value;
        }
        saveAnswers();
        label.classList.toggle("is-selected", input.checked);
        updateSelectionHint(question);
        elements.nextButton.disabled = !isQuestionAnswered(question) || state.submitting;
      });
      label.appendChild(input);
      const copy = createElement("span", "option-copy");
      addTextElement(copy, "strong", "", option.label);
      addTextElement(copy, "small", "", option.detail);
      label.appendChild(copy);
      if (input.checked) label.classList.add("is-selected");
      elements.options.appendChild(label);
    });

    updateSelectionHint(question);
    elements.nextButton.disabled = !isQuestionAnswered(question) || state.submitting;
  }

  function openAssessment() {
    if (elements.dialog.open) return;
    state.questionIndex = 0;
    renderAssessmentStep();
    elements.dialog.showModal();
  }

  function closeAssessment() {
    if (elements.dialog.open) elements.dialog.close();
  }

  function renderRecommendations(recommendations) {
    elements.recommendationList.replaceChildren();
    recommendations.forEach(function (recommendation, index) {
      const card = createElement("article", "recommendation-card");
      const score = createElement("div", "recommendation-score", String(recommendation.score));
      score.setAttribute("aria-label", recommendation.score + " out of 100 Interest Alignment Score");
      addTextElement(score, "small", "", "/ 100");
      card.appendChild(score);

      const copy = createElement("div", "recommendation-copy");
      addTextElement(copy, "h2", "", "0" + (index + 1) + " / " + recommendation.title);
      addTextElement(copy, "p", "recommendation-score-label", "Interest Alignment Score");
      addTextElement(copy, "p", "", recommendation.explanation);
      const matches = recommendation.matchedInterests.concat(recommendation.matchedWorkStyles);
      addTextElement(copy, "p", "recommendation-match", matches.length > 0
        ? "Matched preferences: " + matches.join(" · ")
        : "No direct preference tags matched; explore this path if the work still interests you.");
      const breakdown = createElement("div", "recommendation-breakdown");
      [
        ["Interest", recommendation.scoreBreakdown.interests],
        ["Work style", recommendation.scoreBreakdown.workStyles],
        ["Goal", recommendation.scoreBreakdown.goal]
      ].forEach(function (part) {
        const component = createElement("span", "", part[0] + " " + part[1]);
        breakdown.appendChild(component);
      });
      copy.appendChild(breakdown);
      const firstStep = createElement("p", "recommendation-match");
      addTextElement(firstStep, "strong", "", "A first step: ");
      firstStep.appendChild(document.createTextNode(recommendation.suggestedFirstStep));
      copy.appendChild(firstStep);
      card.appendChild(copy);

      const choose = createElement("button", "button", "Use this path →");
      choose.type = "button";
      choose.dataset.selectRoadmap = recommendation.slug;
      card.appendChild(choose);
      elements.recommendationList.appendChild(card);
    });
    elements.formView.hidden = true;
    elements.resultsView.hidden = false;
    elements.dialog.setAttribute("aria-labelledby", "results-title");
  }

  async function submitAssessment() {
    state.submitting = true;
    elements.nextButton.disabled = true;
    elements.backButton.disabled = true;
    elements.nextButton.textContent = "Finding matches…";
    elements.error.hidden = true;

    try {
      const response = await window.HerpathAPI.recommend(state.answers);
      if (!Array.isArray(response.recommendations) || response.recommendations.length !== 3) {
        throw new Error("The server did not return three recommendations. Please try again.");
      }
      state.recommendations = response.recommendations;
      renderRecommendations(state.recommendations);
      showStatus("Your exploratory recommendations are ready.");
    } catch (error) {
      elements.error.textContent = error.message;
      elements.error.hidden = false;
      state.submitting = false;
      renderAssessmentStep();
      elements.error.textContent = error.message;
      elements.error.hidden = false;
      return;
    }
    state.submitting = false;
  }

  function chooseRoadmap(slug, shouldNavigate) {
    if (!getPathway(slug)) return;
    state.selectedPath = slug;
    writeStorage("herpath.pathway.v1", slug);
    renderRoadmap();
    renderPathways();
    if (shouldNavigate) {
      closeAssessment();
      window.location.hash = "roadmap";
    } else {
      showStatus(pathwayName(slug) + " roadmap selected.");
    }
  }

  function toggleSavedResource(resourceId) {
    if (state.savedResources.has(resourceId)) {
      state.savedResources.delete(resourceId);
      showStatus("Resource removed from your saved list.");
    } else {
      state.savedResources.add(resourceId);
      showStatus("Resource saved on this device.");
    }
    writeStorage("herpath.saved-resources.v1", Array.from(state.savedResources));
    renderResources();
  }

  function updateNavigation(activeId) {
    elements.navigation.querySelectorAll("a").forEach(function (link) {
      if (link.getAttribute("href") === "#" + activeId) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function initializeNavigation() {
    elements.menuToggle.addEventListener("click", function () {
      const isOpen = elements.menuToggle.getAttribute("aria-expanded") === "true";
      elements.menuToggle.setAttribute("aria-expanded", String(!isOpen));
      elements.menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
      elements.navigation.classList.toggle("is-open", !isOpen);
    });

    elements.navigation.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNavigation();
    });

    window.addEventListener("hashchange", function () {
      const activeId = window.location.hash.slice(1);
      updateNavigation(["home", "paths", "roadmap", "resources", "opportunities"].includes(activeId) ? activeId : "home");
    });

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(function (entries) {
        const visible = entries.filter(function (entry) { return entry.isIntersecting; })
          .sort(function (left, right) { return right.intersectionRatio - left.intersectionRatio; })[0];
        if (visible) updateNavigation(visible.target.id);
      }, { rootMargin: "-22% 0px -62% 0px", threshold: [0, 0.12, 0.3, 0.55] });
      ["home", "paths", "roadmap", "resources", "opportunities"].forEach(function (id) {
        const section = document.getElementById(id);
        if (section) observer.observe(section);
      });
    }
  }

  function initializeEvents() {
    document.querySelectorAll("[data-open-assessment]").forEach(function (button) {
      button.addEventListener("click", openAssessment);
    });
    document.getElementById("assessment-close").addEventListener("click", closeAssessment);
    elements.dialog.addEventListener("click", function (event) {
      if (event.target === elements.dialog) closeAssessment();
    });
    elements.dialog.addEventListener("close", function () {
      state.submitting = false;
      state.questionIndex = 0;
      renderAssessmentStep();
    });
    elements.form.addEventListener("submit", function (event) {
      event.preventDefault();
      const question = questionData[state.questionIndex];
      if (!isQuestionAnswered(question)) {
        elements.error.textContent = "Choose an option before continuing.";
        elements.error.hidden = false;
        return;
      }
      if (state.questionIndex < questionData.length - 1) {
        state.questionIndex += 1;
        renderAssessmentStep();
      } else {
        submitAssessment();
      }
    });
    elements.backButton.addEventListener("click", function () {
      if (state.questionIndex === 0 || state.submitting) return;
      state.questionIndex -= 1;
      renderAssessmentStep();
    });
    document.getElementById("explore-all-paths").addEventListener("click", function () {
      closeAssessment();
      window.location.hash = "paths";
    });

    elements.pathwayGrid.addEventListener("click", function (event) {
      const button = event.target.closest("[data-view-path]");
      if (button) renderPathwayDetail(button.dataset.viewPath);
    });
    elements.pathwayDetail.addEventListener("click", function (event) {
      const button = event.target.closest("[data-select-roadmap]");
      if (button) chooseRoadmap(button.dataset.selectRoadmap, true);
    });
    elements.recommendationList.addEventListener("click", function (event) {
      const button = event.target.closest("[data-select-roadmap]");
      if (button) chooseRoadmap(button.dataset.selectRoadmap, true);
    });
    elements.roadmapWorkspace.addEventListener("change", function (event) {
      if (event.target.id === "roadmap-path-select") {
        chooseRoadmap(event.target.value, false);
        return;
      }
      const taskId = event.target.dataset.taskId;
      if (!taskId) return;

      const pathway = getPathway(state.selectedPath);
      if (!pathway) return;
      const current = new Set(completedFor(pathway.slug));
      const task = pathway.roadmap.flatMap(function (week) { return week.tasks; }).find(function (item) {
        return item.id === taskId;
      });
      if (!task) return;

      if (event.target.checked) current.add(taskId);
      else current.delete(taskId);
      state.completedTasks[pathway.slug] = Array.from(current);
      saveProgress();
      const item = event.target.closest(".task-item");
      if (item) item.classList.toggle("is-complete", event.target.checked);
      updateRoadmapProgress();
      const feedback = document.getElementById("roadmap-feedback");
      if (feedback) feedback.textContent = event.target.checked
        ? "Completed: " + task.text
        : "Marked as not complete: " + task.text;
    });
    elements.roadmapWorkspace.addEventListener("click", function (event) {
      if (!event.target.closest("[data-reset-roadmap]")) return;
      const pathway = getPathway(state.selectedPath);
      if (!pathway) return;
      const completed = completedFor(pathway.slug);
      if (completed.length === 0) {
        showStatus("There is no progress to reset yet.");
        return;
      }
      if (!window.confirm("Reset completed tasks for " + pathway.title + "? This only clears this pathway's saved progress on this device.")) return;
      delete state.completedTasks[pathway.slug];
      saveProgress();
      renderRoadmap();
      showStatus("Roadmap progress reset.");
    });

    elements.resourceSearch.addEventListener("input", renderResources);
    elements.resourcePathway.addEventListener("change", renderResources);
    elements.resourceDifficulty.addEventListener("change", renderResources);
    elements.savedOnly.addEventListener("change", renderResources);
    elements.resourceGrid.addEventListener("click", function (event) {
      const button = event.target.closest("[data-save-resource]");
      if (button) toggleSavedResource(button.dataset.saveResource);
    });
    elements.opportunityCategory.addEventListener("change", renderOpportunities);
  }

  async function loadApplicationData() {
    try {
      const results = await Promise.all([
        window.HerpathAPI.getPathways(),
        window.HerpathAPI.getResources(),
        window.HerpathAPI.getOpportunities()
      ]);
      state.pathways = results[0].pathways;
      state.resources = results[1].resources;
      state.opportunities = results[2].opportunities;
      const knownResources = new Set(state.resources.map(function (resource) { return resource.id; }));
      state.savedResources = new Set(Array.from(state.savedResources).filter(function (id) {
        return knownResources.has(id);
      }));

      if (!getPathway(state.selectedPath)) {
        state.selectedPath = "";
      }

      renderPathways();
      renderPathwayDetail(state.selectedPath);
      renderRoadmap();
      renderResourceFilters();
      renderResources();
      renderOpportunityFilter();
      renderOpportunities();
    } catch (error) {
      elements.pathwayGrid.replaceChildren();
      elements.resourceGrid.replaceChildren();
      elements.opportunityGrid.replaceChildren();
      addTextElement(elements.pathwayGrid, "p", "empty-state", "Pathways could not be loaded. Start the HERPATH server and refresh this page.");
      addTextElement(elements.resourceGrid, "p", "empty-state", "Resources could not be loaded. Start the HERPATH server and refresh this page.");
      addTextElement(elements.opportunityGrid, "p", "empty-state", "Opportunities could not be loaded. Start the HERPATH server and refresh this page.");
      showStatus(error.message);
    }
  }

  function initialize() {
    document.getElementById("copyright-year").textContent = String(new Date().getFullYear());
    initializeNavigation();
    initializeEvents();
    renderRoadmap();
    renderAssessmentStep();
    loadApplicationData();
  }

  initialize();
})();
