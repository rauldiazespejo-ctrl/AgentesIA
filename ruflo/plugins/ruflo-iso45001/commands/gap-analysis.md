---
name: iso45001-gap
description: Run a comprehensive ISO 45001:2018 gap analysis across multiple documents. Identifies which clauses are covered, partially covered, or missing across the entire document set.
---
$ARGUMENTS

Run a full ISO 45001:2018 gap analysis.

**Usage:** `/iso45001-gap [file1] [file2] ... [--org "Organization Name"] [--format markdown|json]`

Parse $ARGUMENTS to extract:
- `files`: one or more document paths to analyze
- `--org`: organization name (default: "Mi Organización")
- `--format`: output format (default: markdown)

## Steps:

1. **Read all provided documents:**
   For each file in the list, read its content. If no files provided, scan the current directory for common SST documents:
   - `*matriz-legal*`, `*legal-matrix*`
   - `*politica*`, `*policy*`
   - `*riesgos*`, `*risk*`, `*IPER*`, `*IPVR*`
   - `*procedimiento*`, `*procedure*`
   - `*emergencia*`, `*emergency*`

2. **Run gap analysis:**
   ```
   npx @claude-flow/cli@latest mcp call iso45001_gap_analysis \
     --documents '[{"text": "DOC1_CONTENT", "file_name": "doc1.txt"}, ...]' \
     --organization_name "ORG_NAME" \
     --output_format FORMAT
   ```

3. **Display gap analysis report:**
   Show:
   - Overall compliance score (0-100%)
   - Breakdown: full / partial / no compliance per clause
   - Critical gaps (immediate action required)
   - Major gaps (short-term action)
   - Prioritized action plan (top 10)

4. **Save report:**
   Save the full JSON report to `iso45001-gap-report-YYYY-MM-DD.json` in the current directory.

5. **Store in memory:**
   ```
   npx @claude-flow/cli@latest memory store \
     --namespace iso45001 \
     --key "gap-analysis-$(date +%Y-%m-%d)" \
     --value "SCORE% compliance | CRITICAL critical gaps | MAJOR major gaps"
   ```

6. **Offer next steps:**
   - `/iso45001-update` to auto-update the legal matrix
   - `/iso45001-report` to generate the full audit report

**Example:**
```
/iso45001-gap ./docs/matriz-legal.txt ./docs/politica-sst.txt ./docs/matriz-riesgos.txt --org "Empresa ABC"
```
