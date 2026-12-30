# Personal blog

A Jekyll site that GitHub Pages builds by itself.

## Publish

1. In this repository, open Settings > Pages. Under Source choose "Deploy from a branch", then `main` and `/ (root)`.
2. The site appears at https://dawnp0h.github.io/vault/, usually within a few minutes. Every later commit to `main` updates it.

## Add content

- **Reviews:** add a file to `_reviews` named like `my-review.md`. Copy the top of `_drafts/review-template.md`, set the title and date, then write below it.
- **Projects:** on a public repository's page, click the gear beside About and add the topic `portfolio`. It shows with its name and description. Remove the topic to hide it.
- **Books, music, movies and shows, mobile games, board games, notable figures, snippets:** edit the matching file in `_data`. Each one starts with a short note on its format.
- **Skills:** add lines to `_data/skills.yml`.
- **Title and intro line:** edit `_config.yml`.
