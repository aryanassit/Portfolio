# Afterglow Portfolio — Engineering case studies

A buildless, single-page portfolio with a sunset-to-night background, a custom pixel portrait, real project screenshots, interactive system walkthroughs, and refreshable GitHub repository activity.

## Run locally

    python -m http.server 8000 --directory dist

Open http://localhost:8000 in your browser.

## Deploy to Vercel

Import the project into Git and choose the Other framework preset. The versioned `vercel.json` configures the output directory as `dist` and runs the same validation as GitHub Actions before deployment. No environment variables or deployment tokens are required. Keep `afterglow-v4` as the Production Branch.

## Technical design

The active entry point is dist/index.html. Shared style.css and system.css establish the sunset and typography; onepage.css and portfolio.css apply the current layout. site.js manages scroll lighting, stats, spotlight and navigation; sky.js animates stars; case-studies.js implements accessible project tabs, deep links and clickable architecture stages. The older flight and arcade source files are retained for historical reference, but not loaded by the page. Hybrid Malware Analysis is a work in development; its proposed workflow is explicitly distinguished from the implemented projects.

## Checks

    node tests/portfolio-check.cjs

The archived arcade tests can also be run, but they aren't part of the current user-facing site.

## CI/CD

GitHub Actions runs the portfolio validation on pushes and pull requests targeting `afterglow-v4`, and can also be started manually from the Actions tab. The dependency-free check verifies local assets, fragment links, accessibility references, loaded JavaScript syntax, project case-study tabs, stage selection, keyboard navigation, deep links, and activity-date helpers. It uses a minimal DOM model for controller tests rather than a real browser.

Vercel deploys automatically when connected to the repository through its Git integration. Its build command runs the same check before serving the static `dist` folder, so an unsuccessful check fails the deployment. No separate deployment workflow or credentials are needed.

Use a feature branch and pull request when you want GitHub checks and a Vercel preview before production. Direct commits to `afterglow-v4` trigger CI and, with Vercel configured for that production branch, a production deployment. Both are independent triggers; Vercel runs the validation itself. GitHub branch protection is optional and must be configured separately if required.
