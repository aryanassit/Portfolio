# Aryan Sharma — Developer Portfolio

Personal portfolio for Aryan Sharma, a Computer Science Engineering student at K.R. Mangalam University focused on full-stack development and applied AI.

## Featured work

| Project | Overview | Links |
| --- | --- | --- |
| MockStar | AI-assisted mock interviews and feedback | [Case study](projects/mockstar.html) · [Demo](https://mockstar-7414.vercel.app/) · [Repository](https://github.com/aryanassit/MOCKSTAR) |
| NeuroTrade | Stock trend forecasting and news sentiment research | [Case study](projects/neurotrade.html) · [Demo](https://www.neurotradeai.tech/) · [Team repository](https://github.com/LUcky220529/AI-Driven-Stock-Market-Sentiment-Prediction-System) |
| FinTrack | Flask finance tracker with transactions, reports and exports | [Case study](projects/fintrack.html) · [Repository](https://github.com/aryanassit/FINTRACK_PROJECT) |

The NeuroTrade demo is an educational research project, not investment guidance. Application sign-in may be required for live demos.

## Run locally

This portfolio is a static website. No package installation or API keys are needed.

```bash
git clone https://github.com/aryanassit/Portfolio.git
cd Portfolio
python -m http.server 8000
```

Open http://localhost:8000. On Windows, use `py -m http.server 8000` if needed.

## Site structure

```text
index.html                  Portfolio overview, skills, education, and contact
projects/mockstar.html      MockStar technical case study
projects/neurotrade.html    NeuroTrade technical case study
projects/fintrack.html      FinTrack technical case study
assets/styles.css           Shared design system and responsive/print styles
assets/site.js              Progressive enhancements for the overview
assets/motion.css           Shared motion, view transitions and interaction styles
assets/motion.js            One-time, non-blocking viewport motion
assets/project-filter.js    Accessible homepage project category browsing
assets/Aryan-Sharma-Resume.pdf  Authorized public résumé download
scripts/                    Dependency-free quality checks
```

The case studies explain the team's architecture, Aryan's documented or previously provided responsibilities, key design choices, and limitations without inventing performance metrics. They link to the corresponding project repositories. The [owner-authorized résumé PDF](assets/Aryan-Sharma-Resume.pdf) is served as a local download. Replace it only with an explicitly authorized public copy. Project demonstrations may require sign-in or a running backend.

## Quality checks

Run the dependency-free checks before publishing:

```bash
python scripts/check_portfolio.py
node --check assets/site.js
node scripts/check_behavior.cjs
node --check assets/motion.js
node scripts/check_motion.cjs
node --check assets/project-filter.js
node scripts/check_project_filter.cjs
python scripts/check_http.py
```

For visual QA, open the overview and all three case studies at desktop and phone widths, tab through navigation, select each project workflow step, try the résumé links, and check print preview. The static checks also verify the three case studies, captioned architecture figures, distinct homepage action names, cross-case navigation and the current NeuroTrade demo URL. The local HTTP smoke check serves the actual public files at a repository-style subpath and checks all pages, static assets and the résumé. These checks do not certify the availability of external demo websites.

## Interaction and motion

The site preserves readable content without JavaScript. Project categories filter the overview only after the script is ready; native deep links restore filtered-out cards. Entrance motion is short and non-blocking, keyboard controls work independently, and CSS/JS motion respects the operating system reduced-motion preference. Same-origin view transitions are a progressive enhancement: unsupported browsers navigate normally.

## Continuous integration

The repository includes a read-only GitHub Actions workflow that runs the same dependency-free checks on pushes to main and pull requests. It uses Python 3.12 and Node.js 22, checks the static HTTP delivery under a repository subpath, and does not deploy or modify the site.

## Maintenance

- Keep project descriptions factual and clearly distinguish team work from individual contributions.
- Verify live links and résumé assets before a release.
- Ensure keyboard navigation, small-screen layout, and reduced-motion preferences work.
- Keep API keys and other secrets out of the repository.

## Contact

[GitHub](https://github.com/aryanassit) · [LinkedIn](https://linkedin.com/in/aryan-sharma0815)

### Visual system

The screen-only editorial art direction is in `assets/design.css`. It layers the existing responsive and print foundations with large typography, square-edged layouts, project-specific schematic illustrations and a restrained forest-green accent. The diagrams are conceptual descriptions of actual functionality, not screenshots or fabricated output. The existing workflow controls update their highlighted stage without extra dependencies.

The flowing multicolor screen palette is layered in `assets/flow-colors.css`: one continuous aurora background, transparent section surfaces and open workflow controls, with static/reduced-motion and forced-color fallbacks. The print view is unchanged.

The homepage includes the original canvas signal map, a real NeuroTrade landing-page image and scoped Portfolio main branch activity. The activity chart has a verified static snapshot, refreshes on visitor request from the public GitHub API, labels AI-assisted work, and retains the snapshot when rate-limited or offline. Run `node scripts/check_activity.cjs` for date/count tests.
