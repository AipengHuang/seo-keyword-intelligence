---
name: seo-keyword-expansion
description: "Expand keyword candidates using autosuggest, related keywords, and community mining via DataForSEO"
version: 1.0.0
metadata:
  openclaw:
    emoji: "📡"
    homepage: https://github.com/AipengHuang/seo-keyword-intelligence
    primaryEnv: DATAFORSEO_LOGIN
    envVars:
      - name: DATAFORSEO_LOGIN
        required: true
        description: "DataForSEO account email. See seo-seed-discovery for setup instructions."
      - name: DATAFORSEO_PASSWORD
        required: true
        description: "DataForSEO account password."
    install:
      - kind: node
        package: seo-skill-core
---

# SEO Keyword Expansion

Expand seed keywords into a comprehensive candidate pool using multiple discovery methods.

## Credentials Check

If `DATAFORSEO_LOGIN` or `DATAFORSEO_PASSWORD` are missing, tell the user:
> "DataForSEO credentials are not configured. Please run `seo-seed-discovery` first — it will guide you through the setup."

## When to Use

After `seo-seed-discovery` has completed. Requires `config.json` and `competitors.json` in the workspace.

## Prerequisites

- Workspace with `config.json` (from init-workspace)
- `competitors.json` and `competitor-keywords.json` present

## Procedure

### Step 1: Google Autocomplete Mining

```bash
node {baseDir}/scripts/autosuggest.ts --workspace <workspace_path>
```

Mines Google Autocomplete suggestions for seed keywords. Reveals long-tail patterns users actually search. Writes `autosuggest.json`.

### Step 2: Related Keywords Discovery

```bash
node {baseDir}/scripts/related-keywords.ts --workspace <workspace_path>
```

Finds semantically related keywords via DataForSEO Labs. Writes `related.json`.

### Step 3: Keyword Suggestions

```bash
node {baseDir}/scripts/keyword-suggestions.ts --workspace <workspace_path>
```

Gets AI-powered keyword suggestions from DataForSEO. Writes `suggestions.json`.

### Step 4: Reddit Community Mining (via SERP)

```bash
node {baseDir}/scripts/reddit-serp-mining.ts --workspace <workspace_path>
```

Searches `site:reddit.com` via SERP to discover how real users discuss topics. Extracts question patterns and pain points. Writes `reddit-insights.json`.

## Expert Analysis Framework

As an expert SEO analyst, evaluate the expanded keyword pool:

1. **Long-tail Gems**: Identify high-specificity keywords from autocomplete that signal strong intent
2. **Content Cluster Seeds**: Group related keywords into potential topic clusters
3. **User Language Patterns**: What terminology do real users (especially from Reddit) use vs. industry jargon?
4. **PSEO Patterns**: Are there repeatable keyword patterns (e.g., "[tool] for [industry]") suitable for programmatic SEO?
5. **Intent Signals**: Pre-classify keywords by likely intent based on modifiers and context

## Output Format

- **Total Candidates Found** (by source)
- **Top 20 High-Potential Keywords** with reasoning
- **Identified Keyword Clusters** (topic groups)
- **Reddit Pain Points** (user questions and concerns)
- **PSEO Pattern Candidates** (if any detected)
