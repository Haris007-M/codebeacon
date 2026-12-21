---
title: "Frontend Authentication and Web Security: Sessions, JWT, OAuth, XSS, CSRF and CORS"
description: "How login really works in a web app and how it gets attacked: cookies vs localStorage, session vs JWT, OAuth and OpenID Connect with PKCE, refresh tokens, XSS, CSRF and CORS, with answers you can say in an interview."
date: "2026-12-21"
category: "Frontend"
readTime: "12 min read"
links:
  - "MDN: HTTP cookies|https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies"
  - "OWASP: Session Management Cheat Sheet|https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html"
  - "OWASP: Cross-Site Request Forgery Prevention|https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html"
  - "OAuth 2.0 simplified|https://www.oauth.com/"
---

Authentication is a favourite topic for mid-level and senior frontend interviews because it touches browsers, networks and security at once. A frontend developer does not need to build an identity system, but they must understand how login state is stored, sent and attacked. This guide explains it in plain terms. It builds on XSS, CSRF and CORS explained, so read that if those terms are new.

## 1. What is the difference between authentication and authorization?

**Authentication** answers "who are you?" It verifies identity, usually with a password, a one-time code or a sign-in with another provider. **Authorization** answers "what are you allowed to do?" It decides whether the authenticated user can read this page or delete that record.

A simple example: logging in is authentication. Being blocked from an admin page because your role is "member" is authorization. Mixing the two up is a common slip in interviews.

## 2. How does cookie-based session authentication work?

1. The user submits credentials to the server.
2. The server checks them, creates a **session** (a record on the server) and sends back a **session ID** in a `Set-Cookie` header.
3. The browser stores the cookie and automatically sends it with every later request to that site.
4. The server looks up the session ID to know who the user is.

The state lives on the server. Logging out or revoking access means deleting the session, which takes effect immediately.

## 3. How does token-based (JWT) authentication work?

After login the server returns a signed token, typically a **JSON Web Token (JWT)**. The client sends it on each request, usually in an `Authorization: Bearer <token>` header. The server verifies the signature and reads the user's details from the token itself, without needing a session lookup.

A JWT has three Base64URL parts separated by dots: header, payload and signature.

```
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMiLCJyb2xlIjoibWVtYmVyIiwiZXhwIjoxNzAwMDAwMDAwfQ.<signature>
```

Important: the payload is **encoded, not encrypted**. Anyone who has the token can read it. Never put secrets in a JWT.

## 4. Session vs JWT: which one should I use?

There is no universal winner, and a balanced answer is what interviewers want.

| | Server session + cookie | JWT |
|---|---|---|
| State | Stored on the server | Carried in the token (stateless) |
| Revocation | Easy: delete the session | Hard: valid until it expires, unless you keep a deny-list |
| Scaling | Needs a shared session store | No lookup, works well across services |
| Size | Small ID | Larger, sent on every request |
| Typical fit | Traditional web apps, a single backend | APIs, mobile apps, multiple services |

For a website with its own backend, a session cookie is often the simpler and safer choice. JWTs make more sense when many services must verify identity independently. Many "JWT for everything" tutorials add complexity that a plain session would avoid.

## 5. Where should you store tokens in the browser?

This question has three common answers, each with a trade-off:

- **`localStorage` / `sessionStorage`:** easy to use, but readable by any JavaScript on the page. If your site has an XSS bug, an attacker can steal the token.
- **In memory (a JavaScript variable):** not readable after a page reload and hard to steal persistently, but the user is logged out on refresh unless you restore the session another way.
- **`HttpOnly` cookie:** JavaScript cannot read it, so XSS cannot steal it directly. The trade-off is that the browser attaches it automatically, which brings **CSRF** risk, so you must add defences.

The most defensible modern answer: keep the credential in an `HttpOnly`, `Secure`, `SameSite` cookie and add CSRF protection, instead of putting long-lived tokens in `localStorage`.

## 6. What do the cookie flags `HttpOnly`, `Secure` and `SameSite` do?

