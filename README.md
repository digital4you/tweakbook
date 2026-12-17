# Tweakbook

*See it. Tweak it. Prompt it.*

[Open Tweakbook](https://tweakbook.dev/), an interactive encyclopedia for people who build things.

Explore 572 concepts across 18 disciplines, from typography and game feel to agent interfaces, programming, sound and cinematography. Every entry has a visual example, adjustable parameters, an explanation and a prompt that updates with your choices.

![Tweakbook gallery with interactive concepts from game design, user experience, programming, photography, agent interfaces and animation](tweakbook.png)

## Run locally

Install [Bun](https://bun.sh/) using the version in `package.json`. From the project folder, run

```sh
bun install --frozen-lockfile
bun run check
bun run build
```

Open `index.html` in a modern browser. The file works offline without a server, API key or connector. External resources only load if you follow a link.

## GitHub Pages

Each push to `master` runs the [Pages workflow](.github/workflows/pages.yml). It checks the catalog, runs `bun run build:site` and publishes only the contents of `_site/`. To preview that build locally, serve `_site/` at the root of an HTTP server.

Every discipline and concept has a link you can share, such as [Visual Design](https://tweakbook.dev/disciplines/design/) or [X-height](https://tweakbook.dev/concepts/x-height/). Concept links open the interactive example. Your saved settings stay in your browser. Without JavaScript, each page still offers the definition, a sample prompt and related links.

The public build generates a [sitemap](https://tweakbook.dev/sitemap.xml), crawler instructions, page metadata and structured data. It excludes local reference sheets.

## Try an example

1. Search for **Coyote time**. Set the grace window to 100 ms and the jump to 125 ms after the edge. The player misses the jump.
2. Increase the grace window to 150 ms. Watch the next jump or scrub the timeline to see the same input succeed.
3. Choose **Copy prompt** for the implementation instructions with your settings. **Copy study prompt** asks for a worked example and an exercise.
4. Add **Input buffering** to the same prompt with **+**. In the builder, choose Apply, Learn or Review and describe your project. Copy the draft into your preferred tool.

## Control playback

Visible examples play automatically. Search keeps matching previews running. A filtered example resumes where it left off when it returns to view. Use the pause button beside the result count to turn off autoplay across the library. If your device requests reduced motion, autoplay starts off. Open any concept to pause, replay or scrub its timeline.

Some examples preview a range of values. For instance, **Rule of thirds** moves the subject across the frame. Pause where you like the composition and choose **Use frame** to apply that value to your prompt. Moving a parameter directly stops the comparison. **Reset** restores the starting parameters.

The 24 sound examples animate their waveforms silently. Open **ADSR envelope**, press **Listen**, then shorten the release and listen again. Start with your device volume low.

Press `/` to search, Enter to open the first result and Escape to close a panel.

Bookmarks, parameters, selected concepts, theme and view preferences use browser storage when available. Moving the HTML file or switching browsers may give you separate preferences. Copy edited drafts before changing the task, mode, selection or parameters, or reloading the page.

Examples are simplified teaching models with illustrative data. Physics, shading and statistical examples isolate specific relationships. Check the settings against your target engine, input data or device before using them in production.

## Edit the collection

Each file in `library/` represents one discipline. A section begins with `# Topic|art key`. A third field can identify one of the numbered reference sheets. Add a line under the relevant topic using five pipe-separated fields.

```text
Concept name|search terms|Plain-language explanation.|Action to try.|How can you tell whether it worked?
```

Keep concept names unique. Names generate the IDs used for bookmarks, illustrations and resource links. If you rename a concept, update its ID references in `web/`.

Register each new example in a module under `web/labs/`. Import new modules in `web/labs/index.js`. Give the example at least two controls using `range` or `pick`. Its draw function receives a 420 × 190 drawing surface, the numeric control values in order, normalized playback time and the concept ID. Draw the example and return a sentence explaining the effect. Supply a duration in milliseconds for a custom animation. Otherwise, the player previews changes to one parameter. See `web/labs/core.js` for drawing helpers and `web/labs/game.js` for examples.

- `web/catalog.mjs` defines disciplines, search aliases, source links, sheet names, validation and default ordering.
- `web/pages.js` and `web/publish.mjs` define the public URLs, metadata and static HTML.
- `web/playback.js` controls visible previews, parameter comparisons and waveform playback.
- `web/scenery.js` and `web/patterns.js` draw shared scenery and visual patterns.
- `web/app.js`, `web/labs.css` and `web/style.css` implement the browser and prompt builder.

## Optional local references

The repository includes every interactive example. If all 14 original JPEGs listed in `web/catalog.mjs` are present beside `package.json`, the build also enables a reference gallery. These local inputs are excluded from Git. The default build loads them by relative path. To create an additional standalone copy with any enabled sheets embedded, pass an output path in an existing directory.

```sh
bun run build Tweakbook.html
```

The build includes DM Sans and Lucide with their license notices.
