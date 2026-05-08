---
name: iso45001-update-requirement
description: Generate specific text additions or document updates to satisfy a missing ISO 45001:2018 requirement. Produces ready-to-insert content tailored to the document type and organization context.
---

# Skill: Generate ISO 45001 Requirement Update

Generate specific, ready-to-use text to add to a document to satisfy a missing ISO 45001:2018 requirement.

## Input
- `clause_id`: ISO 45001 clause to address
- `document_type`: Type of document being updated
- `existing_content`: Current document content (for context)
- `organization_name`: Organization name
- `industry`: Industry sector (optional, for context)
- `language`: "es" or "en"

## Process

1. **Load the full requirement** for the specified clause
2. **Analyze existing content** to understand document style and structure
3. **Generate targeted text** that:
   - Directly addresses the ISO 45001 requirement
   - Matches the document's language and style
   - Includes all required keywords
   - References the specific ISO 45001 clause
   - Is practical and implementable

4. **Specify insertion location** in the document

5. **Provide verification checklist** to confirm the update is adequate

## Update Templates by Document Type

### Legal Matrix Row Template:
```
New row for clause [X.X]:
- ID: ISO45001-[X-X]
- Norm: ISO 45001:2018 §[X.X]
- Requirement: [requirement text]
- Status: NON_COMPLIANT → target: COMPLIANT
- Evidence needed: [list]
- Responsible: [role]
- Review date: [date]
```

### Policy Addition Template:
```
Add to OH&S Policy, section "Compromisos":
"[Organization] se compromete a [requirement in plain language],
en cumplimiento de ISO 45001:2018 §[X.X]."
```

### Procedure Section Template:
```
Add new section "[Clause Title]" to procedure:
1. Objetivo: [what this section achieves]
2. Alcance: [who/what it applies to]
3. Responsabilidades: [who is responsible]
4. Actividades: [step-by-step process]
5. Registros: [documents/records to maintain]
6. Referencias: ISO 45001:2018 §[X.X]
```

## Output
```json
{
  "clauseId": "6.1.3",
  "documentType": "LEGAL_MATRIX",
  "urgency": "IMMEDIATE",
  "suggestedText": "...",
  "insertionLocation": "After last row in legal matrix",
  "verificationChecklist": [
    "✓ Contains 'requisitos legales'",
    "✓ Contains 'actualización'",
    "✓ Has review date",
    "✓ Has responsible person"
  ],
  "estimatedImplementationTime": "2 hours",
  "rationale": "ISO 45001:2018 §6.1.3 requires..."
}
```
