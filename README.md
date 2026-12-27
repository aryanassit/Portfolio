# Aryan Sharma — Developer Portfolio

Personal portfolio for Aryan Sharma, a Computer Science Engineering student at K.R. Mangalam University focused on full-stack development and applied AI.

## Featured work

| Project | Overview | Links |
| --- | --- | --- |
| MockStar | AI-assisted mock interviews and feedback | [Demo](https://mockstar-7414.vercel.app/) · [Repository](https://github.com/aryanassit/MOCKSTAR) |
| NeuroTrade | Stock trend forecasting and news sentiment research | [Demo](https://ai-driven-stock-market-sentiment-pr.vercel.app/) |

The NeuroTrade demo is an educational research project, not investment guidance. Application sign-in may be required for live demos.

## Run locally

This portfolio is a static website. No package installation or API keys are needed.

```bash
git clone https://github.com/aryanassit/Portfolio.git
cd Portfolio
python -m http.server 8000
```

Open http://localhost:8000. On Windows, use `py -m http.server 8000` if needed.

## Quality checks

Run the dependency-free checks before publishing:

```bash
python scripts/check_portfolio.py
node --check assets/site.js
node scripts/check_behavior.cjs
```

For visual QA, open the local site at desktop and phone widths, tab through navigation, and select each project workflow step. The résumé links currently use an email request until a PDF is supplied.

## Maintenance

- Keep project descriptions factual and clearly distinguish team work from individual contributions.
- Verify live links and résumé assets before a release.
- Ensure keyboard navigation, small-screen layout, and reduced-motion preferences work.
- Keep API keys and other secrets out of the repository.

## Contact

[GitHub](https://github.com/aryanassit) · [LinkedIn](https://linkedin.com/in/aryan-sharma0815)
