---
name: seo-opportunity-scoring
description: "Score and rank keywords by opportunity using weighted multi-factor analysis"
version: 1.0.0
metadata:
  openclaw:
    emoji: "🎯"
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

# SEO Opportunity Scoring

Apply the expert scoring formula to rank all keywords by overall opportunity.

## Credentials Check

If `DATAFORSEO_LOGIN` or `DATAFORSEO_PASSWORD` are missing, tell the user:
> "DataForSEO credentials are not configured. Please run `seo-seed-discovery` first — it will guide you through the setup."

## When to Use

After `seo-serp-analysis` has completed with `serp-deep.json` and `backlinks.json`.

## Prerequisites

- Workspace with `metrics.json`, `serp-deep.json`, `backlinks.json`
- User has provided their site's approximate Domain Authority (or use default of 30)

## Procedure

### Step 1: Filter Low-Quality Keywords

```bash
node {baseDir}/scripts/keyword-filter.ts --workspace <workspace_path>
```

Removes navigational, brand, and zero-value keywords. Writes `filtered.json`.

### Step 2: Calculate Opportunity Scores

```bash
node {baseDir}/scripts/opportunity-score.ts --workspace <workspace_path> --domain <user_domain>
```

Applies the weighted scoring formula:
- Commercial Value Score (30%) — CPC, ads, SaaS in SERP
- SERP Winability (25%) — average top-10 DR, UGC presence, weak domains
- Volume Potential (20%) — volume + trend direction
- Business Fit (15%) — intent alignment with business model
- Authority Match (10%) — KD vs site DA

Writes `scored-keywords.json`.

## Expert Analysis Framework

Review the scored keywords as a senior SEO strategist:

1. **Top Opportunities**: Present the A-grade and B-grade keywords with score breakdowns
2. **Quick Wins**: Highlight keywords where the domain can rank within 3 months
3. **Strategic Long-term**: Identify high-value keywords requiring authority building
4. **Score Patterns**: Are commercial keywords scoring differently from informational ones?
5. **Business Alignment**: Do the top-scoring keywords align with the user's business goals?

## Output Format

- **Scored Keywords Table** sorted by opportunity score (top 30)
- **Quick Win List** with estimated time-to-rank
- **Score Distribution** (A/B/C/D/F counts)
- **Per-keyword Score Breakdown** for top 10
