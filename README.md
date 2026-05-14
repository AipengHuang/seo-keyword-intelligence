# SEO Keyword Intelligence Skills

A complete keyword research pipeline for AI agents. Turns a product description or domain into a prioritized keyword strategy — powered by DataForSEO API.

Works with **OpenClaw**, **Hermes Agent**, **Claude Code**, **Cursor**, and [50+ other agents](https://github.com/vercel-labs/skills#supported-agents).

---

## What It Does

```
Your domain / idea
       ↓
① seo-seed-discovery      → Find real competitors from SERP data
② seo-keyword-expansion   → Expand to 500–1000 candidate keywords
③ seo-keyword-metrics     → Bulk fetch volume, KD, search intent
④ seo-serp-analysis       → Deep SERP + domain authority (Backlinks)
⑤ seo-opportunity-scoring → Score every keyword with expert formula
⑥ seo-keyword-strategy    → Final strategy + PSEO patterns + 90-day roadmap
       ↓
Top 10 keywords with full justification
```

**Cost:** ~$0.50–$1.00 per full analysis (DataForSEO API). Repeated runs on same topic are free (1-hour cache).

---

## Installation

### One command — installs all 6 skills

```bash
# Install to OpenClaw
npx skills add AipengHuang/seo-keyword-intelligence -a openclaw

# Install to Hermes Agent
npx skills add AipengHuang/seo-keyword-intelligence -a hermes-agent

# Install to Claude Code
npx skills add AipengHuang/seo-keyword-intelligence -a claude-code

# Install to ALL detected agents at once
npx skills add AipengHuang/seo-keyword-intelligence
```

### Install a specific skill only

```bash
npx skills add AipengHuang/seo-keyword-intelligence --skill seo-seed-discovery -a openclaw
```

### List available skills before installing

```bash
npx skills add AipengHuang/seo-keyword-intelligence --list
```

---

## Setup: DataForSEO API Credentials

After installing, you need a DataForSEO account:

1. Register at **https://dataforseo.com** (free, ~$10 trial credit — enough for 10+ analyses)
2. Get your login email and password from the dashboard

### Configure credentials

**Option A — OpenClaw macOS UI:**
> Skills → seo-seed-discovery → Configure → enter email + password

**Option B — `~/.openclaw/openclaw.json`:**
```json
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

**Option C — Shell environment variables:**
```bash
export DATAFORSEO_LOGIN=your@email.com
export DATAFORSEO_PASSWORD=yourpassword
```

> Credentials only need to be configured once for `seo-seed-discovery`. All subsequent skills inherit them from the environment.

---

## Usage Examples

Once installed and credentials configured, just talk to your agent:

```
"My site is nanoskill.ai — find me 10 keywords I should target today"

"I'm building an AI writing tool. What keywords are my competitors ranking for that I'm not?"

"Help me plan 3 months of content for my SaaS blog on project management software"

"Find programmatic SEO opportunities for a city-based service directory"
```

The agent automatically runs the full pipeline and returns a strategy report.

---

## Skills Overview

| Skill | What It Does | API Cost |
|-------|-------------|---------|
| `seo-seed-discovery` | Finds competitors + keyword gaps from SERP | ~$0.08 |
| `seo-keyword-expansion` | Autocomplete + related + Reddit mining | ~$0.04 |
| `seo-keyword-metrics` | Bulk volume, KD, search intent | ~$0.25 |
| `seo-serp-analysis` | Deep SERP + domain authority (Backlinks) | ~$0.16 |
| `seo-opportunity-scoring` | Weighted multi-factor scoring | free (local) |
| `seo-keyword-strategy` | Clusters + PSEO patterns + 90-day roadmap | free (local) |

---

## Requirements

- **Node.js** ≥ 22.6.0
- **DataForSEO account** (https://dataforseo.com)

---

## Core Library

The skills share a common core library: [`seo-skill-core`](./packages/core)

```bash
npm install seo-skill-core
```

---

## Update Skills

```bash
npx skills update --all
```

---

## License

MIT
