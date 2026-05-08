---
name: iso45001-check-clause
description: Check whether a specific ISO 45001:2018 clause is adequately addressed in a document. Returns compliance level, matched keywords, missing elements, and evidence assessment.
---

# Skill: Check ISO 45001 Clause Compliance

Verify whether a document adequately addresses a specific ISO 45001:2018 clause.

## Input
- `document_text`: Text content of the document
- `clause_id`: ISO 45001 clause to check (e.g., "6.1.3", "8.2")
- `strict_mode`: If true, require all keywords; if false, use scoring threshold

## Process

1. **Load clause requirements** from the ISO 45001 requirements database
2. **Keyword matching**: Check for presence of all clause keywords
3. **Evidence matching**: Check for presence of required evidence types
4. **Calculate compliance score**: (matched / total) × 100
5. **Determine compliance level**:
   - FULL: score ≥ 60%
   - PARTIAL: score 25-59%
   - NONE: score < 25%
6. **Identify missing elements**: Keywords and evidence types not found
7. **Assess severity**: Based on clause criticality

## Compliance Scoring Matrix

| Clause | Critical? | Minimum Keywords Required |
|--------|-----------|--------------------------|
| 5.2 | YES | política, comprometemos, peligros, mejora continua |
| 6.1.2 | YES | peligros, riesgos, identificación, evaluación |
| 6.1.3 | YES | requisitos legales, matriz legal, actualización |
| 8.1.2 | YES | jerarquía, eliminación, EPP, controles |
| 8.2 | YES | emergencias, evacuación, simulacro, brigada |
| 10.2 | YES | incidentes, causa raíz, acciones correctivas |

## Output
```json
{
  "clauseId": "6.1.3",
  "clauseTitle": "Determination of legal requirements",
  "complianceLevel": "PARTIAL",
  "score": 45,
  "severity": "CRITICAL",
  "matchedKeywords": ["requisitos legales", "matriz legal"],
  "missingKeywords": ["actualización", "vigente", "cumplimiento"],
  "matchedEvidence": ["legal register"],
  "missingEvidence": ["compliance calendar", "legal update procedure"],
  "finding": "La cláusula 6.1.3 está parcialmente cubierta...",
  "recommendedActions": ["Actualizar la matriz legal con normativa vigente a mayo 2026", "..."]
}
```
