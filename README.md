# Arafat Hossain — Personal Portfolio & Admin CMS

Official dark glassmorphism personal portfolio website for **Arafat Hossain** (*Digital Creator, Web Enthusiast, Video Editor, Writer, Poet*), featuring a Firebase-authenticated CMS dashboard at `/admin`.

## Architecture
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite (`src/pages/PortfolioPage.tsx`, `src/pages/AdminPage.tsx`).
- **Backend / CMS**: Firebase Authentication (Google Sign-In) + Cloud Firestore (`firebase-blueprint.json`, `firestore.rules`) + optional Firebase Storage for direct media uploads.
- **Security**: Zero hardcoded passwords or credentials. Firestore rules (`firestore.rules`) enforce verified email + admin RBAC (`mohammedarafathossain360@gmail.com` or `/admins/{uid}`), public-only reads for published content, and isolated write-only visitor inbox (`contact_messages`).

## Local Development
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server on port 3000:
   ```bash
   npm run dev
   ```
3. Visit `http://localhost:3000` for the public portfolio and `http://localhost:3000/admin` for the Admin Dashboard.

## Firebase Setup Guide
1. **Authentication**: Enable **Google** sign-in provider in Firebase Console -> Authentication -> Sign-in method. Add your production domain (e.g., `*.pages.dev` or `*.github.io`) to **Authorized domains**.
2. **Firestore Database**: Provision Firestore and deploy `firestore.rules`. On first login to `/admin`, click **Initialize Firestore Defaults** in the Overview tab to populate Firestore with your starter profile, projects, skills, services, and gallery items.
3. **Firebase Storage (Optional)**: Enable Firebase Storage in the Firebase Console if you want to upload new images directly inside `/admin`. Alternatively, paste any HTTPS image URL.
4. **Additional Admins**: Add a document `/admins/{uid}` with `{ email, role: "admin", createdAt }` in Firestore, or update the bootstrapped email in `firestore.rules` and `src/firebase/firestoreService.ts` and redeploy rules.
5. **Security Review**: Review `firestore.rules` carefully before sharing your site broadly to ensure permissions match your intended access model.

## Static Deployment (Cloudflare Pages / GitHub Pages)
Build the production bundle:
```bash
npm run build
```
- **Cloudflare Pages**: Connect your GitHub repository with build command `npm run build` and output directory `dist`. `public/_redirects` automatically routes `/admin` to the SPA.
- **GitHub Pages (Deploy from a branch)**: `npm run build` outputs a ready-to-serve static bundle into `docs/` (including `CNAME`, `.nojekyll`, and `404.html`). In GitHub **Settings → Pages → Source**, choose **Deploy from a branch**, select **`main`** and folder **`/docs`**, then save.
- **GitHub Pages (GitHub Actions)**: Alternatively, select **GitHub Actions** in **Settings → Pages → Source** to run `.github/workflows/deploy.yml` on every push to `main`.
