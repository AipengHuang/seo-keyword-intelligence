---
name: seo-keyword-strategy
description: "Generate keyword strategy with clustering, PSEO detection, and content roadmap"
version: 1.0.0
metadata:
  openclaw:
    emoji: "🗺️"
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

# SEO Keyword Strategy

Generate the final keyword strategy: content clusters, PSEO opportunities, and implementation roadmap.

## Credentials Check

If `DATAFORSEO_LOGIN` or `DATAFORSEO_PASSWORD` are missing, tell the user:
> "DataForSEO credentials are not configured. Please run `seo-seed-discovery` first — it will guide you through the setup."

## When to Use

After `seo-opportunity-scoring` has produced `scored-keywords.json`. This is the **final skill** in the workflow.

## Prerequisites

- Workspace with `scored-keywords.json`
- All prior analysis data available in workspace

## Procedure

### Step 1: Detect PSEO Patterns

```bash
node {baseDir}/scripts/pseo-detect.ts --workspace <workspace_path>
```

Identifies programmatic SEO patterns — repeatable keyword templates that can be scaled with template-based pages. Writes `pseo-patterns.json`.

### Step 2: Generate Final Report

```bash
node {baseDir}/scripts/export-report.ts --workspace <workspace_path>
```

Aggregates all data into a comprehensive strategy report. Writes `report.json`.

## Expert Analysis Framework

As a chief SEO strategist, synthesize all data into actionable strategy:

1. **Priority Keywords**: Final selection of keywords to target, ordered by implementation priority
2. **Content Clusters**: Group keywords into topic clusters with pillar-spoke structure
3. **PSEO Opportunities**: Templates that can generate 50-500 pages from patterns
4. **Content Calendar**: Suggested 3-month implementation timeline
5. **Resource Allocation**: Which keywords need new content vs. optimizing existing pages
6. **Expected Outcomes**: Projected traffic impact based on volume and expected ranking positions

## Output Format

### Executive Summary
- Total keywords analyzed, total selected
- Estimated monthly search volume opportunity
- Top 3 strategic recommendations

### Keyword Groups (by content cluster)
For each cluster:
- Pillar keyword + supporting keywords
- Recommended page type (blog, landing page, comparison, tool)
- Priority score and expected difficulty

### PSEO Playbook (if patterns found)
- Template pattern
- Number of potential pages
- Estimated total volume

### 90-Day Content Roadmap
- Month 1: Quick wins and low-KD keywords
- Month 2: Medium-difficulty commercial keywords
- Month 3: Pillar content and authority-building keywords

### Data Export
All data is available in the workspace directory for further analysis.
