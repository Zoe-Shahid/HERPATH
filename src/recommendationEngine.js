const INTEREST_LABELS = {
  "building-apps": "building websites and applications",
  "artificial-intelligence": "exploring artificial intelligence",
  "digital-security": "protecting digital systems",
  "cloud-systems": "understanding cloud technology",
  robotics: "creating robots and physical technology"
};

const WORK_STYLE_LABELS = {
  "designing-building": "designing and building things",
  "logical-problems": "solving logical problems",
  "finding-patterns": "finding patterns in data",
  "configuring-systems": "setting up systems",
  "experimenting-testing": "experimenting and testing"
};

const ALLOWED = {
  interests: Object.keys(INTEREST_LABELS),
  workStyles: Object.keys(WORK_STYLE_LABELS),
  experience: ["new", "basics", "small-projects", "some-experience"],
  weeklyHours: ["1-2", "3-5", "6+"],
  goal: ["explore-careers", "learn-programming", "build-project", "develop-portfolio", "internship-prep"]
};

export class ValidationError extends Error {}

function validateSelectionList(value, fieldName, allowedValues) {
  if (!Array.isArray(value) || value.length < 1 || value.length > 2) {
    throw new ValidationError(fieldName + " must contain one or two selections.");
  }

  const uniqueValues = new Set(value);
  if (uniqueValues.size !== value.length || value.some((item) => !allowedValues.includes(item))) {
    throw new ValidationError(fieldName + " contains an invalid or repeated selection.");
  }
}

function validateSingleSelection(value, fieldName, allowedValues) {
  if (typeof value !== "string" || !allowedValues.includes(value)) {
    throw new ValidationError(fieldName + " is missing or invalid.");
  }
}

export function validateAssessment(answers) {
  if (answers === null || typeof answers !== "object" || Array.isArray(answers)) {
    throw new ValidationError("Send your assessment answers as a JSON object.");
  }

  validateSelectionList(answers.interests, "interests", ALLOWED.interests);
  validateSelectionList(answers.workStyles, "workStyles", ALLOWED.workStyles);
  validateSingleSelection(answers.experience, "experience", ALLOWED.experience);
  validateSingleSelection(answers.weeklyHours, "weeklyHours", ALLOWED.weeklyHours);
  validateSingleSelection(answers.goal, "goal", ALLOWED.goal);

  return {
    interests: [...answers.interests],
    workStyles: [...answers.workStyles],
    experience: answers.experience,
    weeklyHours: answers.weeklyHours,
    goal: answers.goal
  };
}

function scoreMatch(selectedTags, pathwayTags, availablePoints) {
  if (selectedTags.length === 0) return 0;
  const matched = selectedTags.filter((tag) => pathwayTags.includes(tag));
  return {
    points: Math.round((matched.length / selectedTags.length) * availablePoints),
    matched
  };
}

function buildExplanation(interestLabels, styleLabels, goalMatched) {
  const reasons = [];

  if (interestLabels.length > 0) {
    reasons.push("your interest in " + interestLabels.join(" and "));
  }
  if (styleLabels.length > 0) {
    reasons.push("your preference for " + styleLabels.join(" and "));
  }
  if (goalMatched) {
    reasons.push("your selected next step is supported here");
  }

  if (reasons.length === 0) {
    return "This is one path to explore. Read its overview and see whether the work sounds interesting.";
  }
  return "This path connects with " + reasons.join("; ") + ".";
}

export function calculateRecommendations(input, pathways, limit = 3) {
  const answers = validateAssessment(input);

  const ranked = pathways.map((pathway, index) => {
    const interestMatch = scoreMatch(answers.interests, pathway.matching.interests, 65);
    const styleMatch = scoreMatch(answers.workStyles, pathway.matching.workStyles, 25);
    const goalMatched = pathway.matching.goals.includes(answers.goal);
    const goalPoints = goalMatched ? 10 : 0;
    const matchedInterestLabels = interestMatch.matched.map((tag) => INTEREST_LABELS[tag]);
    const matchedStyleLabels = styleMatch.matched.map((tag) => WORK_STYLE_LABELS[tag]);

    return {
      index,
      slug: pathway.slug,
      title: pathway.title,
      score: interestMatch.points + styleMatch.points + goalPoints,
      explanation: buildExplanation(matchedInterestLabels, matchedStyleLabels, goalMatched),
      matchedInterests: matchedInterestLabels,
      matchedWorkStyles: matchedStyleLabels,
      suggestedFirstStep: pathway.firstStep,
      scoreBreakdown: {
        interests: interestMatch.points,
        workStyles: styleMatch.points,
        goal: goalPoints
      }
    };
  });

  ranked.sort((left, right) => right.score - left.score || left.index - right.index);
  return ranked.slice(0, limit).map(({ index, ...recommendation }) => recommendation);
}

export const assessmentOptions = Object.freeze({
  interests: ALLOWED.interests,
  workStyles: ALLOWED.workStyles,
  experience: ALLOWED.experience,
  weeklyHours: ALLOWED.weeklyHours,
  goal: ALLOWED.goal
});
