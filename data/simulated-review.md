## 🤖 ClawReview — AI Code Review

**PR:** Add JWT login endpoint and session helpers  
**Author:** @uday-dev  
**Changes:** `+39` / `-0` across 3 file(s)

### 📊 Risk Score
🔴 `████████████████████` **100/100** — CRITICAL

- 3 files changed: **+6**
- 39 lines changed: **+0**
- 2 critical-path file(s) touched: **+20**
- No tests added alongside new code: **+15**
- 2 new dependency(ies): **+10**
- 8 CVE(s) in new dependencies: **+160**
- 2 OWASP issue(s): **+30**
- Secret(s) detected: **+100**

### 📋 Summary
Adds a new /login endpoint, JWT helpers, and a custom secret comparison helper. Pulls in jsonwebtoken and lodash as new dependencies.

### 🚨 Secrets
> 🚨 **SECRETS DETECTED** — this PR is automatically marked **NEEDS_CHANGES**.
- **AWS Access Key** (regex): `AKIA***LE`

### 🐛 Bugs
- `src/auth/login.js:7` - `TOKEN_EXPIRY_DAYS = 9999` means tokens effectively never expire.
- `src/auth/login.js:12` - `user.password === password` compares plaintext; no hashing.
- `src/auth/login.js:22` - typo: `validateUsr` should be `validateUser`.

### 🔒 Security
- `src/auth/login.js:1` - **hardcoded AWS key** committed to source.
- `src/auth/login.js:9` - SQL injection via string interpolation in the `SELECT` query.
- `src/auth/session.js:6` - `compareSecret` is not constant-time; exits on first mismatch (timing-oracle attack).
- `src/auth/login.js:3` - no fallback or validation if `JWT_SECRET` is undefined.

### 🛡️ OWASP Top 10
| OWASP Category | Status | Notes |
|---|---|---|
| A01 Broken Access Control | ✅ PASS | - |
| A02 Cryptographic Failures | ❌ FAIL | Non-constant-time password comparison in compareSecret. |
| A03 Injection | ❌ FAIL | Raw string interpolation into SQL in login(). |
| A04 Insecure Design | ✅ PASS | - |
| A05 Security Misconfiguration | ✅ PASS | - |
| A06 Vulnerable and Outdated Components | ❌ FAIL | Outdated lodash with known vulnerabilities. |
| A07 Authentication Failures | ❌ FAIL | Plaintext password comparison; token expiry effectively permanent. |
| A08 Integrity Failures | ✅ PASS | - |
| A09 Logging Failures | ✅ PASS | - |
| A10 SSRF | ✅ PASS | - |

### 📦 Dependencies
**Vulnerable dependencies:**
- `jsonwebtoken@8.5.1` — GHSA-8cf7-32gw-wr33 (CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:N): jsonwebtoken unrestricted key type could lead to legacy keys usage 
- `jsonwebtoken@8.5.1` — GHSA-hjrf-2m68-5959 (CVSS:3.1/AV:N/AC:H/PR:L/UI:N/S:U/C:L/I:L/A:L): jsonwebtoken's insecure implementation of key retrieval function could lead to Forgeable Public/Private Tokens from RSA to HMAC
- `jsonwebtoken@8.5.1` — GHSA-qwph-4952-7xr6 (CVSS:3.1/AV:N/AC:H/PR:L/UI:N/S:U/C:L/I:H/A:L): jsonwebtoken vulnerable to signature validation bypass due to insecure default algorithm in jwt.verify()
- `lodash@4.17.20` — GHSA-29mw-wpgm-hmr9 (CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:L): Regular Expression Denial of Service (ReDoS) in lodash
- `lodash@4.17.20` — GHSA-35jh-r3h4-6jhm (CVSS:3.1/AV:N/AC:L/PR:H/UI:N/S:U/C:H/I:H/A:H): Command Injection in lodash
- `lodash@4.17.20` — GHSA-f23m-r3pf-42rh (CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:L/A:L): lodash vulnerable to Prototype Pollution via array path bypass in `_.unset` and `_.omit`
- `lodash@4.17.20` — GHSA-r5fr-rjxr-66jc (CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:H/A:H): lodash vulnerable to Code Injection via `_.template` imports key names
- `lodash@4.17.20` — GHSA-xxjr-mmjv-4gpg (CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:L/A:L): Lodash has Prototype Pollution Vulnerability in `_.unset` and `_.omit` functions

### 📝 Style
- `validateUsr` should be `validateUser`.
- Magic number `9999` should be a named constant with comments.

### 🧪 Tests
- No tests for the `/login` failure path (wrong password).
- `compareSecret` has no test coverage.

### 🏛️ Architecture
**Blast radius:** HIGH — Auth module is imported by every protected endpoint; a bug here has whole-system impact.
**At risk:** src/api/*, src/middleware/requireAuth.js

### 🛠️ Fix Suggestions
<details><summary>🛠️ Suggested fix: SQL injection in login() query</summary>

```javascript
const user = await db.query(
  'SELECT * FROM users WHERE email = ?',
  [email],
);
```
</details>

<details><summary>🛠️ Suggested fix: Non-constant-time compareSecret</summary>

```javascript
import crypto from 'node:crypto';

export function compareSecret(a, b) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}
```
</details>

---
### ⚠️ Verdict: **NEEDS_CHANGES**

---
🤖 _Reviewed automatically by [ClawReview](https://github.com/openclaw/clawreview) · 2026-04-26T14:47:05Z_