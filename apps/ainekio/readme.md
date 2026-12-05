# Ainekio Site

This app is the public Ainekio website at `https://ainek.io`.

It lives in the Merkin monorepo so it can use the same shared Temporal Flow site architecture as the other Merkin-managed sites.

## Ownership

- app: `apps/ainekio`
- shared site package: `packages/blog-core`
- Cloudflare Pages project: `merkin-ainekio`
- production domain: `ainek.io`

## Agent preparation and project overview

The shared handoff is being drafted at `metahuman-os/docs/AGENT_PREP.md` and
is not published yet. Its reviewed version will hold the engineering methods
and architecture instructions. The public [project purpose](src/content/posts/Project-Overview.mdx#what-ainekio-does)
only describes the robot's goal; do not put agent instructions on the live site.

The public overview lives at `/posts/project-overview/`. The [overview source](src/content/posts/Project-Overview.mdx)
describes the project, and `/updates/` holds dated milestones.

## Development and preview checks

From the monorepo root, install with `pnpm install --frozen-lockfile`, then run:

```sh
pnpm --filter @merkin/ainekio dev
pnpm --filter @merkin/ainekio type-check
pnpm --filter @merkin/ainekio lint
pnpm build:ainekio
```

After a build, `pnpm --filter @merkin/ainekio check:flow` checks the generated
reading paths, journal sequence, archive coverage, and links to retired routes.
For a subdirectory preview, pass the same base used for the build.

```sh
pnpm --filter @merkin/ainekio test:base-path
SITE_URL=https://greg-aster.github.io SITE_BASE=/merkin/ainekio/ pnpm build:ainekio
SITE_BASE=/merkin/ainekio/ pnpm --filter @merkin/ainekio check:flow
```

Markdown and MDX root-local links are prefixed at build time, so canonical content
works unchanged on both `ainek.io` and the GitHub Pages preview. Astro components
should use `url()` or `getPostUrlBySlug()` for local links and public assets.

Current technical authority:
- Body transport, deployment and safety: [Body Control integration](https://github.com/Greg-Aster/Ainekio-bot/blob/main/docs/BODY_CONTROL_INTEGRATION.md)
- MetaHuman runtime ownership: [Maintained surface](https://github.com/Greg-Aster/metahuman-os/blob/main/docs/technical/MAINTAINED_SURFACE.md)
- Site overhaul history: [visual overhaul edit log](../../docs/ainekio-visual-overhaul/EDIT_LOG.md)

Preserve dated evidence when marking a plan superseded. Keep article bodies
and observation dates intact, and use context links where later developments
change how readers should interpret them. Public naming stays Ainekio / Ainekio v2.
