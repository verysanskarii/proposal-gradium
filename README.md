# Proposal Microsite Template

Open `index.html` in a browser to preview the site.

## Make a company version

1. Copy this folder and rename it for the company.
2. Open `builder.html` and fill the intake form.
3. Click `Preview proposal` to open an instant browser preview. This saves the draft in your current browser only.
4. Use `Copy data` if you want Codex to turn the form output into the final `site-data.js` and polish the page for that company.
5. Or edit `site-data.js` directly.
   - The first screen automatically renders `profile.name x company.name`.
   - If you want a custom first-screen line, fill in `company.headline`.
   - Add `profile.email` and `profile.calendarUrl` to make the final buttons link out.
6. Add a video:
   - For an unlisted YouTube video, paste the normal share URL into `video.youtubeUrl`.
   - For Loom, Vimeo, or another embed, paste the embed URL into `video.embedUrl`.
   - For a local MP4, put the file in `assets/` and set `video.localVideoUrl` to `./assets/file-name.mp4`.
7. Deploy the folder to Vercel.

`builder.html` can live online as a static page too. It creates a preview in the same browser using local storage. To collect submissions from other people or save drafts across devices, add a backend/database or a form service.

The intake form has two kinds of fields:

- Visible fields: company name, intro line, video link, ideas, help cards, email, and calendar link.
- Context fields: relevant work links, assets, screenshots, and raw notes. These are copied into the generated data for Codex to use, but they do not show on the proposal page automatically.

The intake form lets you add more ideas and more help cards with the `Add idea` and `Add help card` buttons. For idea images, paste one image path or public image URL per line.

## Add images to ideas

Each idea can include zero, one, or multiple images.

```js
images: [
  {
    src: "./assets/acme-dashboard.png",
    alt: "ACME dashboard concept",
    caption: "A quick mockup of the proposed dashboard direction.",
  },
  {
    src: "./assets/acme-flow.png",
    alt: "ACME onboarding flow",
    caption: "A visual reference for the onboarding idea.",
  },
],
```

Put image files inside `assets/`, then reference them with `./assets/file-name.png`. If an idea has no images, leave `images: []` and the site will show a quiet visual slot.

For company proposal pages, the cleanest image options are:

- Local project assets: put the file in `assets/` and use `./assets/file-name.png`. This is best when deploying the whole proposal folder to Vercel.
- Public image URLs: paste a direct image URL that starts with `https://`. This is useful for quick references, but avoid private Drive/Notion links unless they are public and direct.
- Vercel-hosted assets: keep images in the project `assets/` folder. When Vercel deploys the page, those image paths will work automatically.

If the intake form asks for image/reference URLs, you can paste one per line. Local files should use paths like `./assets/acme-dashboard.png`.

## See visits

Yes. If you deploy on Vercel, enable Web Analytics for the project. Vercel can show visitors, page views, top pages, referrers, geography, browser, OS, and device data.

For this plain HTML template, after enabling Web Analytics in the Vercel dashboard, add the script tag Vercel gives you to `index.html`. Their current plain HTML pattern is:

```html
<script>
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
</script>
<script defer src="/<unique-path>/script.js"></script>
```

This tells you whether the page was visited, but it does not identify a specific person unless they click, reply, book, or you use a company-specific URL.

## Vercel URLs

Vercel generated deployment URLs use the `vercel.app` suffix. A typical production URL from the CLI looks like:

```text
project-name-scope-slug.vercel.app
```

For company-specific pitches, use project names like:

```text
sanskar-acme-proposal
sanskar-figma-ideas
sanskar-linear-proposal
```

Then the generated URL should be easy to recognize and share.

## Theme

Colors and fonts are controlled near the top of `styles.css` in the `:root` block. The current direction is a dark pitch-deck look with electric blue accents.
