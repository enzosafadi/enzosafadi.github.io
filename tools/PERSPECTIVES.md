# Publishing Perspectives

Only authorized repository editors can publish articles. Do not put private
drafts or confidential client data into this public repository.

**Editorial minimum:** Each article must be approximately one US Letter (8.5 × 11 inch) page or longer. The publishing check requires at least 550 English body words (excluding title and section headings). Expand brief ideas with substantive analysis, examples and practical guidance; always preserve the owner’s longer contributions. Translated editions should preserve the content, not mechanically match English word counts.

1. Create a JSON file in perspectives/content, using an existing article as
   the template. Each article has a unique slug, publication date, author,
   category, and text in English, French, Arabic, Spanish, and Brazilian
   Portuguese. Original writing and translated editions should preserve the
   same claims and qualifications.
2. Run `python tools/build_perspectives.py` from the repository root.
3. Run `python tools/build_perspectives.py --check` and review the generated
   pages, sitemap, canonical URLs, translations, and navigation links.
4. Open a pull request and have the owner approve publication. Merge only
   after checks pass; GitHub Pages publishes the resulting static pages.
5. Check the public homepage, index and article, and any new language URLs.

Editing and publishing happen through the owner-controlled GitHub workflow.
There is no public editing form or client-side admin password. Feedback
activation is a separate deployment; see tools/perspectives-voting/README.md.
