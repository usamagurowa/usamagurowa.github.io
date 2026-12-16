# Editable Developer Portfolio

A clean, modern developer portfolio designed so you can easily edit every section from a single file — featuring your **Single Portrait Picture**, **About Me**, **My Skills**, **Projects Built So Far**, **Social Handles**, and **GitHub Login**.

## Quick Start

Run the portfolio locally (no `npm install` needed):

```bash
npm start
```

Then open **http://localhost:3000** in your browser.

> You can also open `public/index.html` directly in your browser if you want a quick static preview.

The repository root redirects to `public/` so the portfolio opens at the GitHub Pages site URL. GitHub Pages supports the static preview; full GitHub OAuth requires running the Node.js server.

## How to Customize It With Your Details

1. **Edit your content in one file**: Open [`public/portfolio-data.js`](./public/portfolio-data.js) and update:
   - `profile` — Your name, role, bio tagline, location, and email
   - `about` — Your About Me story, stats, and quick profile details
   - `skills` — Your skill categories and proficiency percentages
   - `projects` — The projects you have built so far (title, description, tech tags, live link, GitHub repo link)
   - `socials` — Your social media handles and URLs (GitHub, LinkedIn, X/Twitter, Instagram, YouTube, Email, etc.)

2. **Swap in your single picture**:
   - Replace `public/assets/profile.jpg` with your own photo (keep the same filename `profile.jpg`), **or**
   - Change `profile.picture` in `public/portfolio-data.js` to your image path/URL.

3. **Customize colors or layout** (optional):
   - Edit CSS variables at the top of `public/styles.css`.

## Setting Up Real GitHub OAuth Login

Out of the box, **GitHub Login** works immediately in preview mode (connect with any real GitHub username to fetch live profile & repos, or test with the demo account).

To enable full **GitHub OAuth 2.0 redirect login**:

1. Copy `.env.example` to `.env`.
2. Go to [GitHub Developer Settings → OAuth Apps](https://github.com/settings/developers) and create a **New OAuth App**:
   - **Homepage URL**: `http://localhost:3000`
   - **Authorization callback URL**: `http://localhost:3000/auth/github/callback`
3. Paste your `Client ID` and `Client Secret` into `.env`:
   ```env
   GITHUB_CLIENT_ID=your_client_id
   GITHUB_CLIENT_SECRET=your_client_secret
   ```
4. Restart the server with `npm start`. Clicking **GitHub Login** will now redirect through GitHub OAuth and keep you signed in with a secure HttpOnly session cookie.
