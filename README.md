# Field Notes for abudu.dev

This is the editable Quarto project. It includes four sample posts, two writing templates, an illustrated homepage, full-text search, a dark theme, and two interactive evaluation examples. The sample posts are starting material to edit or remove. The AI examples use fictional data. The reading note credits Hamel Husain and Shreya Shankar.

## Start with a reading note

1. Install [Quarto](https://quarto.org/docs/get-started/). This project was tested with Quarto 1.11.10. No Python or Node installation is needed for these sample posts.
2. Open this folder in your text editor. In a terminal in the same folder as `_quarto.yml`, run `quarto preview`. This opens your local copy and refreshes it when you save.
3. Create `posts/my-first-note/`. Copy `_templates/reading.qmd` into it and rename the copy `index.qmd`.
4. Replace the title, description, source link, and prompts. Start with one idea from an essay, an example from your own experience, and a question you still have.
5. Change `date: today` to the actual publication date in YYYY-MM-DD format so the date stays fixed. Keep `draft: true` until you want the piece in the published website. Remove that line when ready.
6. Run `quarto render` for a clean build. The generated website is in `dist/`. Keep editing the source files because rendering replaces the output.

Quarto preview shows drafts. A normal render excludes their content under this project's [draft settings](https://quarto.org/docs/websites/website-drafts.html). In a public GitHub repository readers can still see the source and Git history of drafts. Keep any sensitive material outside the repository.

## Where to write

| Goal | File or setting |
|---|---|
| Write about a test or experiment | Copy `_templates/post.qmd` into a new post folder as `index.qmd` |
| Write a reading note | Use `_templates/reading.qmd` |
| Write an essay | Start from either template and use `categories: [Essays]` |
| Set the topic filter | Use one of `[AI Evaluation]`, `[Reading Notes]`, or `[Essays]` in the post metadata |
| Choose a drawing | Set `sketch` to `compass`, `book`, `pencil`, or `binoculars` |
| Personalize the introduction | Edit the homepage text in `_parts/title-block.html` and the description in `index.qmd` |
| Change the About page | Edit `about.qmd` |
| Adjust colors, type or spacing | Edit `assets/site.css` |

Use a short lowercase folder name with hyphens. The folder name becomes the URL. Keep one post per folder. Quarto lists the latest dates first. The optional `sequence` field orders posts that share a date. The homepage and search index update when you render.

Read the [Quarto blog guide](https://quarto.org/docs/websites/website-blog.html) for more options. For computational posts, see [Using Python](https://quarto.org/docs/computations/python.html). Install Python, Jupyter and your analysis dependencies in each environment where you execute code, including CI if you render live computations there. Plain Python code examples in fenced blocks do not execute.

## Publish on GitHub Pages

Use **Settings → Pages → GitHub Actions** as the repository's publishing source. Each push to `main` runs **Publish Field Notes**, which renders the site with Quarto and deploys the contents of `dist/`. Check the **Actions** tab for the live link or use **Run workflow** to redeploy the same revision.

Keep `_quarto.yml` at the repository root and commit `.github/workflows/pages.yml`. Keep generated output out of Git. The custom domain is managed in **Settings → Pages**. After the initial setup, publishing a new post only requires pushing the source to `main`.

## Credits

The project uses local Source Serif 4, DM Sans, and IBM Plex Mono font files. Their licenses are included in `assets/fonts/`. The landscape and article illustrations were generated for this site.
