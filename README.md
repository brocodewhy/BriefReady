# BriefReady

**Turn complex project requests into clear, structured, actionable briefs.**

BriefReady is an AI-powered brief analysis platform designed to help users understand project requirements before they begin development. It analyses a given request, identifies confirmed and unclear requirements, highlights missing information, verifies important details, and generates a structured brief.

The goal is simple: **less confusion, better planning, and more clarity before execution.**

---

## Overview

Project requirements are often incomplete, ambiguous, or scattered across lengthy descriptions. Misunderstanding them can lead to incorrect assumptions, wasted development time, and unnecessary rework.

BriefReady addresses this problem by using AI to transform raw project requests into structured, understandable briefs.

## Key Features

- **AI-Powered Analysis:** Analyse project requests using an AI-powered processing pipeline.
- **Requirement Classification:** Organise requirements into three categories:
  - Confirmed — clearly stated requirements.
  - Unclear — requirements that need clarification.
  - Missing — important details not provided.
- **Quote Verification:** Identify and verify relevant statements from the original request.
- **Structured Brief Generation:** Convert the analysis into a clear, organised brief.
- **Interactive Workflow:** Follow the five-stage process from request submission to final brief generation.
- **Animated Interface:** A clean, responsive interface with interactive visual elements and carefully designed motion.

## How It Works

BriefReady follows a five-step workflow:

| Step | Process | Description |
|---|---|---|
| 01 | Paste Request | Submit your project description or request. |
| 02 | AI Analysis | AI analyses the submitted information. |
| 03 | Classify Requirements | Requirements are categorised as Confirmed, Unclear, or Missing. |
| 04 | Verify Quotes | Important statements are checked against the original request. |
| 05 | Generate Brief | A structured brief is generated from the analysis. |

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework |
| React | User interface |
| TypeScript | Type safety |
| CSS | Styling and animations |
| Groq API | AI-powered analysis |
| Node.js | Runtime environment |

## Project Structure

```text
BriefReady/
├── app/
│   ├── api/
│   ├── about/
│   ├── how-it-works/
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── briefready-app.tsx
│   ├── request-panel.tsx
│   ├── results-panel.tsx
│   ├── workflow-timeline.tsx
│   ├── analysis-loading-overlay.tsx
│   └── site-motion.tsx
├── lib/
│   └── analysis.ts
├── public/
├── .env.local
├── .gitignore
├── package.json
└── README.md
```

*Note: The structure above highlights the main application files; your repository may contain additional files and folders.*

## Vision

BriefReady aims to make the initial stage of any project more organised and reliable.

Instead of jumping straight into development, users can first understand what is required, what is uncertain, and what information is missing.

**Because a well-understood brief is the first step towards a well-executed project.**
