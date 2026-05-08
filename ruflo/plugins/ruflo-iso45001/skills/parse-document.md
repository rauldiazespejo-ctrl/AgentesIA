---
name: iso45001-parse-document
description: Parse and extract structured information from OH&S documents for ISO 45001:2018 compliance analysis. Handles text, markdown, CSV, and JSON formats.
---

# Skill: Parse OH&S Document

Parse an uploaded document and extract structured information for ISO 45001:2018 compliance analysis.

## Input
- `document_content`: Raw document content (text, markdown, CSV, or JSON)
- `file_name`: Original file name (used for format detection)
- `document_type_hint`: Optional hint about document type

## Process

1. **Detect format** from file extension:
   - `.txt`, `.md`: Plain text / Markdown
   - `.csv`: Comma-separated values (legal matrix, risk matrix)
   - `.json`: Structured JSON data
   - `.pdf`: Text-extracted PDF content

2. **Detect document type** from content signals:
   - Legal matrix signals: "decreto", "resolución", "ley", "cumplimiento", "vigente"
   - Risk assessment signals: "peligro", "riesgo", "probabilidad", "consecuencia", "IPER"
   - Policy signals: "política", "comprometemos", "alta dirección"
   - Procedure signals: "procedimiento", "alcance", "responsable", "pasos"
   - Emergency plan signals: "evacuación", "brigada", "simulacro", "emergencia"

3. **Extract key elements**:
   - Document title and version
   - Date of issue / last revision
   - Responsible person / author
   - Scope / applicability
   - Main topics covered
   - Referenced norms and regulations
   - Action items or requirements listed

4. **Normalize content**:
   - Convert to lowercase for keyword matching
   - Remove special characters that might interfere with analysis
   - Preserve structure (sections, tables, lists)

## Output
```json
{
  "fileName": "string",
  "format": "text|csv|json|markdown",
  "documentType": "LEGAL_MATRIX|RISK_ASSESSMENT|...",
  "title": "string",
  "version": "string",
  "issueDate": "string",
  "lastRevision": "string",
  "author": "string",
  "scope": "string",
  "normalizedText": "string",
  "sections": ["string"],
  "referencedNorms": ["string"],
  "wordCount": 0,
  "language": "es|en"
}
```
