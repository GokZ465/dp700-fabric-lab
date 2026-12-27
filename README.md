# FabricLab — Interactive Microsoft Fabric / DP-700 Practice

**Browser-based learning simulator · SQL / KQL / PySpark practice · Adaptive quizzes**

[**Try FabricLab**](https://dp700-fabric-lab.vercel.app) · [Microsoft DP-700 study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-700)

FabricLab is a free, unofficial practice environment for exploring Microsoft Fabric data engineering concepts **without provisioning a paid Fabric workspace**.

## Why I built it

Reading documentation is useful, but practicing data pipelines, querying, and troubleshooting makes technical concepts easier to retain. This project combines guided exercises, browser-based editors, mock assessments, and progress tracking in one interface.

## Features

| Area | What the simulator offers |
| --- | --- |
| Guided practice | Six guided labs using sample data |
| Pipeline builder | Drag-and-drop pipeline exercises |
| Query editors | SQL, KQL, and PySpark with a **limited, simulated subset** of operations |
| Questions | 520 generated variants from 26 original patterns, plus 82 community questions |
| Exams | Three 50-question timed mocks and adaptive 12-question practice |
| Dashboard | Local readiness indicators and topic-specific feedback |

> **Scope:** This is a learning simulator, not a connection to Microsoft Fabric compute. The editors do not implement full SQL, KQL, or PySpark engines. Mock results are not predictions of actual exam outcomes.

## Weak spots and coaching

Open **Weak spots** to review ten DP-700 skills, flag questions, rate confidence, and practice mistakes on a 1, 3, 7 and 14 day schedule. Choose **Export report** to copy a coaching prompt with up to ten examples or download TXT or JSON. JSON includes all review items outside active mocks. No report is transmitted automatically. Progress is specific to the browser and website address. Use **Move progress** to import an older browser backup. Prior answers count toward accuracy, while confidence and repeat tracking start with this update.

## Technology and architecture

- Static HTML/CSS/JavaScript application in `dist/`
- Browser-side interaction and sample data
- Local browser storage for progress
- No backend, account registration, Fabric subscription, or API keys required

## Run locally

```bash
git clone https://github.com/GokZ465/dp700-fabric-lab.git
cd dp700-fabric-lab
python -m http.server 8080 --directory dist
```

Then open `http://localhost:8080`. Alternatively open `dist/index.html` directly in a modern browser.

## Content, licensing, and limitations

Some community-provided questions and mocks are sourced from [kengio's DP-700 study guide](https://github.com/kengio/dp-700-study-guide). See [the bundled license](dist/LICENSE.txt) and distinguish those materials from generated practice variants. Exercise variants are derived from a smaller set of patterns—not hundreds of independently authored scenarios.

The app is an independent educational project and is **not affiliated with or endorsed by Microsoft**. Confirm current exam objectives and policies using official Microsoft Learn documentation.

## Author

[Gokul Eswaran Sabapathy](https://github.com/GokZ465) · [Portfolio](https://gokz-portfolio.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/gokul465/)
