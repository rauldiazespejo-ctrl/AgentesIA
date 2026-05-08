---
name: iso45001-report
description: Generate a comprehensive ISO 45001:2018 compliance audit report with executive summary, gap analysis, prioritized action plan, and legal matrix status.
---
$ARGUMENTS

Generate a full ISO 45001:2018 compliance audit report.

**Usage:** `/iso45001-report [--gap-report gap-report.json] [--org "Organization Name"] [--output report.md]`

Parse $ARGUMENTS to extract:
- `--gap-report`: path to gap report JSON (optional; will run full analysis if not provided)
- `--org`: organization name
- `--output`: output file path (default: iso45001-audit-report-YYYY-MM-DD.md)

## Steps:

1. **Load or generate gap report:**
   If `--gap-report` provided, load it. Otherwise, scan for documents and run:
   ```
   npx @claude-flow/cli@latest mcp call iso45001_gap_analysis \
     --documents '[...]' \
     --organization_name "ORG_NAME" \
     --output_format json
   ```

2. **Generate the report:**
   ```
   npx @claude-flow/cli@latest mcp call iso45001_generate_report \
     --gap_report_json "GAP_REPORT_JSON" \
     --include_action_plan true \
     --language es
   ```

3. **Report structure:**
   The generated report includes:
   
   ### 📋 Report Sections:
   - **Portada**: Organization, date, standard version, auditor
   - **Resumen Ejecutivo**: Overall score, key findings, critical gaps
   - **Alcance del Análisis**: Documents analyzed, scope
   - **Resultados por Cláusula**: Compliance status for each ISO 45001 clause
   - **Brechas Críticas**: Detailed findings requiring immediate action
   - **Brechas Mayores**: Significant gaps requiring short-term action
   - **Brechas Menores y Observaciones**: Minor improvements
   - **Plan de Acción Priorizado**: Ranked action items with effort/timeline
   - **Estado de la Matriz Legal**: Legal compliance matrix status
   - **Recomendaciones**: Strategic recommendations
   - **Referencias Normativas**: ISO 45001:2018, amendments, ILO-OSH 2001

4. **Save report:**
   Save to the specified output path or `iso45001-audit-report-YYYY-MM-DD.md`

5. **Store in memory:**
   ```
   npx @claude-flow/cli@latest memory store \
     --namespace iso45001 \
     --key "audit-report-$(date +%Y-%m-%d)" \
     --value "Report generated: SCORE% compliance | CRITICAL critical | MAJOR major gaps"
   ```

6. **Display summary:**
   Show the executive summary and top 5 priority actions.

**Example:**
```
/iso45001-report --org "Empresa ABC S.A.S." --output ./reports/auditoria-iso45001-mayo-2026.md
/iso45001-report --gap-report ./iso45001-gap-report-2026-05-08.json --org "Empresa ABC"
```
