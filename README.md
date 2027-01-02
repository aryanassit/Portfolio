# Afterglow Portfolio — Engineering case studies

A buildless, single-page portfolio with a sunset-to-night background, a custom pixel portrait, real project screenshots, interactive system walkthroughs, and refreshable GitHub repository activity.

## Run locally

    python -m http.server 8000 --directory dist

Open http://localhost:8000 in your browser.

## Deploy to Vercel

Import the project into Git and choose the Other framework preset. Set Output Directory to dist. No build command is required.

## Technical design

The active entry point is dist/index.html. Shared style.css and system.css establish the sunset and typography; onepage.css and portfolio.css apply the current layout. site.js manages scroll lighting, stats, spotlight and navigation; sky.js animates stars; case-studies.js implements accessible project tabs, deep links and clickable architecture stages. The older flight and arcade source files are retained for historical reference, but not loaded by the page. Hybrid Malware Analysis is a work in development; its proposed workflow is explicitly distinguished from the implemented projects.

## Checks

    node --check dist/site.js
    node --check dist/sky.js
    node --check dist/case-studies.js

The archived arcade tests can also be run, but they aren't part of the current user-facing site.
