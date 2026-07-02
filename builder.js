(function () {
  const form = document.querySelector("#proposal-form");
  const copyButton = document.querySelector("#copy-json");
  const addIdeaButton = document.querySelector("#add-idea");
  const addHelpButton = document.querySelector("#add-help");
  const ideaInputs = document.querySelector("#idea-inputs");
  const helpInputs = document.querySelector("#help-inputs");

  const defaultHelp = [
    {
      title: "Strategy sprint",
      body: "Define the opportunity, clarify the offer, and decide what should be built or pitched first.",
    },
    {
      title: "Proposal microsite",
      body: "Turn the idea into a polished page, demo, or lightweight narrative that can be shared immediately.",
    },
    {
      title: "Working prototype",
      body: "Build a realistic first version or AI workflow so the team can react to something concrete.",
    },
    {
      title: "Launch support",
      body: "Support iteration across the story, product surface, sales assets, and follow-up experiments.",
    },
  ];

  let ideaCount = 0;
  let helpCount = 0;

  const escapeHtml = (value) =>
    String(value || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");

  const value = (name) => form.elements[name]?.value.trim() || "";
  const lines = (name) =>
    value(name)
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

  const addIdea = (defaults = {}) => {
    ideaCount += 1;
    const fieldset = document.createElement("fieldset");
    fieldset.dataset.item = "idea";
    fieldset.dataset.index = String(ideaCount);
    fieldset.innerHTML = `
      <legend>Idea ${ideaCount}</legend>
      <input name="idea${ideaCount}Title" placeholder="Title" value="${escapeHtml(defaults.title)}" />
      <textarea name="idea${ideaCount}Summary" placeholder="What is the idea?">${escapeHtml(defaults.summary)}</textarea>
      <textarea name="idea${ideaCount}Images" placeholder="./assets/image.png&#10;https://example.com/reference.png">${escapeHtml(defaults.images)}</textarea>
      <textarea name="idea${ideaCount}Notes" placeholder="Private notes for Codex, not shown on the page.">${escapeHtml(defaults.notes)}</textarea>
    `;
    ideaInputs.append(fieldset);
  };

  const addHelp = (defaults = {}) => {
    helpCount += 1;
    const label = document.createElement("label");
    label.dataset.item = "help";
    label.dataset.index = String(helpCount);
    label.innerHTML = `
      Help card ${helpCount}
      <input name="help${helpCount}Title" value="${escapeHtml(defaults.title)}" />
      <textarea name="help${helpCount}Body">${escapeHtml(defaults.body)}</textarea>
    `;
    helpInputs.append(label);
  };

  const ideaFrom = (index) => {
    const title = value(`idea${index}Title`);
    const summary = value(`idea${index}Summary`);
    const images = lines(`idea${index}Images`);
    const notes = value(`idea${index}Notes`);

    if (!title && !summary && images.length === 0 && !notes) return null;

    return {
      title: title || `Idea ${index}`,
      summary,
      images: images.map((image, imageIndex) => ({
        src: image,
        alt: title ? `${title} reference ${imageIndex + 1}` : `Idea ${index} reference ${imageIndex + 1}`,
        caption: "",
      })),
      ...(notes ? { notes } : {}),
    };
  };

  const helpFrom = (index) => {
    const title = value(`help${index}Title`);
    const body = value(`help${index}Body`);

    if (!title && !body) return null;

    return {
      title: title || `Support ${index}`,
      body,
    };
  };

  const buildData = () => {
    const ctaType = value("ctaType");
    const ideas = Array.from({ length: ideaCount }, (_, index) => ideaFrom(index + 1)).filter(Boolean);
    const bullets = Array.from({ length: helpCount }, (_, index) => helpFrom(index + 1)).filter(Boolean);

    return {
      profile: {
        name: value("profileName") || "Sanskar",
        email: value("email"),
        calendarUrl: value("calendarUrl"),
      },
      company: {
        name: value("companyName") || "Company",
        shortName: value("companyShortName") || value("companyName") || "Company",
        headline: "",
        intro: value("companyIntro"),
      },
      video: {
        title: "Proposal walkthrough",
        youtubeUrl: value("youtubeUrl"),
        posterImage: value("posterImage"),
      },
      ...(ideas.length > 0 ? { ideas } : {}),
      engagement: {
        heading: ctaType === "job" ? "How I can contribute" : "How I can help",
        intro: "",
        bullets,
      },
      contact: {
        heading: ctaType === "job" ? "Want to talk about the role?" : "Want to explore this?",
        body:
          ctaType === "job"
            ? "I would love to talk through where I could be useful and what the first few weeks could look like."
            : "If any of these directions feel useful, I would love to talk through what a focused first sprint could look like.",
        primaryCta: "Email me",
        secondaryCta: ctaType === "job" ? "Book a chat" : "Book a call",
      },
      context: {
        ctaType,
        workLinks: value("workLinks"),
        proofAssets: value("proofAssets"),
        rawContext: value("rawContext"),
      },
    };
  };

  [1, 2, 3].forEach(() => addIdea());
  defaultHelp.forEach(addHelp);

  addIdeaButton.addEventListener("click", () => addIdea());
  addHelpButton.addEventListener("click", () => addHelp());

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    localStorage.setItem("proposalDraftData", JSON.stringify(buildData()));
    window.open("./index.html?draft=1", "_blank");
  });

  copyButton.addEventListener("click", async () => {
    const text = JSON.stringify(buildData(), null, 2);
    await navigator.clipboard.writeText(text);
    copyButton.textContent = "Copied";
    setTimeout(() => {
      copyButton.textContent = "Copy data";
    }, 1200);
  });
})();
