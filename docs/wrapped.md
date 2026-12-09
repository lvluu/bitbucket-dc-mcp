# Year recap ("Bitbucket Wrapped")

A story-style recap of your year, built from the Bitbucket REST API as the token's user: commits (default branch of every
repo you opened a PR in, plus your personal repos), pull requests, files changed, languages, streak, busiest day, reviews approved.
Output is one self-contained HTML page (slides, then a bento / list / poster card in five colours) or the raw numbers as JSON.

```bash
BITBUCKET_URL=https://bitbucket.example.com BITBUCKET_TOKEN=... \
  npx -y @shibainu16/bitbucket-dc-mcp wrapped --open
```

| Flag | Meaning |
|------|---------|
| `--year 2025` | year to recap (default: this year) |
| `--out file.html` | output path (default `bitbucket-wrapped-<year>.html`) |
| `--json` | print the numbers as JSON instead of HTML |
| `--open` | open the page in the default browser |

The tool is not installed: `npx` fetches it, runs it and leaves only the HTML file.

**HTTP route.** With `MCP_TRANSPORT=http`, `GET /wrapped?year=2026` returns the page and `?format=json` the numbers
(cached 10 minutes per year). When `MCP_AUTH_TOKEN` is set the route needs `Authorization: Bearer <token>` like `/mcp`.

A run makes one request per merged PR for its file list, so a big server takes a few minutes. Language shares count code
files only (`.md`, `.json`, `.xml`, `.yaml` are ignored); line counts are not available from the API, so the recap uses files.
