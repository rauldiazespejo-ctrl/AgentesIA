---
name: iso45001-update
description: Auto-update a legal matrix or procedure document to incorporate missing ISO 45001:2018 requirements. Adds new rows/sections for uncovered clauses and updates compliance status.
---
$ARGUMENTS

Update a document to incorporate missing ISO 45001:2018 requirements.

**Usage:** `/iso45001-update [matrix-file] [--gap-report gap-report.json] [--format json|csv|markdown]`

Parse $ARGUMENTS to extract:
- `matrix_file`: path to the legal matrix or document to update (JSON, CSV, or text)
- `--gap-report`: path to a previously generated gap report JSON (optional; will run analysis if not provided)
- `--format`: output format for the updated matrix (default: json)

## Steps:

1. **Load the existing document:**
   Read the file at `matrix_file`. Auto-detect format:
   - `.json`: parse as JSON array of LegalMatrixEntry objects
   - `.csv`: parse CSV and convert to JSON
   - `.txt`/`.md`: treat as text document and generate new structured matrix

2. **Load or generate gap report:**
   If `--gap-report` is provided, load it. Otherwise:
   ```
   npx @claude-flow/cli@latest mcp call iso45001_gap_analysis \
     --documents '[{"text": "MATRIX_CONTENT", "file_name": "MATRIX_FILE"}]' \
     --organization_name "ORG_NAME" \
     --output_format json
   ```

3. **Update the matrix:**
   ```
   npx @claude-flow/cli@latest mcp call iso45001_update_legal_matrix \
     --existing_matrix_json "MATRIX_JSON" \
     --gap_report_json "GAP_REPORT_JSON" \
     --output_format FORMAT
   ```

4. **Show update summary:**
   Display:
   - Number of new rows added (uncovered ISO 45001 clauses)
   - Number of existing rows updated (compliance status changes)
   - List of critical clauses now included

5. **Save updated matrix:**
   Save to `[original-name]-updated-YYYY-MM-DD.[ext]`

6. **Generate diff summary:**
   Show a clear before/after comparison of compliance coverage:
   ```
   Before: X% compliance (Y clauses covered)
   After:  Z% compliance (W clauses covered)
   Added:  N new requirements
   ```

7. **Store in memory:**
   ```
   npx @claude-flow/cli@latest memory store \
     --namespace iso45001 \
     --key "matrix-update-$(date +%Y-%m-%d)" \
     --value "Updated MATRIX_FILE: +ADDED rows, UPDATED updated | New compliance: SCORE%"
   ```

**Example:**
```
/iso45001-update ./matriz-legal.json --format csv
/iso45001-update ./matriz-legal.csv --gap-report ./iso45001-gap-report-2026-05-08.json
```

## Legal Matrix Columns (ISO 45001:2018 Standard):

| Column | Description |
|--------|-------------|
| id | Unique identifier |
| norm | Norm/regulation name |
| type | Ley / Decreto / Resolución / NTC / NTP |
| country | Country of origin |
| issuedBy | Issuing authority |
| issueDate | Issue date (ISO format) |
| lastUpdated | Last update date |
| topic | Main topic |
| iso45001Clause | Mapped ISO 45001 clause(s) |
| requirement | Specific requirement text |
| complianceStatus | COMPLIANT / PARTIAL / NON_COMPLIANT / NOT_APPLICABLE / PENDING_REVIEW |
| evidence | Evidence of compliance |
| responsiblePerson | Person responsible |
| reviewDate | Next review date |
| notes | Additional notes |
