---
name: seo-seed-discovery
description: "Discover seed keywords and SEO competitors from SERP data using DataForSEO API"
version: 1.0.0
metadata:
  openclaw:
    emoji: "🔍"
    homepage: https://github.com/AipengHuang/seo-keyword-intelligence
    primaryEnv: DATAFORSEO_LOGIN
    envVars:
      - name: DATAFORSEO_LOGIN
        required: true
        description: "DataForSEO account email. Register free at https://dataforseo.com — starts with ~$10 trial credit."
      - name: DATAFORSEO_PASSWORD
        required: true
        description: "DataForSEO account password."
    install:
      - kind: node
        package: seo-skill-core
---

# SEO Seed Discovery

Identify seed keywords and discover real SEO competitors through SERP analysis.

## First-Time Setup

If `DATAFORSEO_LOGIN` or `DATAFORSEO_PASSWORD` are not configured, guide the user through setup:

1. Ask: "Do you have a DataForSEO account? If not, it takes 2 minutes to register at https://dataforseo.com — they give ~$10 free trial credit, which is enough for dozens of analyses."
2. Ask the user to provide their **login email** and **password**.
3. Then guide them to configure credentials using one of these methods:

   **Method A — OpenClaw UI (macOS):**
   > Skills → seo-seed-discovery → Configure → enter email + password

   **Method B — openclaw.json:**
   ```json
   // ~/.openclaw/openclaw.json
   {
     "skills": {
       "entries": {
         "seo-seed-discovery": {
           "env": {
             "DATAFORSEO_LOGIN": "your@email.com",
             "DATAFORSEO_PASSWORD": "yourpassword"
           }
         }
       }
     }
   }
   ```

   **Method C — shell environment:**
   ```bash
   export DATAFORSEO_LOGIN=your@email.com
   export DATAFORSEO_PASSWORD=yourpassword
   ```

4. Once configured, restart the session and proceed with the analysis.

> **Cost estimate:** A full keyword analysis (seed → strategy) costs approximately $0.50–$1.00 in DataForSEO API credits. Repeated analyses on the same topic are free due to 1-hour caching.

## When to Use

When a user wants to start keyword research for a product, website, or business. This is always the **first skill** in the SEO workflow.

## Prerequisites

- `DATAFORSEO_LOGIN` and `DATAFORSEO_PASSWORD` configured (see First-Time Setup above)
- User provides: product description, target URL, or industry keywords

## Procedure

### Step 1: Initialize Workspace

```bash
node {baseDir}/scripts/init-workspace.ts --workspace <workspace_path> --domain <user_domain> --keywords '["keyword1","keyword2","keyword3"]'
```

Creates `config.json` in the workspace with project settings.

### Step 2: Discover SEO Competitors from SERP

```bash
node {baseDir}/scripts/serp-competitors.ts --workspace <workspace_path>
```

Searches seed keywords on Google via DataForSEO, identifies domains that repeatedly appear in top 10 results. Writes `competitors.json`.

### Step 3: Extract Competitor Keywords

```bash
node {baseDir}/scripts/competitor-keywords.ts --workspace <workspace_path>
```

For each discovered competitor, pulls their top organic ranking keywords. Writes `competitor-keywords.json`.

### Step 4: Keyword Gap Analysis

```bash
node {baseDir}/scripts/keyword-gap.ts --workspace <workspace_path>
```

Finds keywords competitors rank for but target domain does not. Writes `keyword-gap.json`.

## Expert Analysis Framework

After running the scripts, analyze the results as a **senior SEO strategist**:

1. **Competitor Landscape**: Which competitors appear most frequently? What type of content dominates (blog, product page, landing page)?
2. **Keyword Gap Opportunities**: Which competitor keywords represent untapped potential for the user's domain?
3. **Seed Quality Assessment**: Are the initial seed keywords too broad or too narrow? Suggest refinements.
4. **Content Gap Insights**: What content types or topics are competitors covering that the user is missing?

Present findings with data to support each recommendation.

## Output Format

Provide a structured report with:
- **Discovered Competitors** (domain, frequency in SERPs, estimated authority)
- **Top Keyword Gap Opportunities** (keyword, competitor position, estimated volume)
- **Recommended Seed Keywords** for expansion in the next step
- **Strategic Insights** based on competitive landscape
