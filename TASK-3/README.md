# FoundIt — Community Lost & Found

FoundIt is a small, client-oriented lost-and-found web application for a college, office, or local community. It keeps the main journey simple: browse listings, create an account, post an item, and send a claim request.

## Features

- Responsive community board with search and category/type filters.
- Account registration and sign-in.
- Password hashing with bcrypt.
- Signed, HTTP-only, SameSite session cookie (7-day expiry).
- Authenticated lost/found item posting, with optional item photos (JPG, PNG, WebP; compressed in the browser before upload).
- Private claim requests; listing-owner email is not displayed on the public board.
- Personal account page to manage listings, mark an item reunited, and review claims received/sent.
- Admin dashboard to review claims, approve/reject them, and remove inappropriate listings.
- MongoDB Atlas support, with local JSON demo storage as a no-configuration fallback. Item photos are stored with their listing; for larger-scale deployment, use object storage such as Cloudinary or S3.
- Helmet security headers, API rate limiting, server-side validation and authorization checks.

## Requirements

- Node.js 18 or newer
- npm
- MongoDB Atlas database (recommended; optional for local demo mode)

## Run locally (Windows PowerShell)

1. Extract the ZIP and open the `foundit` folder in VS Code.
2. Install dependencies:

```powershell
npm.cmd install
```

3. Create your local environment file:

```powershell
Copy-Item .env.example .env
```

4. Edit `.env` and set a strong `JWT_SECRET` (at least 32 characters). For MongoDB, paste your Atlas connection string into `MONGODB_URI`, set the database name, and ensure your Atlas Network Access allows your current IP. If you leave `MONGODB_URI` blank, the app runs in local JSON demo mode.
5. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` to the administrator account you want created on first startup. Use a strong password. Do not share `.env` or commit it to Git.
6. Start the app:

```powershell
npm.cmd start
```

7. Open **http://localhost:3000**.

## Pages

- `/` — public community board
- `/account.html` — signed-in user's listings and claim activity
- `/admin.html` — administrator dashboard (admin role only)

## MongoDB collections

- `users` — account profile, email, bcrypt password hash, role
- `items` — lost/found listing, owner ID, status and timestamps
- `claims` — claim request, item, claimant, owner and review status

The app creates unique indexes for account email and document IDs at startup.

## Main API routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Server and storage health |
| GET | `/api/me` | Current signed-in user |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Sign out |
| GET | `/api/items` | Search/filter public listings |
| POST | `/api/items` | Create listing (signed in) |
| POST | `/api/claims` | Submit claim (signed in) |
| GET | `/api/mine` | Current user's listings and claims |
| PATCH/DELETE | `/api/items/:id` | Owner/admin listing management |
| GET | `/api/admin/overview` | Admin statistics and moderation queue |
| PATCH | `/api/admin/claims/:id` | Approve/reject claim (admin) |
| DELETE | `/api/admin/items/:id` | Remove listing (admin) |

## Important notes

- The first admin account is seeded from `.env` when the server starts and the configured email does not already exist. Changing the env password later does not reset an existing account password.
- The local JSON mode is for a classroom demo only. Use MongoDB for multi-user deployment.
- This is an academic MVP, not a security-audited production service. Before public deployment, configure HTTPS, strong secrets, backups, monitoring, email verification, password reset, and an appropriate privacy/retention policy.
- Claim requests are stored in the app. Email delivery/notifications are not configured.
