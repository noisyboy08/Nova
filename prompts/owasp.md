Evaluate the diff below against the OWASP Top 10 (2021). For each category, respond with exactly one line in the format:

`A0X <name>: PASS` or `A0X <name>: FAIL - <one-sentence reason>`

Categories:
A01 Broken Access Control
A02 Cryptographic Failures
A03 Injection
A04 Insecure Design
A05 Security Misconfiguration
A06 Vulnerable and Outdated Components
A07 Identification and Authentication Failures
A08 Software and Data Integrity Failures
A09 Security Logging and Monitoring Failures
A10 Server-Side Request Forgery (SSRF)

Only FAIL a category if the diff contains clear evidence. If the diff does not touch a category, return PASS.

Diff:
```diff
{{DIFF}}
```
