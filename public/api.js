(function () {
  async function requestJson(path, options) {
    let response;
    try {
      response = await fetch(path, options);
    } catch (error) {
      throw new Error("The HERPATH server could not be reached. Check that it is running and try again.");
    }

    let payload;
    try {
      payload = await response.json();
    } catch (error) {
      throw new Error("The server returned an unreadable response.");
    }

    if (!response.ok) {
      throw new Error(payload.error || "The request could not be completed.");
    }
    return payload;
  }

  window.HerpathAPI = Object.freeze({
    getPathways: function () {
      return requestJson("/api/pathways");
    },
    getResources: function () {
      return requestJson("/api/resources");
    },
    getOpportunities: function () {
      return requestJson("/api/opportunities");
    },
    recommend: function (answers) {
      return requestJson("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(answers)
      });
    }
  });
})();
