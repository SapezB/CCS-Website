# ToSap Construction Services

A React and TypeScript site for a London construction and renovation company, with nine services, six project case studies, and a quote enquiry form.

## Local development

Use Node.js 22.12 or later in the Node 22 release line.

```sh
npm ci
npm run dev
npm run lint
npm run build
npm run preview
```

The build writes `dist/`, including HTML entry points for direct links and route-specific sharing metadata. Project slugs and sitemap entries come from `src/data/projects.ts` and `src/data/site.ts`.

## Deployment

Set these build variables on your host or in an ignored local `.env` file.

| Variable | Value |
| --- | --- |
| `VITE_SITE_URL` | The public HTTPS origin, without a path. This enables canonical URLs, organisation metadata, and sitemap discovery. Preview builds carry a `noindex` tag and use the reserved `tosap.example` domain in the sample sitemap. |
| `VITE_BASE` | Use `/` for a custom domain or root deployment. For GitHub project Pages, use the repository path with leading and trailing slashes. The workflow defaults to the current repository path. |
| `VITE_FORMSPREE_ID` | The public Formspree form ID. Submissions are disabled while this is unset. Confirm delivery to the ToSap inbox before launch. |

The GitHub Pages workflow runs a type check and build on pushes to `main`, then publishes `dist/` to the `gh-pages` branch. Configure repository variables for the intended deployment and select that branch in Pages settings. Netlify can build with the included `netlify.toml`.

Before launch, confirm the public contact details, client portal, company copy, and production domain. Test direct project links and refreshes on the chosen host. If the new site replaces the CCS deployment, configure redirects on the old host once domain ownership and the cutover are confirmed.
