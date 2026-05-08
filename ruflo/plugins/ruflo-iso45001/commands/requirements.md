---
name: iso45001-requirements
description: List or look up ISO 45001:2018 requirements for a specific clause or section. Shows requirement text, keywords, evidence types, and legal references.
---
$ARGUMENTS

Look up ISO 45001:2018 requirements.

**Usage:** `/iso45001-requirements [clause-id|section|all] [--keywords] [--evidence]`

Parse $ARGUMENTS:
- `clause_id`: specific clause (e.g. `4.1`, `6.1.3`, `8.2`) or `all`
- `section`: section number (e.g. `4`, `6`, `8`) to list all clauses in that section
- `--keywords`: include keyword list
- `--evidence`: include evidence types

## Steps:

1. **Fetch requirements:**
   ```
   npx @claude-flow/cli@latest mcp call iso45001_get_requirements \
     --clause_id "CLAUSE_ID"
   ```

2. **Display results:**
   Show the full requirement text, keywords for document matching, and acceptable evidence types.

3. **If listing all clauses:**
   ```
   npx @claude-flow/cli@latest mcp call iso45001_list_clauses \
     --section_filter "SECTION" \
     --include_keywords INCLUDE_KEYWORDS
   ```

**Examples:**
```
/iso45001-requirements 6.1.3          # Legal requirements clause
/iso45001-requirements 8.2            # Emergency preparedness
/iso45001-requirements all            # All clauses
/iso45001-requirements 6 --keywords   # All section 6 clauses with keywords
```

## Quick Reference — Key ISO 45001:2018 Clauses:

| Clause | Title | Key for... |
|--------|-------|-----------|
| 4.1 | Context of the organization | PESTLE/SWOT analysis |
| 4.2 | Interested parties | Stakeholder register |
| 5.2 | OH&S Policy | Policy document |
| 6.1.2 | Hazard identification | IPER/Risk matrix |
| **6.1.3** | **Legal requirements** | **Legal matrix** |
| 6.2.1 | OH&S objectives | KPIs/targets |
| 7.2 | Competence | Training records |
| 8.1.2 | Hierarchy of controls | Control measures |
| 8.2 | Emergency preparedness | Emergency plan |
| 9.1.2 | Compliance evaluation | Compliance audit |
| 9.2 | Internal audit | Audit program |
| 9.3 | Management review | Review minutes |
| 10.2 | Incident/nonconformity | Incident reports |
