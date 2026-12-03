# Portfolio website

A Next.js portfolio foundation designed for a product designer. It is ready to deploy to Vercel and later attach to a custom domain.

## Start locally

```bash
npm run dev
```

Visit `http://localhost:3000`.

## First edits to make

1. Profile details and social links live in `lib/site.ts`. Add a public email there when ready; contact links use LinkedIn until then. Set `NEXT_PUBLIC_SITE_URL` to the deployed portfolio URL for metadata.
2. Replace the project placeholders in `lib/projects.ts`.
3. Add real project imagery and case-study sections after you have defined the visual direction in Figma.

## Deploy to Vercel

1. Create a GitHub repository and push this folder to it.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Keep the detected Next.js settings and deploy. Vercel assigns a `*.vercel.app` URL automatically.
4. When you own a domain, open the project in Vercel, choose **Settings → Domains**, then add and verify it. No code or hosting migration is required.

For a public portfolio that promotes professional work, use Vercel Pro because the Hobby plan is limited to personal, non-commercial use.
