# Afterglow Portfolio — Interactive project journey

A buildless portfolio with a project-linked flight map, sunset transitions, 3D project stack, GitHub activity, and a separate supplementary project workroom.

## Start locally
Open a terminal in this folder and run:
    python -m http.server 8000 --directory dist
Open http://localhost:8000 in your browser.

Use a local server (rather than double-clicking index.html) so JavaScript modules load correctly.

## Deploy to Vercel
Import the extracted folder into a Git repository and select the Other framework preset. Set Output Directory to dist, with no build command required. The included source is an export of the existing private preview; publishing it elsewhere is your choice.

## Test
    node tests/signal-flight.cjs
    node tests/packet-run.cjs

## Structure
dist/ — all web assets, HTML, CSS, JS and local vendor libraries
tests/ — flight and puzzle logic tests
DESIGN.md — design notes

The original private hosting identity and Git credentials are not included.
