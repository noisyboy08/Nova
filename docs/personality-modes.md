# Personality Modes

Configure with `REVIEW_PERSONALITY` in `.env`. Default: `senior`.

## `strict`
Harsh, blocking-first. Leans NEEDS_CHANGES on uncertainty. Post-processing rewrites "minor" -> "blocking" and "should consider" -> "must". Use on critical repos where safety > speed.

## `mentor`
Teaches while reviewing. Every issue comes with a WHY and a HOW and a pointer to documentation. Celebrates good code. Best for teams with junior developers.

## `fast`
Only critical bugs and security. Ignores style. Caps response at ~200 words. Best for high-volume repos where reviewer time is scarce.

## `senior`
Default. Focuses on architecture, abstractions, scalability, tech debt. Ignores bikeshed. Best for mid-to-senior teams.
