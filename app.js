(function () {
  const mergeData = (base, override) => {
    if (!override || typeof override !== "object") return base;

    return {
      ...base,
      ...override,
      profile: { ...(base.profile || {}), ...(override.profile || {}) },
      company: { ...(base.company || {}), ...(override.company || {}) },
      video: { ...(base.video || {}), ...(override.video || {}) },
      engagement: { ...(base.engagement || {}), ...(override.engagement || {}) },
      contact: { ...(base.contact || {}), ...(override.contact || {}) },
      ideas: override.ideas && override.ideas.length > 0 ? override.ideas : base.ideas,
    };
  };

  const loadDraftData = () => {
    if (!new URLSearchParams(window.location.search).has("draft")) return null;

    try {
      return JSON.parse(localStorage.getItem("proposalDraftData") || "null");
    } catch {
      return null;
    }
  };

  const data = mergeData(window.PROPOSAL_DATA, loadDraftData());
  const site = document.querySelector("#site");

  const escapeHtml = (value) =>
    String(value || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");

  const attr = (value) => escapeHtml(value);

  const linkLabels = {
    "https://gradium-voice-turing-test-production.up.railway.app/": "The Voice Turing Test",
    "https://gradium-voice-turing-test-production.up.railway.app": "The Voice Turing Test",
    "https://voice-turing-test-production.up.railway.app/": "The Voice Turing Test",
    "https://voice-turing-test-production.up.railway.app": "The Voice Turing Test",
    "https://www.youtube.com/shorts/ETHUowuIuJQ": "Reference edit",
    "https://www.linkedin.com/feed/update/urn:li:activity:7339328602347343873/": "AI caller for my girlfriend",
    "https://www.linkedin.com/feed/update/urn:li:activity:7339328602347343873": "AI caller for my girlfriend",
    "https://youtu.be/g_B7eHDGol8": "Product Marketing",
    "https://youtu.be/g_B7eHDGol8?si=V-O3KnDWJE9zmLwx": "Product Marketing",
    "https://www.youtube.com/watch?v=iH0H8F22eXM": "Launch Video",
    "https://youtu.be/G0PenYosKoc": "Long Form",
    "https://youtu.be/G0PenYosKoc?si=0SKqFcDdH7osjSFg": "Long Form",
    "https://www.hackerrank.film": "The HackerRank Films website",
    "https://hackerrank.film": "The HackerRank Films website",
    "www.hackerrank.film": "The HackerRank Films website",
    "https://tech-job-market.vercel.app/": "Doomberg Terminal",
    "https://tech-job-market.vercel.app": "Doomberg Terminal",
    "https://x.com/ohshinbhat/status/2067603117320085786": "AI Interviewer x Dating",
    "https://x.com/ohshinbhat/status/2067603117320085786?s=20": "AI Interviewer x Dating",
  };

  const linkLabel = (url) => {
    const normalizedUrl = url.startsWith("www.") ? `https://${url}` : url;
    if (linkLabels[url]) return linkLabels[url];
    if (linkLabels[normalizedUrl]) return linkLabels[normalizedUrl];

    try {
      const parsed = new URL(normalizedUrl);
      const label = `${parsed.hostname.replace(/^www\./, "")}${parsed.pathname === "/" ? "" : parsed.pathname}`;
      return label.length > 42 ? `${label.slice(0, 39)}...` : label;
    } catch {
      return url;
    }
  };

  const formatRichText = (value) => {
    const text = String(value || "");
    const urlPattern = /(https?:\/\/[^\s<]+|www\.[^\s<]+)/g;
    const numberPattern = /\b\d+(?:[.,]\d+)*(?:(?:\s?(?:k|m|b|x|%))\+?|\s+(?:thousand|million|billion))\b/gi;
    const formatText = (input) => {
      let formatted = "";
      let textIndex = 0;
      let numberMatch;
      const dividerToken = "%%TEXT_DIVIDER%%";
      const safeInput = input.replace(/(?:^|\n)---(?:\n|$)/g, `\n${dividerToken}\n`);

      while ((numberMatch = numberPattern.exec(safeInput))) {
        formatted += escapeHtml(safeInput.slice(textIndex, numberMatch.index));
        formatted += `<strong class="number-highlight">${escapeHtml(numberMatch[0])}</strong>`;
        textIndex = numberMatch.index + numberMatch[0].length;
      }

      formatted += escapeHtml(safeInput.slice(textIndex));
      return formatted.replaceAll(dividerToken, '<span class="text-divider" aria-hidden="true"></span>');
    };
    let output = "";
    let lastIndex = 0;
    let match;

    while ((match = urlPattern.exec(text))) {
      output += formatText(text.slice(lastIndex, match.index));

      let url = match[0];
      let trailing = "";
      while (/[.,!?)]$/.test(url)) {
        trailing = `${url.slice(-1)}${trailing}`;
        url = url.slice(0, -1);
      }

      const href = url.startsWith("www.") ? `https://${url}` : url;
      output += `<a class="text-link" href="${attr(href)}" target="_blank" rel="noreferrer">${escapeHtml(linkLabel(url))}</a>${escapeHtml(trailing)}`;

      const afterUrlIndex = match.index + match[0].length;
      const noteMatch = text
        .slice(afterUrlIndex)
        .match(/^[ \t]+((?:\d+(?:[.,]\d+)*(?:(?:\s?(?:k|m|b))\+?|\s+(?:thousand|million|billion)))\s+views(?:\s+across platforms|\s+overall)?)(?:\r?\n)?/i);

      if (noteMatch) {
        output += `<span class="link-note">${escapeHtml(noteMatch[1])}</span>`;
      }

      lastIndex = afterUrlIndex + (noteMatch ? noteMatch[0].length : 0);
    }

    output += formatText(text.slice(lastIndex));
    return output;
  };

  const youtubeEmbedUrl = (url) => {
    if (!url) return "";

    try {
      const parsed = new URL(url);
      let videoId = "";

      if (parsed.hostname.includes("youtu.be")) {
        videoId = parsed.pathname.split("/").filter(Boolean)[0] || "";
      } else if (parsed.pathname.startsWith("/shorts/")) {
        videoId = parsed.pathname.split("/").filter(Boolean)[1] || "";
      } else if (parsed.pathname.startsWith("/embed/")) {
        videoId = parsed.pathname.split("/").filter(Boolean)[1] || "";
      } else {
        videoId = parsed.searchParams.get("v") || "";
      }

      return videoId ? `https://www.youtube.com/embed/${videoId}?controls=0&modestbranding=1&rel=0&playsinline=1` : "";
    } catch {
      return "";
    }
  };

  const resolvedVideoEmbedUrl = () => youtubeEmbedUrl(data.video.youtubeUrl) || data.video.embedUrl || "";

  const hasHeroVideo = () => Boolean(resolvedVideoEmbedUrl() || data.video.localVideoUrl);

  const videoMarkup = () => {
    const { localVideoUrl, posterImage, title } = data.video;
    const resolvedEmbedUrl = resolvedVideoEmbedUrl();

    if (resolvedEmbedUrl) {
      return `
        <iframe
          class="video-frame"
          src="${attr(resolvedEmbedUrl)}"
          title="${attr(title)}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
        ></iframe>
      `;
    }

    if (localVideoUrl) {
      return `
        <video class="video-frame" controls poster="${attr(posterImage)}">
          <source src="${attr(localVideoUrl)}" />
        </video>
      `;
    }

    return `
      <div class="video-placeholder video-placeholder--empty">
        <span class="play-button" aria-hidden="true"></span>
      </div>
    `;
  };

  const ideaImagesMarkup = (images) => {
    if (!images || images.length === 0) {
      return "";
    }

    return `
      <div class="idea-media ${images.length > 1 ? "idea-media--grid" : ""}">
        ${images
          .map(
            (image) => `
              <figure>
                <img src="${attr(image.src)}" alt="${attr(image.alt || "")}" loading="lazy" />
                ${image.caption ? `<figcaption>${escapeHtml(image.caption)}</figcaption>` : ""}
              </figure>
            `,
          )
          .join("")}
      </div>
    `;
  };

  const ideaMarkup = (idea) => {
    const hasImages = Boolean(idea.images && idea.images.length);
    const bodyClass = [
      "idea-card__body",
      !idea.summary ? "idea-card__body--media-only" : "",
      idea.summary && !hasImages ? "idea-card__body--text-only" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return `
      <details class="idea-card">
        <summary>
          <span class="idea-number">${String(data.ideas.indexOf(idea) + 1).padStart(2, "0")}</span>
          <span class="idea-title-wrap">
            <h3>${escapeHtml(idea.title)}</h3>
          </span>
        </summary>
        <div class="${bodyClass}">
          ${ideaImagesMarkup(idea.images)}
          ${
            idea.summary
              ? `<div class="idea-copy">
                  <p>${formatRichText(idea.summary)}</p>
                </div>`
              : ""
          }
        </div>
      </details>
    `;
  };

  const emailHref = data.profile.email
    ? `mailto:${data.profile.email}?subject=${encodeURIComponent(`${data.company.name} proposal`)}&body=${encodeURIComponent("Hi Sanskar,\n\nI saw your proposal and would like to talk.")}`
    : "#";
  const calendarHref = data.profile.calendarUrl || "#";
  const hasEmail = Boolean(data.profile.email);
  const hasCalendar = Boolean(data.profile.calendarUrl);
  const heroTitleMarkup = data.company.headline
    ? escapeHtml(data.company.headline)
    : `${escapeHtml(data.profile.name)}'s proposal for <span class="company-gradient">${escapeHtml(data.company.name)}</span>`;

  const heroSideMarkup = () => {
    if (hasHeroVideo()) {
      return `
        <div class="video-shell tilt-card" id="video" aria-label="${attr(data.video.title || "Proposal video")}">
          <div class="video-stage">
            ${videoMarkup()}
          </div>
        </div>
      `;
    }

    return `
      <div class="proposal-panel tilt-card" aria-label="Proposal">
        <span>${escapeHtml(data.company.shortName || data.company.name)}</span>
        <strong>Proposal</strong>
      </div>
    `;
  };

  document.title = `${data.company.shortName || data.company.name} Proposal | ${data.profile.name}`;

  const setupIdeaAnimations = () => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    document.querySelectorAll(".idea-card").forEach((card) => {
      const summary = card.querySelector("summary");
      const body = card.querySelector(".idea-card__body");
      if (!summary || !body) return;

      summary.addEventListener("click", (event) => {
        if (prefersReducedMotion) return;

        event.preventDefault();
        if (card.classList.contains("is-animating")) return;

        const isOpen = card.hasAttribute("open");
        const summaryHeight = summary.offsetHeight;
        card.getAnimations().forEach((animation) => animation.cancel());
        body.getAnimations().forEach((animation) => animation.cancel());

        if (isOpen) {
          const startHeight = `${card.offsetHeight}px`;
          const endHeight = `${summaryHeight}px`;
          card.classList.add("is-animating");
          card.style.height = startHeight;

          body.animate(
            [
              { opacity: 1, transform: "translateY(0)" },
              { opacity: 0, transform: "translateY(-6px)" },
            ],
            {
              duration: 180,
              easing: "ease-out",
            },
          );

          const animation = card.animate(
            [{ height: startHeight }, { height: endHeight }],
            {
              duration: 260,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            },
          );

          animation.onfinish = () => {
            card.removeAttribute("open");
            card.classList.remove("is-animating");
            card.style.height = "";
          };

          animation.oncancel = () => {
            card.classList.remove("is-animating");
            card.style.height = "";
          };

          return;
        }

        card.style.height = `${summaryHeight}px`;
        card.setAttribute("open", "");
        card.classList.add("is-animating");
        const endHeight = `${card.scrollHeight}px`;

        body.animate(
          [
            { opacity: 0, transform: "translateY(-6px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          {
            duration: 220,
            easing: "ease-out",
          },
        );

        const animation = card.animate(
          [{ height: `${summaryHeight}px` }, { height: endHeight }],
          {
            duration: 320,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          },
        );

        animation.onfinish = () => {
          card.classList.remove("is-animating");
          card.style.height = "";
        };

        animation.oncancel = () => {
          card.classList.remove("is-animating");
          card.style.height = "";
        };
      });
    });
  };

  const setupRevealAnimations = () => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealItems = document.querySelectorAll(
      ".hero__copy, .proposal-panel, .video-shell, .section-heading, .idea-card, .help-layout > div, .engagement-list li, .contact-inner > *",
    );

    revealItems.forEach((item, index) => {
      item.classList.add("reveal");
      item.style.setProperty("--reveal-delay", `${Math.min(index * 45, 220)}ms`);
    });

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach((item) => {
        item.classList.add("is-visible");
        if (item.classList.contains("tilt-card")) {
          item.classList.add("tilt-ready");
          item.classList.remove("reveal");
        }
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          if (entry.target.classList.contains("tilt-card")) {
            window.setTimeout(() => {
              entry.target.classList.add("tilt-ready");
              entry.target.classList.remove("reveal");
            }, 760);
          }
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );

    revealItems.forEach((item) => observer.observe(item));
  };

  const setupTiltCards = () => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (prefersReducedMotion || !canHover) return;

    const maxDeg = 8;
    const ease = 0.15;

    document.querySelectorAll(".tilt-card").forEach((card) => {
      let rafId = 0;
      const current = { rx: 0, ry: 0, scale: 1, sheenOpacity: 0 };
      const target = { rx: 0, ry: 0, scale: 1, sheenOpacity: 0 };

      const render = () => {
        current.rx += (target.rx - current.rx) * ease;
        current.ry += (target.ry - current.ry) * ease;
        current.scale += (target.scale - current.scale) * ease;
        current.sheenOpacity += (target.sheenOpacity - current.sheenOpacity) * ease;

        const rotateX = -current.ry * maxDeg;
        const rotateY = current.rx * maxDeg;
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${current.scale})`;
        card.style.setProperty("--tilt-sheen-x", `${50 + current.rx * 38}%`);
        card.style.setProperty("--tilt-sheen-y", `${50 + current.ry * 38}%`);
        card.style.setProperty("--tilt-sheen-opacity", String(current.sheenOpacity));

        const shouldContinue =
          Math.abs(target.rx - current.rx) > 0.001 ||
          Math.abs(target.ry - current.ry) > 0.001 ||
          Math.abs(target.scale - current.scale) > 0.001 ||
          Math.abs(target.sheenOpacity - current.sheenOpacity) > 0.001;

        rafId = shouldContinue ? requestAnimationFrame(render) : 0;
      };

      const start = () => {
        if (!rafId) rafId = requestAnimationFrame(render);
      };

      const handleMove = (event) => {
        if (!card.classList.contains("tilt-ready")) return;

        const rect = card.getBoundingClientRect();
        const rx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        const ry = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        target.rx = Math.max(-1, Math.min(1, rx));
        target.ry = Math.max(-1, Math.min(1, ry));
        target.scale = 1.02;
        target.sheenOpacity = 0.25;
        card.classList.add("is-tilting");
        start();
      };

      const handleLeave = () => {
        target.rx = 0;
        target.ry = 0;
        target.scale = 1;
        target.sheenOpacity = 0;
        card.classList.remove("is-tilting");
        start();
      };

      card.addEventListener("mouseenter", handleMove);
      card.addEventListener("mousemove", handleMove);
      card.addEventListener("mouseleave", handleLeave);
    });
  };

  site.innerHTML = `
    <header class="site-header">
      <a class="brand" href="#top" aria-label="${attr(data.profile.name)}">
        <span>${escapeHtml(data.profile.name)} x ${escapeHtml(data.company.shortName)}</span>
      </a>
      <nav class="nav" aria-label="Page sections">
        <a href="#ideas">Ideas</a>
        <a href="#help">What I can do</a>
        <a href="#contact">Contact</a>
      </nav>
    </header>

    <main id="top">
      <section class="hero">
        <div class="hero__inner">
          <div class="hero__copy">
            <h1>${heroTitleMarkup}</h1>
            ${data.company.intro ? `<p class="lede">${formatRichText(data.company.intro)}</p>` : ""}
          </div>
          ${heroSideMarkup()}
        </div>
      </section>

      <section class="section" id="ideas" aria-labelledby="ideas-title">
        <div class="section-heading">
          <h2 id="ideas-title">Ideas for ${escapeHtml(data.company.name)}</h2>
        </div>
        <div class="ideas-grid">
          ${data.ideas.map(ideaMarkup).join("")}
        </div>
      </section>

      <section class="help-band" id="help" aria-labelledby="help-title">
        <div class="help-layout">
          <div>
            <h2 id="help-title">${escapeHtml(data.engagement.heading)}</h2>
            ${data.engagement.intro ? `<p>${formatRichText(data.engagement.intro)}</p>` : ""}
          </div>
          <ul class="engagement-list">
          ${data.engagement.bullets
              .map((item, index) =>
                typeof item === "string"
                  ? `<li class="tilt-card"><span>${String(index + 1).padStart(2, "0")}</span><p>${formatRichText(item)}</p></li>`
                  : `<li class="tilt-card">
                      <span>${String(index + 1).padStart(2, "0")}</span>
                      <strong>${escapeHtml(item.title)}</strong>
                      ${item.subtitle ? `<small>${escapeHtml(item.subtitle)}</small>` : ""}
                      <p>${formatRichText(item.body)}</p>
                    </li>`,
              )
              .join("")}
          </ul>
        </div>
      </section>

      <section class="contact-band" id="contact" aria-labelledby="contact-title">
        <div class="contact-inner">
          <h2 id="contact-title">${escapeHtml(data.contact.heading)}</h2>
          <p>${formatRichText(data.contact.body)}</p>
          <div class="contact-actions">
            ${
              hasCalendar
                ? `<a class="button button-primary" href="${attr(calendarHref)}">${escapeHtml(data.contact.secondaryCta)}</a>`
                : `<a class="button button-primary" href="#">${escapeHtml(data.contact.secondaryCta)}</a>`
            }
            ${
              hasEmail
                ? `<a class="button button-secondary" href="${attr(emailHref)}">${escapeHtml(data.contact.primaryCta)}</a>`
                : `<a class="button button-secondary" href="#">${escapeHtml(data.contact.primaryCta)}</a>`
            }
          </div>
          ${hasEmail ? `<p class="email-line">${escapeHtml(data.profile.email)}</p>` : ""}
        </div>
      </section>
    </main>
  `;

  setupIdeaAnimations();
  setupRevealAnimations();
  setupTiltCards();
})();
