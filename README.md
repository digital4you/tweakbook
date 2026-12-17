# Tweakbook

*See it. Tweak it. Prompt it.*

[Open Tweakbook](https://tweakbook.dev/), an interactive encyclopedia for people who build things.

Explore 2,030 concepts across 31 disciplines, from typography, CSS layout, UI aesthetics and game engineering to SEO, security, networking, growth & copywriting, computer vision, agent interfaces, programming, sound and cinematography. Every entry has a visual example, adjustable parameters, an explanation and a prompt that updates with your choices.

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

Every discipline and concept has a link you can share, such as [Visual Design](https://tweakbook.dev/disciplines/design/) or [X-height](https://tweakbook.dev/concepts/x-height/). The gallery shows the first cards while the app loads. Concept links open the interactive example. If JavaScript is disabled or the app script fails to load, you can browse the directory and read definitions, sample prompts and related links.

The public build generates a [sitemap](https://tweakbook.dev/sitemap.xml), crawler instructions, page metadata and structured data. It excludes local reference sheets.

## Find a concept without knowing its name

As you approach the end of the gallery or list, the next 24 results appear automatically. The **Show more** button also works from the keyboard. Changing the search or filters starts a fresh list.

Describe what you see or want to change. Try **the page jumps when images load** to find **Layout shift**, or **my search fires on every keystroke** to find **Debouncing**. Focus the empty search box to try examples from the current topic. Use the arrow keys and Enter to choose one.

Try **the bot cuts me off when I pause** for **Semantic VAD**, **understand a screenshot** for **Screen Parsing**, or **keep track of who said what** for **Speaker Diarization**. You can also use an abbreviation like **OCR** or **MCP**.

Compare up to three possibilities, change a setting or select **Tweak** to open the full example. Try **make my website feel more premium** and narrow it to typography, spacing, colors, motion or lighting. A request like **a floating glass navigation bar that shrinks when scrolling and smoothly springs back** has several parts. Scroll the combined example, then use **Add all to prompt** to collect the concepts. An empty task starts with your original words.

Search runs locally. Keywords, alternate names and typo correction work immediately. The hosted site fetches a roughly 4.9 MB index from the same domain on first use. It includes a quantized [Potion base 8M](https://huggingface.co/minishlab/potion-base-8M) vocabulary and two 256-dimensional vectors per concept. The offline file embeds the index. If it cannot load, keyword search still works. Queries stay in the browser. Short descriptions and unfamiliar wording can still produce unrelated matches.

Run `bun bench/run.mjs` to measure retrieval on the authored requests in `bench/queries.txt`. Add `DETAIL=1` to see misses. This is a development benchmark, with no user search logs. The single known example is reported separately. For a comparison on identical catalog data, pass an absolute path to an earlier standalone version of `web/search.js`. A single match counts if any acceptable term appears in the first three results. Compound coverage counts how many required concepts are present in a proposed combination or, without a combination, the first three results.

## Read with an agent

The Pages build publishes [llms.txt](https://tweakbook.dev/llms.txt) with one description and Markdown link per concept, a structured [catalog.json](https://tweakbook.dev/catalog.json) with fields, aliases, anti-pattern links and contrast pairs, and a drop-in [skill.md](https://tweakbook.dev/skill.md) guide you can install into your coding agent. For a shorter route, start with the [discipline index](https://tweakbook.dev/index.md), then open a subject such as [Animation](https://tweakbook.dev/disciplines/motion/index.md) or [SEO & Search](https://tweakbook.dev/disciplines/seo/index.md). Each [concept page in Markdown](https://tweakbook.dev/concepts/staggered-motion/index.md) includes a prompt using the default settings, available controls, a check, contrast notes when nearby terms are often confused, remedies for tagged anti-patterns, and a link to the interactive example.

You can also query Tweakbook locally without fetching the full index into context, using the built-in CLI or stdio MCP server (reusing the same hybrid keyword + Potion-8M search index, with zero extra dependencies):

```sh
bun run find "stop google indexing duplicate sort urls" --json
bun run tweakbook get canonical-url --stack http --json
bun run tweakbook compare debouncing throttling
bun run tweakbook translate "pin the header, fade cards in one after another, prevent double-clicking pay"
bun run tweakbook skill > SKILL.md
```

Or register the MCP server (`bun bin/tweakbook-mcp.mjs`) in your agent client (exposes `tweakbook_search`, `tweakbook_get`, `tweakbook_compare`, `tweakbook_translate_prompt`, and `tweakbook_list_disciplines`, plus `tweakbook://index` and `tweakbook://skill` resources):

```json
{
  "mcpServers": {
    "tweakbook": {
      "command": "bun",
      "args": ["bin/tweakbook-mcp.mjs"]
    }
  }
}
```

Try giving a browsing agent this request.

> Use https://tweakbook.dev/llms.txt to find the term for cards appearing one after another. Open the matching Markdown page. Write a prompt for a six-card gallery, explain the settings and link to the interactive example.

## Try an example

1. Search for **Coyote time**. Set the grace window to 100 ms and the jump to 125 ms after the edge. The player misses the jump.
2. Increase the grace window to 150 ms. Watch the next jump or scrub the timeline to see the same input succeed.
3. Choose **Copy prompt** for the implementation instructions with your settings. **Copy study prompt** asks for a worked example and an exercise.
4. Add **Input buffering** to the same prompt with **+**. In the builder, choose Apply, Learn or Review and describe your project. Copy the draft into your preferred tool.

## Control playback

Visible animations play automatically. Search keeps matching previews running. A filtered example resumes where it left off when it returns to view. Use the pause button beside the result count to turn off autoplay across the library.

**Reduced motion** in the sidebar stops gallery previews, timeline playback, animated effects and interface transitions. Drag a timeline to inspect individual frames. The switch follows your device setting until you make a choice. Your preference persists across reloads.

1,318 examples respond directly to your input. Try all 89 in **UX & Interaction**, all 50 in **Web & CSS**, all 50 in **Security & Networking** (from OAuth PKCE, SQL injection and AES-GCM to `Cache-Control`, HTTP/3, DNS and mTLS), all 50 in **Game Engineering** (netcode, ECS, combat frame data, 3D artifacts and spatial math), all 42 in **SEO & Search**, all 25 in **UI Aesthetics**, all 25 in **Growth & Copy**, or drag items in **Direct manipulation**. In **Rule of thirds**, drag the subject across the photo to change the framing. In **Debouncing**, type quickly and see when a search runs. Adjust the settings below an example to see how the prompt changes. Text entered into a sample form or scratchpad stays in that example.

All 66 **Agentic UI** examples wait for your input. Inspect a branch in **Agent tree**, approve one request in **Decision inbox**, or type a command in **Floating Command Palette**.

The computer-use lessons cover perception, desktop control, speech, agent decisions, memory, performance, macOS, local inference, interaction, safety and evaluation. Drag the boxes in [Intersection over Union](https://tweakbook.dev/concepts/intersection-over-union/) to measure their overlap. Swap the button in [Stale Element Detection](https://tweakbook.dev/concepts/stale-element-detection/) to see when a reference expires. These are local simulations with illustrative data. They never capture your screen, use a microphone, operate another app or run a live benchmark.

The other 712 examples have timelines. Some preview a range of values. Pause on a frame you like and choose **Use frame** to apply that value to your prompt. Moving a parameter directly stops the comparison. **Reset** restores the starting parameters.

The 130 playable **Sound & Music** examples start muted. Open **Bonk**, select **Unmute** and change its pitch while the audio loops. Compare the pitch drop with the noisy attack of **Bang**. In **Impact layers**, adjust the transient, body and tail separately. **Mute** silences playback. Your choice carries between examples until you reload the page. Closing a lesson or hiding the tab stops playback. Gallery cards stay silent. Reduced motion lets you hear a loop with a stationary waveform. Start with your device volume low.

[Sound effect naming](https://tweakbook.dev/concepts/sound-effect-naming/) lets you look up 753 categories by sound, action or code and assemble a sample filename. The [Markdown page](https://tweakbook.dev/concepts/sound-effect-naming/index.md) lists every code. The public-domain [Universal Category System](https://universalcategorysystem.com/) snapshot in `web/explorations/ucs.json` preserves the CatID, category, subcategory and English synonyms from the [UCS 8.2.1 CSV](https://raw.githubusercontent.com/jmrsound/ucs-tools/7c164749a44edfa5fa655a40aa21a9fcec0478ce/src/ucs_tools/data/ucs_v8.2.1.csv). Category codes are case sensitive in generated filenames.

Press `/` to search, Enter to open the first result and Escape to close a panel. Open **All topics** to search the topics in the current discipline. The arrow keys move through matching topics. The neighboring menu sorts the results.

Bookmarks, parameters, selected concepts, theme and view preferences use browser storage when available. Moving the HTML file or switching browsers may give you separate preferences. Copy edited drafts before changing the task, mode, selection or parameters, or reloading the page.

Examples are simplified teaching models with illustrative data. Physics, shading and statistical examples isolate specific relationships. Check the settings against your target engine, input data or device before using them in production.

## Edit the collection

Standalone lessons use one file per discipline in `library/`. A section begins with `# Topic|art key`. A third field can identify one of the numbered reference sheets. Add a line under the relevant topic using five pipe-separated fields.

```text
Concept name|search terms|Plain-language explanation.|Action to try.|How can you tell whether it worked?
```

Keep concept names unique. Names generate the IDs used for bookmarks, illustrations and resource links. If you rename a concept, update its ID references in `web/`.

Give each concept a line in `library/descriptions/<discipline>.txt` using `id|plain-language description|optional extra keywords`. Write it in the words someone might type before learning the term. Both the browser search and agent index use this text. Run `bun run check` to catch missing, misplaced or duplicate IDs.

Register each new example in a module under `web/labs/`. Import new modules in `web/labs/index.js`. Give the example at least two controls using `range` or `pick`. Its draw function receives a 420 × 190 drawing surface, the numeric control values in order, normalized playback time and the concept ID. Draw the example and return a sentence explaining the effect. Supply a duration in milliseconds for a custom animation. Otherwise, the player previews changes to one parameter. See `web/labs/core.js` for drawing helpers and `web/labs/game.js` for examples.

For a related set of examples, use `series` from `web/studies/series.js` to register the lesson text, controls and renderer together. Import the module in `web/studies/index.js`. These entries join the same catalog automatically. See `web/studies/charts.js` for an example.

- `web/catalog.mjs` defines disciplines, search aliases, source links, sheet names, validation and default ordering. Add further reading by concept ID or topic in `web/reading.mjs`.
- `web/agent-example.js` renders the agent simulations and their available actions.
- `web/explorations/` contains interactive lessons from the reading list. Use `collection()` for a draggable example, `fx()` for an audible one, and `reading.mjs` to connect them to references.
- `web/field/` contains game art, sound-adjacent interaction and rendering lessons. They illustrate mechanisms with simplified scenes. Vendor-specific upscaling examples show model inputs and visual tradeoffs without running vendor engines.
- `web/discovery.mjs` and `web/contrasts.mjs` build discovery observations, curated "X vs Y" contrast pairs and anti-pattern remedy links. `web/semantic/build.mjs` creates search vectors during each build. Run `bun web/semantic/pack.mjs` only to regenerate the checked-in vocabulary from the pinned, checksum-verified model files.
- `web/seo/` contains the interactive **SEO & Search** discipline (crawling, on-page, structured data, Web Vitals and AI search).
- `web/webdev/` contains the interactive **Web & CSS** discipline (layout, cascade & units, modern CSS, browser rendering and frontend architecture).
- `web/security/` contains the interactive **Security & Networking** discipline (auth & identity, web vulnerabilities, cryptography, HTTP & APIs, and networking & protocols).
- `web/gamedev/` contains the interactive **Game Engineering** discipline (multiplayer netcode, engine architecture, combat & game feel, 3D artifacts & pipelines, and game math & spatial structures).
- `web/aesthetics/` contains the interactive **UI Aesthetics** discipline (modern & tactile UI, retro & futurist movements, and art & editorial styles).
- `web/growth/` contains the interactive **Growth & Copy** discipline (copywriting frameworks, pricing & growth metrics, and deceptive UX & dark patterns).
- `web/agent-api.mjs`, `bin/tweakbook.mjs` and `bin/tweakbook-mcp.mjs` expose local search, lookup, comparison, prompt translation and MCP stdio tools over the same catalog and semantic index.
- `web/computer/` registers interactive simulations by topic. Each lesson supplies its title, plain-language description, definition, prompt, experiment and optional links to existing lessons. Add alternate search phrases in `queries.mjs`. The same descriptions and phrases appear in `llms.txt`.
- `web/live/` adds hands-on interactions to existing examples. Register a concept with `teach` or an entire topic with `topic`. The gallery uses the original drawing as a still preview.
- `web/pages.js` and `web/publish.mjs` define the public URLs, metadata and static HTML.
- `web/playback.js` controls visible previews, parameter comparisons and waveform playback.
- `web/scenery.js` and `web/patterns.js` draw shared scenery and visual patterns.
- `web/app.js`, `web/labs.css` and `web/style.css` implement the browser and prompt builder.

## Optional local references

The repository includes every interactive example. If all 14 original JPEGs listed in `web/catalog.mjs` are present beside `package.json`, the build also enables a reference gallery. These local inputs are excluded from Git. The default build loads them by relative path. To create an additional standalone copy with any enabled sheets embedded, pass an output path in an existing directory.

```sh
bun run build Tweakbook.html
```

The build includes DM Sans, Lucide and a quantized Potion vocabulary with their license notices.
