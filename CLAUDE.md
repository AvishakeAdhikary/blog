@AGENTS.md

## Claude Code specifics

- Build and test exactly as deployed: `NEXT_PUBLIC_BASE_PATH=/blog` for `npm run build` and `npm test`
  (in Git Bash also `MSYS_NO_PATHCONV=1`, or the path is rewritten to a Windows path).
- Facts about the author come from the knowledge base (see AGENTS.md). If one is wrong, tell the
  owner; never patch it into `content/site.json` or `content/about.md`.
- Existing posts are the owner's writing: edit them only when asked.