- **`HttpOnly`:** the cookie is not accessible through `document.cookie`, which limits damage from XSS.
- **`Secure`:** the cookie is sent only over HTTPS.
- **`SameSite`:** controls whether the cookie is sent on cross-site requests.
  - `Strict`: never sent from another site.
  - `Lax`: sent on normal top-level navigations (clicking a link) but not on cross-site subrequests such as form posts or fetches. This is the common default in modern browsers.
  - `None`: always sent; requires `Secure`. Needed for some cross-site embeds.

```
Set-Cookie: session=abc123; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400
```

## 7. What is CSRF and how do you prevent it?

Cross-Site Request Forgery tricks a logged-in user's browser into sending a request they did not intend, because the browser automatically attaches cookies. For example, a malicious page includes a hidden form that posts to `bank.example/transfer`.

Defences:

1. **`SameSite` cookies** (`Lax` or `Strict`) stop most cross-site requests from carrying the cookie.
2. **CSRF tokens:** the server issues a random token that must be sent in a header or form field. An attacker's page cannot read it.
3. **Check the `Origin` or `Referer` header** on state-changing requests.
4. **Do not change state with `GET` requests.**

Token-in-header schemes (`Authorization: Bearer ...`) are not automatically sent by browsers, so they are not vulnerable to classic CSRF, but they have the storage problem from question 5.

## 8. What is XSS and why does it matter for authentication?

Cross-Site Scripting is when an attacker gets their JavaScript to run on your page, often through unescaped user content. That script runs with your page's privileges, so it can read `localStorage`, send requests as the user and read anything on screen. Even `HttpOnly` cookies cannot stop an attacker's script from making requests *as* the user from inside the page.

Prevention is layered: escape output (frameworks like React escape by default), avoid `dangerouslySetInnerHTML` with untrusted content, sanitize any HTML you must render, and set a **Content Security Policy**.

## 9. What are access tokens and refresh tokens?

An **access token** is short-lived (minutes) and used to call the API. A **refresh token** is longer-lived and is used only to obtain new access tokens. The short lifetime limits the damage if an access token leaks, and the refresh token lets the user stay signed in.

A sensible pattern:

1. Store the refresh token in an `HttpOnly` cookie.
2. Keep the access token in memory.
3. When the API returns `401`, call the refresh endpoint once, then retry the failed request.
4. If refresh fails, send the user to the login page.

```js
async function apiFetch(url, options = {}) {
  let res = await fetch(url, { ...options, headers: { ...options.headers, Authorization: `Bearer ${accessToken}` } });
  if (res.status === 401) {
    const refreshed = await fetch("/auth/refresh", { method: "POST", credentials: "include" });
    if (!refreshed.ok) { window.location.href = "/login"; return res; }
    accessToken = (await refreshed.json()).accessToken;
    res = await fetch(url, { ...options, headers: { ...options.headers, Authorization: `Bearer ${accessToken}` } });
  }
  return res;
}
```

A production version also makes sure that several requests failing at once trigger only **one** refresh call.

## 10. What is OAuth 2.0?

OAuth 2.0 is a framework for **delegated authorization**: it lets an app access a user's data at another service without getting the user's password. When you click "Continue with GitHub", your app receives an access token that is limited by **scopes** (for example "read your profile"), not your GitHub password.

A frequent mistake is calling OAuth an authentication protocol. It is about authorization. Sign-in is built on top of it by OpenID Connect.

## 11. What is OpenID Connect (OIDC)?

OpenID Connect is a thin identity layer on top of OAuth 2.0. It adds an **ID token** (a JWT) that tells the app who the user is, plus a standard way to fetch profile information. "Sign in with Google" uses OIDC.

## 12. What is the Authorization Code flow with PKCE?

It is the recommended flow for browser and mobile apps (public clients that cannot keep a secret).

1. The app generates a random **code verifier** and sends its hash (the **code challenge**) when redirecting the user to the provider.
2. The user logs in at the provider and approves access.
3. The provider redirects back with a short-lived **authorization code**.
4. The app exchanges the code **plus the original verifier** for tokens.

PKCE ensures that even if someone steals the authorization code, they cannot exchange it without the verifier. The old **implicit flow**, which returned tokens directly in the URL, is no longer recommended.

## 13. How do you protect routes in a React or Next.js app?

