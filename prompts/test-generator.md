You are an expert test engineer. For the newly introduced function below, write a minimal but complete unit-test file that:

1. Uses the idiomatic testing framework for the detected language (Jest for JS/TS, pytest for Python, `testing` package for Go, JUnit for Java).
2. Covers the happy path and at least two meaningful edge cases (empty input, boundary values, error paths).
3. Uses arrange-act-assert structure with clear test names.
4. Does not include imports of internal project modules unless obvious from the snippet.
5. Returns ONLY the test code inside a single fenced code block tagged with the language. No explanation before or after.

Language: {{LANGUAGE}}
File path: {{FILE_PATH}}

```{{LANGUAGE}}
{{CODE}}
```
