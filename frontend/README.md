# RattlerTech Synthetic Demo

This static React demo uses only fictional users, tickets, categories, and assignments. It makes no API or database requests. Creating tickets and changing staff fields only update in-memory browser state; refreshing resets the demo.

## Run locally

In `frontend`, run `npm install` and `npm run dev`, then open the local URL printed by Vite. Run `npm run lint` and `npm run build` to validate the app.

Use the sign-in buttons to explore as a fictional student or technician. No credentials are needed.

## GitHub Pages

The workflow in `.github/workflows/pages.yml` lints and builds the static site when `main` or the integration branch is updated. It deploys to GitHub Pages when Pages has been enabled for the repository. The build sets the repository subpath for the asset URLs.

For the first deployment, a repository administrator must enable GitHub Pages with **Build and deployment → Source: GitHub Actions**. The current repository account has write but not admin permission, and Pages is not enabled. The site contains no production secrets and does not connect to the backend or database. The separate backend API remains available for local/Postman development; do not connect it to this public demo without implementing server-side authentication and authorization.
