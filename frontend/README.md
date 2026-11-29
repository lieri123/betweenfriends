# Between Friends: frontend

The Next.js UI, ported from gamblr. It has no backend code of its own: every
`/api/*` request is forwarded to the Spring Boot app (see `next.config.ts`).

## Running it

```bash
cd frontend
npm install
cp .env.example .env.local   # BACKEND_URL, defaults to http://localhost:8080
npm run dev
```

Open http://localhost:3000. Start your Spring Boot app on port 8080 first.

Because Next.js forwards `/api/*` for you, the browser only ever talks to
`localhost:3000`, so you don't need any CORS config in Spring while
developing.

## What came over from gamblr

| gamblr | here | what changed |
| --- | --- | --- |
| `lib/odds.ts` | `lib/odds.ts` | nothing |
| `components/BetFeed.tsx` | same | loads friends' bets and calls `placeWager` instead of server actions |
| `components/MatchCard.tsx` | `components/BetCard.tsx` | shows any number of options; swipe right = bet, left = skip |
| `components/MatchButtons.tsx` | `components/BetButtons.tsx` | Away/Skip/Home → Skip/Bet |
| `components/BetModal.tsx` | same | you pick an option inside the modal |
| `components/Navbar.tsx`, `PhotoUpload.tsx` | same | Navbar links, import path |
| `context/auth-context.tsx` | same | asks `GET /api/auth/me` instead of Supabase; adds `useRequireAuth()` |
| `app/auth`, `app/profile`, `app/profile/edit` | same | username instead of email; no gender/birthdate/payment fields |
| `lib/actions/*` (server actions) | `lib/api/*` | plain `fetch` calls to your backend |
| `proxy.ts` | `useRequireAuth()` | redirects happen in the browser now. **Your backend still has to reject unauthenticated requests.** |

Not ported: Stripe, `/api/sync`, the odds feed, `bets/personalized`, and `mcp/`.

## The API this frontend expects

This is a starting point, not a spec: change any of it and update the matching
file in `lib/api/`. JSON field names are camelCase, which is what Jackson does
by default. Errors can be any status with a `{ "detail": "..." }` body (Spring's
`ProblemDetail`) or `{ "message": "..." }`; the UI shows that text to the user.

Auth is assumed to be a **session cookie** (Spring Security's default
`JSESSIONID`). Every request is sent with `credentials: "include"`.

### Auth (`lib/api/auth.ts`)

| method | path | body | response |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | JSON `{ username, fullName, password }` | the user |
| `POST` | `/api/auth/login` | **form-encoded** `username=…&password=…` | 2xx sets the session cookie; 401 on bad credentials |
| `POST` | `/api/auth/logout` | none | 2xx |
| `GET` | `/api/auth/me` | none | `{ id, username, fullName }`, or **401** when logged out |

Login is form-encoded on purpose: that's what Spring Security's `formLogin()`
reads by default. Two Spring defaults to watch for:

- `formLogin()` redirects after login/failure. For an API you want it to return
  a status code instead (look at `successHandler` / `failureHandler`).
- Unauthenticated requests should get a **401**, not a redirect to a login page
  (look at `exceptionHandling` / `authenticationEntryPoint`).

CSRF: either disable it while learning, or use `CookieCsrfTokenRepository`.
`lib/api/client.ts` already sends the `XSRF-TOKEN` cookie back as an
`X-XSRF-TOKEN` header when it exists.

### Bets (`lib/api/bets.ts`)

| method | path | body | response |
| --- | --- | --- | --- |
| `GET` | `/api/bets/invited?status=OPEN` | none | `Bet[]` sent to the current user |
| `POST` | `/api/bets/{betId}/wagers` | `{ optionId, stake }` | 2xx on success |

`Bet` (see `lib/types/bet.ts`):

```json
{
  "id": 1,
  "title": "How many heads in 10 flips?",
  "description": "Live on FaceTime, my quarter.",
  "creator": { "id": 2, "username": "sam", "fullName": "Sam" },
  "status": "OPEN",
  "closesAt": null,
  "options": [
    { "id": 11, "label": "0-3 heads", "americanOdds": 400 },
    { "id": 12, "label": "4-6 heads", "americanOdds": -250 },
    { "id": 13, "label": "7+ heads", "americanOdds": 450 }
  ],
  "myWager": null
}
```

`myWager` is `{ id, optionId, stake, americanOdds }` once the user has bet;
the feed hides those bets.

### Profile (`lib/api/profile.ts`)

| method | path | body | response |
| --- | --- | --- | --- |
| `GET` | `/api/profile` | none | `{ id, username, fullName, bio, avatarUrl, createdAt }` |
| `PUT` | `/api/profile` | `{ username, fullName, bio, avatarUrl }` | the updated profile |
| `POST` | `/api/profile/photo` | multipart, one part named `file` | `{ url }` |

## Not built yet

These pages don't exist yet: creating a bet, friends and friend requests,
settling a bet, and a who-owes-whom page. They're easier to build once the
backend endpoints exist.
