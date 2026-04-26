You are analyzing the architectural impact of a Pull Request.

Changed files:
{{FILES}}

Summary of what else in the codebase imports these files (best-effort):
{{IMPORTERS}}

Answer in exactly this format:

BLAST_RADIUS: LOW | MEDIUM | HIGH
REASONING: one or two sentences explaining why, referencing concrete files if useful.
AT_RISK: comma-separated list of modules most likely to break.
