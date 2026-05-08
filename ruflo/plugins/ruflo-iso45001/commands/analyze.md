---
name: iso45001-analyze
description: Analyze a document against ISO 45001:2018 requirements. Detects document type, maps content to clauses, identifies gaps, and suggests updates.
---
$ARGUMENTS

Analyze a document for ISO 45001:2018 compliance.

**Usage:** `/iso45001-analyze [file-path] [--org "Organization Name"] [--format summary|json|markdown]`

Parse $ARGUMENTS to extract:
- `file_path`: path to the document to analyze (required)
- `--org`: organization name (default: "Mi Organización")
- `--format`: output format (default: summary)

## Steps:

1. **Read the document:**
   Read the file at `file_path`. Support formats: .txt, .md, .csv, .json, .pdf (text-extracted).

2. **Invoke the analyzer MCP tool:**
   ```
   npx @claude-flow/cli@latest mcp call iso45001_analyze_document \
     --document_text "$(cat file_path)" \
     --file_name "$(basename file_path)" \
     --output_format FORMAT
   ```

3. **Display results:**
   Show the compliance score, document type detected, clauses covered vs. missing, and top priority gaps.

4. **Store analysis in memory:**
   ```
   npx @claude-flow/cli@latest memory store \
     --namespace iso45001 \
     --key "analysis-$(basename file_path)-$(date +%Y-%m-%d)" \
     --value "COMPLIANCE_SCORE% | GAPS_COUNT gaps | DOCUMENT_TYPE"
   ```

5. **Offer next steps:**
   - Run `/iso45001-gap` for full multi-document analysis
   - Run `/iso45001-update` to auto-update the document
   - Run `/iso45001-report` to generate a full audit report

**Example:**
```
/iso45001-analyze ./matriz-legal.xlsx --org "Empresa ABC" --format markdown
```