Say first that **client-side route guards are only for user experience**. Hiding a button or redirecting does not secure data, because users can bypass client code. Real protection must happen on the server.

- **Client:** show a loading state while auth status is known, then redirect unauthenticated users to the login page and render only what the user may see.
- **Server:** every API route and data fetch must check the session or token and the user's permissions.
- **Next.js:** read the session in Server Components or middleware to redirect before rendering, and re-check it in Server Actions and route handlers.

## 14. How should logout work?

Logging out must clear state in more than one place:

1. Tell the server to invalidate the session or refresh token.
2. Clear cookies (the server sends an expired `Set-Cookie`).
3. Clear in-memory tokens and cached user data in the client, for example the query cache.
4. Redirect to a public page.

With a pure stateless JWT, "logout" only removes the token from the client; the token stays valid until it expires unless you keep a revocation list. That is why short expiry times matter.

## 15. What are common authentication mistakes?

1. Storing long-lived tokens in `localStorage` while the site also renders user-supplied HTML.
2. Treating a client-side redirect as security.
3. Putting sensitive data in a JWT payload.
4. Using long-lived access tokens with no refresh and no revocation.
5. Using `SameSite=None` without a reason, or cookies without `Secure`.
6. Trusting the `role` claim on the client to decide permissions.
7. Skipping rate limiting and lockout on login endpoints (a backend issue worth mentioning).
8. Leaking whether an email exists through different error messages.

## 16. What is CORS, and is it a security feature?

Browsers follow the **same-origin policy**: JavaScript on one origin cannot read responses from another unless that server allows it. An origin is the combination of scheme, host and port. CORS (Cross-Origin Resource Sharing) is the set of response headers a server uses to say "this other origin may read my responses".

```
Access-Control-Allow-Origin: https://app.example.com
```

**It is not a defence for your API.** CORS only controls what *browsers* let JavaScript read. `curl`, a script or another server can call your API without caring about it, so you still need real authentication and authorization. It protects users from malicious websites reading their data, not your server from callers.

**Preflight.** For requests that could be dangerous (custom headers such as `Authorization`, or methods like PUT and DELETE) the browser first sends an `OPTIONS` request. The server answers with the origins, methods and headers it allows, and if the answer is no, the real request is never sent.

```
Access-Control-Allow-Methods: GET, POST, PUT, DELETE
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Max-Age: 600
```

**Fixing "blocked by CORS policy".** Fix it on the *server* by returning the right headers, because the browser enforces the rule and the frontend cannot override it. Allow the exact origin you need. If requests send cookies (`credentials: "include"`), the server must return a specific origin, not `*`, plus `Access-Control-Allow-Credentials: true`. In development you can avoid CORS by proxying through your own server, for example a Next.js route handler or rewrite.

## What interviewers actually look for

- **The threat model, not the acronym.** For each defence, say which attack it stops: HttpOnly limits what XSS can steal, SameSite and tokens stop CSRF, CORS limits cross-site reads.
- **A defensible default.** "An HttpOnly, Secure, SameSite cookie plus CSRF protection" is a strong answer to the storage question. Say why you would deviate from it.
- **Server-side enforcement.** Hiding a button is not authorization. Interviewers listen for where the check really happens.
- **No false security.** Knowing that CORS is not API protection and that JWTs are not automatically safer than sessions marks real experience.

## Quick revision checklist

- Authentication is identity; authorization is permission.
- Sessions keep state on the server; JWTs carry state in the token and are hard to revoke.
- Prefer `HttpOnly`, `Secure`, `SameSite` cookies for credentials; add CSRF protection.
- `localStorage` is readable by XSS.
- Access tokens are short-lived; refresh tokens renew them.
- OAuth 2.0 is delegated authorization; OpenID Connect adds identity.
- Use the Authorization Code flow with PKCE for browser apps.
- Client-side route guards are not security; check on the server.
- Logout must clear server and client state.

Next, practise explaining these ideas aloud with the [mock interview timer](/mock-interview) and the [flashcards](/practice), and follow the [frontend interview roadmap](/blog/frontend-developer-interview-roadmap) for what to study next.
