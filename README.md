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
| `VITE_ENABLE_ENQUIRIES` | Set to `true` only for a build served by the ToSap Worker with D1 configured. |

The GitHub Pages workflow runs a type check and build on pushes to `main`, then publishes `dist/` to the `gh-pages` branch. Configure repository variables for the intended deployment and select that branch in Pages settings. Netlify can build with the included `netlify.toml`.

Before launch, confirm the public contact details, client portal, company copy, and production domain. Test direct project links and refreshes on the chosen host. If the new site replaces the CCS deployment, configure redirects on the old host once domain ownership and the cutover are confirmed.

## Cloudflare enquiry code

Wrangler uses the custom build command in `wrangler.jsonc` to enable the
enquiry form automatically on `wrangler dev` and `wrangler deploy`.
A plain `npm run build` keeps the form disabled by default for static hosts
such as GitHub Pages, where the same-origin `POST /api/enquiries` route is
unavailable. For Cloudflare Workers Builds, keep `npx wrangler deploy` as
the deploy command so Wrangler runs the custom build.

For local testing with Wrangler and an isolated D1 database:

```sh
npx wrangler d1 migrations apply tosap-enquiries --local
npx wrangler dev
```

Before the first remote deployment, replace the placeholder D1 database ID in
`wrangler.jsonc` with the ID of the ToSap database. Apply the migration with
`npx wrangler d1 migrations apply tosap-enquiries --remote` against that database.
Set `VITE_SITE_URL` to the production origin when deploying with
`npx wrangler deploy`, then attach the confirmed custom domain. Configure the public GitHub Pages
deployment separately when switching traffic.

D1 stores the submission before sending an optional notification. Set
`ENQUIRY_FROM` to an address on the verified Resend sender domain and
`ENQUIRY_TO` to the ToSap enquiries inbox. Set `RESEND_API_KEY` as a Worker
secret. With any of these values unset, enquiries are saved without sending
email. Review Worker logs for failed notifications and check D1 for the original
submission. Automatic email retries are not implemented. Test inbox delivery
and Reply-To on the deployed Worker and review the privacy notice for the
enquiry data stored in D1 before launch.

Cloudflare documentation covers [Worker static assets](https://developers.cloudflare.com/workers/static-assets/binding/) and [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/).
