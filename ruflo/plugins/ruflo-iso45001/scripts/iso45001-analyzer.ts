/**
 * ISO 45001:2018 Document Analyzer Engine
 *
 * Analyzes uploaded documents (text, markdown, CSV, JSON) against the full
 * ISO 45001:2018 + Amd 1:2024 requirements database.
 *
 * Capabilities:
 *  1. Auto-detect document type (legal matrix, risk assessment, policy, etc.)
 *  2. Extract text and map to ISO 45001 clauses via keyword matching + NLP heuristics
 *  3. Identify gaps (missing clauses, incomplete requirements)
 *  4. Generate prioritized action plan
 *  5. Produce suggested text updates to fill gaps
 *  6. Output structured JSON report + human-readable markdown
 */

import * as fs from "fs";
import * as path from "path";
import {
  ISO45001_REQUIREMENTS,
  ISO45001Requirement,
  DocumentAnalysisResult,
  DocumentType,
  GapFinding,
  GapSeverity,
  ComplianceLevel,
  SuggestedUpdate,
  GapAnalysisReport,
  LegalMatrixEntry,
  STANDARD_VERSION,
  ANALYSIS_DATE,
} from "./iso45001-requirements.js";

// ─────────────────────────────────────────────────────────────────────────────
// DOCUMENT TYPE DETECTION
// ─────────────────────────────────────────────────────────────────────────────

const DOCUMENT_TYPE_SIGNALS: Record<DocumentType, string[]> = {
  LEGAL_MATRIX: [
    "matriz legal", "legal matrix", "requisitos legales", "legal requirements",
    "decreto", "resolución", "ley ", "normativa", "legislación", "norma",
    "cumplimiento legal", "legal compliance", "registro legal"
  ],
  RISK_ASSESSMENT: [
    "matriz de riesgos", "risk matrix", "identificación de peligros", "hazard identification",
    "IPER", "IPVR", "GTC 45", "evaluación de riesgos", "risk assessment",
    "probabilidad", "consecuencia", "nivel de riesgo", "risk level", "peligro"
  ],
  "OH&S_POLICY": [
    "política de seguridad", "safety policy", "política SST", "OH&S policy",
    "política de salud", "health policy", "comprometemos", "we commit",
    "alta dirección", "top management"
  ],
  PROCEDURE: [
    "procedimiento", "procedure", "instructivo", "instruction", "proceso",
    "pasos", "steps", "responsable", "responsible", "alcance del procedimiento"
  ],
  WORK_INSTRUCTION: [
    "instrucción de trabajo", "work instruction", "tarea", "task",
    "paso a paso", "step by step", "operación", "operation"
  ],
  EMERGENCY_PLAN: [
    "plan de emergencias", "emergency plan", "evacuación", "evacuation",
    "brigada", "brigade", "simulacro", "drill", "primeros auxilios", "first aid",
    "punto de encuentro", "assembly point"
  ],
  TRAINING_RECORD: [
    "capacitación", "training", "formación", "education", "inducción", "induction",
    "asistencia", "attendance", "certificado", "certificate", "competencia"
  ],
  AUDIT_REPORT: [
    "auditoría", "audit", "hallazgo", "finding", "no conformidad", "nonconformity",
    "observación", "observation", "auditado", "auditee", "auditor"
  ],
  INCIDENT_REPORT: [
    "incidente", "incident", "accidente", "accident", "investigación", "investigation",
    "causa raíz", "root cause", "lesión", "injury", "enfermedad laboral"
  ],
  MANAGEMENT_REVIEW: [
    "revisión por la dirección", "management review", "alta dirección", "top management",
    "desempeño SST", "OH&S performance", "adecuación", "suitability"
  ],
  OBJECTIVES_PLAN: [
    "objetivos SST", "OH&S objectives", "metas", "targets", "indicadores", "KPIs",
    "plan de objetivos", "objectives plan", "programa SST"
  ],
  COMPETENCE_MATRIX: [
    "matriz de competencias", "competence matrix", "perfil de cargo", "job profile",
    "habilidades", "skills", "certificaciones", "certifications"
  ],
  COMMUNICATION_PLAN: [
    "plan de comunicación", "communication plan", "comunicación interna",
    "internal communication", "comunicación externa", "external communication"
  ],
  CONTRACTOR_PROCEDURE: [
    "contratistas", "contractors", "proveedores", "suppliers", "subcontratistas",
    "subcontractors", "gestión de contratistas", "contractor management"
  ],
  UNKNOWN: [],
};

function detectDocumentType(text: string): DocumentType {
  const lower = text.toLowerCase();
  const scores: Record<string, number> = {};

  for (const [docType, signals] of Object.entries(DOCUMENT_TYPE_SIGNALS)) {
    if (docType === "UNKNOWN") continue;
    scores[docType] = signals.filter(s => lower.includes(s.toLowerCase())).length;
  }

  const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  return (best && best[1] > 0 ? best[0] : "UNKNOWN") as DocumentType;
}

// ─────────────────────────────────────────────────────────────────────────────
// KEYWORD MATCHING ENGINE
// ─────────────────────────────────────────────────────────────────────────────

function matchKeywordsInText(
  text: string,
  requirement: ISO45001Requirement
): { matched: string[]; score: number } {
  const lower = text.toLowerCase();
  const matched: string[] = [];

  for (const kw of requirement.keywords) {
    if (lower.includes(kw.toLowerCase())) {
      matched.push(kw);
    }
  }

  // Also check evidence type keywords
  for (const ev of requirement.evidenceTypes) {
    if (lower.includes(ev.toLowerCase())) {
      matched.push(`[evidence] ${ev}`);
    }
  }

  const score = matched.length / (requirement.keywords.length + requirement.evidenceTypes.length);
  return { matched, score };
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPLIANCE LEVEL DETERMINATION
// ─────────────────────────────────────────────────────────────────────────────

function determineComplianceLevel(score: number): ComplianceLevel {
  if (score >= 0.6) return "FULL";
  if (score >= 0.25) return "PARTIAL";
  return "NONE";
}

function determineSeverity(
  requirement: ISO45001Requirement,
  complianceLevel: ComplianceLevel
): GapSeverity {
  if (complianceLevel === "FULL") return "OBSERVATION";

  // Critical clauses
  const criticalClauses = ["5.2", "6.1.2", "6.1.3", "8.1.2", "8.2", "10.2"];
  if (criticalClauses.includes(requirement.id)) {
    return complianceLevel === "NONE" ? "CRITICAL" : "MAJOR";
  }

  // Major clauses
  const majorClauses = ["4.1", "4.2", "5.1", "5.4", "6.1.1", "6.2.1", "9.1.2", "9.2", "9.3"];
  if (majorClauses.includes(requirement.id)) {
    return complianceLevel === "NONE" ? "MAJOR" : "MINOR";
  }

  return complianceLevel === "NONE" ? "MINOR" : "OBSERVATION";
}

// ─────────────────────────────────────────────────────────────────────────────
// SUGGESTED UPDATES GENERATOR
// ─────────────────────────────────────────────────────────────────────────────

function generateSuggestedUpdate(
  requirement: ISO45001Requirement,
  missingKeywords: string[],
  documentType: DocumentType
): SuggestedUpdate {
  const urgencyMap: Record<GapSeverity, SuggestedUpdate["urgency"]> = {
    CRITICAL: "IMMEDIATE",
    MAJOR: "SHORT_TERM",
    MINOR: "MEDIUM_TERM",
    OBSERVATION: "MEDIUM_TERM",
  };

  const severity = determineSeverity(requirement, "NONE");

  let suggestedAddition = "";

  switch (documentType) {
    case "LEGAL_MATRIX":
      suggestedAddition = `Agregar fila en la Matriz Legal para el requisito ISO 45001:${requirement.id} — "${requirement.clause}". ` +
        `Incluir: norma aplicable, autoridad emisora, fecha de vigencia, estado de cumplimiento, evidencia, responsable y fecha de próxima revisión. ` +
        `Palabras clave a incluir: ${missingKeywords.slice(0, 5).join(", ")}.`;
      break;
    case "RISK_ASSESSMENT":
      suggestedAddition = `Incorporar en la Matriz de Riesgos los peligros relacionados con la cláusula ${requirement.id}: "${requirement.clause}". ` +
        `Asegurar que se documenten: ${requirement.evidenceTypes.slice(0, 3).join(", ")}. ` +
        `Aplicar la jerarquía de controles (ISO 45001:2018 §8.1.2).`;
      break;
    case "OH&S_POLICY":
      suggestedAddition = `La Política SST debe incluir explícitamente el compromiso con: "${requirement.requirement.substring(0, 200)}..." ` +
        `(ISO 45001:2018 §${requirement.id}). Agregar párrafo específico firmado por la Alta Dirección.`;
      break;
    case "PROCEDURE":
      suggestedAddition = `El procedimiento debe abordar los requisitos de la cláusula ${requirement.id}: "${requirement.clause}". ` +
        `Incluir sección específica con: ${requirement.evidenceTypes.slice(0, 3).join(", ")}. ` +
        `Asegurar que el procedimiento cubra: ${missingKeywords.slice(0, 4).join(", ")}.`;
      break;
    case "EMERGENCY_PLAN":
      suggestedAddition = `El Plan de Emergencias debe cumplir con ISO 45001:2018 §8.2. ` +
        `Elementos faltantes: ${missingKeywords.slice(0, 5).join(", ")}. ` +
        `Incluir: simulacros documentados, brigada de emergencias, primeros auxilios, comunicación con autoridades.`;
      break;
    default:
      suggestedAddition = `Incorporar en el documento los requisitos de ISO 45001:2018 §${requirement.id}: "${requirement.clause}". ` +
        `Elementos requeridos: ${requirement.evidenceTypes.join(", ")}. ` +
        `Términos clave a incluir: ${missingKeywords.slice(0, 5).join(", ")}.`;
  }

  return {
    clauseId: requirement.id,
    section: requirement.section,
    suggestedAddition,
    rationale: `ISO 45001:2018 §${requirement.id} requiere: "${requirement.requirement.substring(0, 150)}..."`,
    urgency: urgencyMap[severity],
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN DOCUMENT ANALYZER
// ─────────────────────────────────────────────────────────────────────────────

export function analyzeDocument(
  text: string,
  fileName: string = "document"
): DocumentAnalysisResult {
  const documentType = detectDocumentType(text);
  const detectedLanguage = detectLanguage(text);

  const clausesCovered: string[] = [];
  const clausesMissing: string[] = [];
  const keywordsFound: Record<string, string[]> = {};
  const gaps: GapFinding[] = [];
  const suggestedUpdates: SuggestedUpdate[] = [];

  let totalScore = 0;

  for (const req of ISO45001_REQUIREMENTS) {
    const { matched, score } = matchKeywordsInText(text, req);
    const complianceLevel = determineComplianceLevel(score);
    const severity = determineSeverity(req, complianceLevel);

    if (matched.length > 0) {
      keywordsFound[req.id] = matched;
    }

    if (complianceLevel === "FULL") {
      clausesCovered.push(req.id);
    } else {
      clausesMissing.push(req.id);

      const missingKeywords = req.keywords.filter(
        kw => !text.toLowerCase().includes(kw.toLowerCase())
      );

      const gap: GapFinding = {
        clauseId: req.id,
        clauseTitle: req.clause,
        section: req.section,
        complianceLevel,
        severity,
        finding: complianceLevel === "NONE"
          ? `La cláusula ${req.id} "${req.clause}" no está cubierta en el documento.`
          : `La cláusula ${req.id} "${req.clause}" está parcialmente cubierta. Faltan elementos clave.`,
        missingElements: missingKeywords.slice(0, 8),
        existingEvidence: matched.filter(m => !m.startsWith("[evidence]")),
        recommendedActions: req.evidenceTypes.map(ev => `Incluir/verificar: ${ev}`),
        priority: severity === "CRITICAL" ? 1 : severity === "MAJOR" ? 2 : severity === "MINOR" ? 3 : 4,
        estimatedEffort: estimateEffort(req, complianceLevel),
      };

      gaps.push(gap);

      if (complianceLevel !== "FULL") {
        suggestedUpdates.push(
          generateSuggestedUpdate(req, missingKeywords, documentType)
        );
      }
    }

    totalScore += score;
  }

  const complianceScore = Math.round((totalScore / ISO45001_REQUIREMENTS.length) * 100);

  return {
    fileName,
    documentType,
    detectedLanguage,
    clausesCovered,
    clausesMissing,
    keywordsFound,
    complianceScore,
    gaps: gaps.sort((a, b) => a.priority - b.priority),
    suggestedUpdates: suggestedUpdates.sort((a, b) => {
      const order = { IMMEDIATE: 0, SHORT_TERM: 1, MEDIUM_TERM: 2 };
      return order[a.urgency] - order[b.urgency];
    }),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// FULL GAP ANALYSIS (multiple documents)
// ─────────────────────────────────────────────────────────────────────────────

export function runGapAnalysis(
  documents: Array<{ text: string; fileName: string }>,
  organizationName: string = "Organization"
): GapAnalysisReport {
  const allResults: DocumentAnalysisResult[] = documents.map(d =>
    analyzeDocument(d.text, d.fileName)
  );

  // Merge coverage across all documents
  const coveredClauses = new Set<string>();
  const allGaps: GapFinding[] = [];

  for (const result of allResults) {
    result.clausesCovered.forEach(c => coveredClauses.add(c));
  }

  // Find clauses not covered by ANY document
  for (const req of ISO45001_REQUIREMENTS) {
    if (!coveredClauses.has(req.id)) {
      allGaps.push({
        clauseId: req.id,
        clauseTitle: req.clause,
        section: req.section,
        complianceLevel: "NONE",
        severity: determineSeverity(req, "NONE"),
        finding: `La cláusula ${req.id} "${req.clause}" no está cubierta en ninguno de los documentos analizados.`,
        missingElements: req.keywords.slice(0, 6),
        existingEvidence: [],
        recommendedActions: req.evidenceTypes.map(ev => `Crear/incluir: ${ev}`),
        priority: determineSeverity(req, "NONE") === "CRITICAL" ? 1 : 2,
        estimatedEffort: "HIGH",
      });
    }
  }

  const totalClauses = ISO45001_REQUIREMENTS.length;
  const fullCompliance = coveredClauses.size;
  const noCompliance = allGaps.filter(g => g.complianceLevel === "NONE").length;
  const partialCompliance = totalClauses - fullCompliance - noCompliance;
  const overallScore = Math.round((fullCompliance / totalClauses) * 100);

  const criticalGaps = allGaps.filter(g => g.severity === "CRITICAL");
  const majorGaps = allGaps.filter(g => g.severity === "MAJOR");
  const minorGaps = allGaps.filter(g => g.severity === "MINOR");
  const observations = allGaps.filter(g => g.severity === "OBSERVATION");

  return {
    organizationName,
    analysisDate: ANALYSIS_DATE,
    analyzerVersion: STANDARD_VERSION,
    documentsAnalyzed: documents.map(d => d.fileName),
    overallComplianceScore: overallScore,
    totalClauses,
    fullCompliance,
    partialCompliance,
    noCompliance,
    criticalGaps,
    majorGaps,
    minorGaps,
    observations,
    prioritizedActionPlan: allGaps.sort((a, b) => a.priority - b.priority),
    summary: generateSummary(organizationName, overallScore, criticalGaps.length, majorGaps.length),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// LEGAL MATRIX UPDATER
// ─────────────────────────────────────────────────────────────────────────────

export function updateLegalMatrix(
  existingMatrix: LegalMatrixEntry[],
  gapReport: GapAnalysisReport
): { updatedMatrix: LegalMatrixEntry[]; addedRows: LegalMatrixEntry[]; updatedRows: LegalMatrixEntry[] } {
  const addedRows: LegalMatrixEntry[] = [];
  const updatedRows: LegalMatrixEntry[] = [];
  const updatedMatrix = [...existingMatrix];

  // For each gap, check if there's a corresponding entry in the matrix
  for (const gap of gapReport.prioritizedActionPlan) {
    const req = ISO45001_REQUIREMENTS.find(r => r.id === gap.clauseId);
    if (!req) continue;

    const existingEntry = existingMatrix.find(
      e => e.iso45001Clause.includes(gap.clauseId)
    );

    if (!existingEntry) {
      // Add new row
      const newEntry: LegalMatrixEntry = {
        id: `ISO45001-${gap.clauseId.replace(".", "-")}`,
        norm: `ISO 45001:2018 §${gap.clauseId}`,
        type: "Norma Internacional",
        country: "Internacional",
        issuedBy: "ISO (International Organization for Standardization)",
        issueDate: "2018-03-12",
        lastUpdated: gap.clauseId.includes("AMD1") ? "2024-01-01" : "2018-03-12",
        topic: req.clause,
        iso45001Clause: gap.clauseId,
        requirement: req.requirement.substring(0, 300),
        complianceStatus: gap.complianceLevel === "NONE" ? "NON_COMPLIANT" : "PARTIAL",
        evidence: gap.existingEvidence.join("; ") || "Pendiente de documentar",
        responsiblePerson: "Por asignar",
        reviewDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        notes: `GAP identificado en análisis ISO 45001 — ${ANALYSIS_DATE}. Acciones requeridas: ${gap.recommendedActions.slice(0, 2).join("; ")}`,
      };
      addedRows.push(newEntry);
      updatedMatrix.push(newEntry);
    } else if (existingEntry.complianceStatus !== "COMPLIANT") {
      // Update existing entry
      const updated = {
        ...existingEntry,
        complianceStatus: gap.complianceLevel === "NONE" ? "NON_COMPLIANT" as const : "PARTIAL" as const,
        notes: `${existingEntry.notes} | Actualizado ${ANALYSIS_DATE}: ${gap.finding}`,
        reviewDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      };
      updatedRows.push(updated);
      const idx = updatedMatrix.findIndex(e => e.id === existingEntry.id);
      if (idx >= 0) updatedMatrix[idx] = updated;
    }
  }

  return { updatedMatrix, addedRows, updatedRows };
}

// ─────────────────────────────────────────────────────────────────────────────
// MARKDOWN REPORT GENERATOR
// ─────────────────────────────────────────────────────────────────────────────

export function generateMarkdownReport(report: GapAnalysisReport): string {
  const scoreEmoji = report.overallComplianceScore >= 80 ? "🟢" :
    report.overallComplianceScore >= 50 ? "🟡" : "🔴";

  let md = `# Informe de Análisis de Cumplimiento ISO 45001:2018
## ${report.organizationName}
**Fecha de análisis:** ${report.analysisDate}  
**Estándar:** ${report.analyzerVersion}  
**Documentos analizados:** ${report.documentsAnalyzed.join(", ")}

---

## 📊 Resumen Ejecutivo

| Indicador | Valor |
|-----------|-------|
| ${scoreEmoji} **Puntuación de Cumplimiento** | **${report.overallComplianceScore}%** |
| Total de cláusulas evaluadas | ${report.totalClauses} |
| ✅ Cumplimiento total | ${report.fullCompliance} |
| ⚠️ Cumplimiento parcial | ${report.partialCompliance} |
| ❌ Sin cumplimiento | ${report.noCompliance} |
| 🔴 Brechas críticas | ${report.criticalGaps.length} |
| 🟠 Brechas mayores | ${report.majorGaps.length} |
| 🟡 Brechas menores | ${report.minorGaps.length} |

${report.summary}

---

## 🔴 Brechas Críticas (Acción Inmediata Requerida)

`;

  if (report.criticalGaps.length === 0) {
    md += "_No se identificaron brechas críticas._\n\n";
  } else {
    for (const gap of report.criticalGaps) {
      md += `### ${gap.clauseId} — ${gap.clauseTitle}
**Sección:** ${gap.section}  
**Hallazgo:** ${gap.finding}  
**Elementos faltantes:** ${gap.missingElements.join(", ")}  
**Acciones recomendadas:**
${gap.recommendedActions.map(a => `- ${a}`).join("\n")}

`;
    }
  }

  md += `---

## 🟠 Brechas Mayores

`;

  if (report.majorGaps.length === 0) {
    md += "_No se identificaron brechas mayores._\n\n";
  } else {
    for (const gap of report.majorGaps) {
      md += `### ${gap.clauseId} — ${gap.clauseTitle}
**Hallazgo:** ${gap.finding}  
**Elementos faltantes:** ${gap.missingElements.join(", ")}  
**Esfuerzo estimado:** ${gap.estimatedEffort}

`;
    }
  }

  md += `---

## 📋 Plan de Acción Priorizado

| Prioridad | Cláusula | Título | Severidad | Esfuerzo | Acción Principal |
|-----------|----------|--------|-----------|----------|-----------------|
`;

  for (const gap of report.prioritizedActionPlan.slice(0, 20)) {
    const sevEmoji = gap.severity === "CRITICAL" ? "🔴" : gap.severity === "MAJOR" ? "🟠" : gap.severity === "MINOR" ? "🟡" : "🔵";
    md += `| ${gap.priority} | ${gap.clauseId} | ${gap.clauseTitle.substring(0, 40)} | ${sevEmoji} ${gap.severity} | ${gap.estimatedEffort} | ${gap.recommendedActions[0] || "Ver detalle"} |\n`;
  }

  md += `

---

## 📚 Referencias Normativas

- **ISO 45001:2018** — Sistemas de gestión de la seguridad y salud en el trabajo
- **ISO 45001:2018/Amd 1:2024** — Enmienda sobre cambio climático
- **ILO-OSH 2001** — Directrices sobre sistemas de gestión de la SST
- **Análisis generado:** ${ANALYSIS_DATE}

---
*Informe generado por ruflo-iso45001 plugin v1.0.0*
`;

  return md;
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function detectLanguage(text: string): string {
  const spanishWords = ["de", "la", "el", "en", "que", "los", "las", "con", "para", "por"];
  const englishWords = ["the", "and", "for", "with", "that", "this", "from", "have", "are"];

  const lower = text.toLowerCase();
  const spanishCount = spanishWords.filter(w => lower.includes(` ${w} `)).length;
  const englishCount = englishWords.filter(w => lower.includes(` ${w} `)).length;

  return spanishCount > englishCount ? "es" : "en";
}

function estimateEffort(
  req: ISO45001Requirement,
  level: ComplianceLevel
): "LOW" | "MEDIUM" | "HIGH" {
  if (level === "FULL") return "LOW";
  const highEffortClauses = ["6.1.2", "6.1.3", "8.1.2", "8.2", "9.2", "10.2"];
  if (highEffortClauses.includes(req.id)) return "HIGH";
  if (level === "NONE") return "MEDIUM";
  return "LOW";
}

function generateSummary(
  org: string,
  score: number,
  critical: number,
  major: number
): string {
  if (score >= 80) {
    return `**${org}** demuestra un nivel de cumplimiento ALTO con ISO 45001:2018 (${score}%). ` +
      `Se identificaron ${critical} brechas críticas y ${major} brechas mayores que requieren atención.`;
  } else if (score >= 50) {
    return `**${org}** demuestra un nivel de cumplimiento MEDIO con ISO 45001:2018 (${score}%). ` +
      `Se requieren acciones significativas para alcanzar la certificación. ` +
      `${critical} brechas críticas deben resolverse de inmediato.`;
  } else {
    return `**${org}** presenta un nivel de cumplimiento BAJO con ISO 45001:2018 (${score}%). ` +
      `Se requiere implementación sustancial del sistema de gestión SST. ` +
      `${critical} brechas críticas y ${major} brechas mayores identificadas.`;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// CLI ENTRY POINT
// ─────────────────────────────────────────────────────────────────────────────

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  const filePath = args[1];
  const orgName = args[2] || "Mi Organización";

  if (!command) {
    console.log(`
ISO 45001:2018 Compliance Analyzer — ruflo-iso45001 v1.0.0

Usage:
  npx tsx iso45001-analyzer.ts analyze <file> [org-name]
  npx tsx iso45001-analyzer.ts gap-analysis <file1> [file2...] [--org "Name"]
  npx tsx iso45001-analyzer.ts update-matrix <matrix.json> <gap-report.json>
  npx tsx iso45001-analyzer.ts requirements [clause-id]

Examples:
  npx tsx iso45001-analyzer.ts analyze matriz-legal.txt "Empresa ABC"
  npx tsx iso45001-analyzer.ts gap-analysis politica.txt matriz-riesgos.txt --org "Empresa ABC"
  npx tsx iso45001-analyzer.ts requirements 6.1.3
    `);
    return;
  }

  if (command === "analyze" && filePath) {
    const text = fs.readFileSync(filePath, "utf-8");
    const result = analyzeDocument(text, path.basename(filePath));

    console.log("\n" + "=".repeat(60));
    console.log(`ISO 45001:2018 DOCUMENT ANALYSIS`);
    console.log("=".repeat(60));
    console.log(`File: ${result.fileName}`);
    console.log(`Type: ${result.documentType}`);
    console.log(`Language: ${result.detectedLanguage}`);
    console.log(`Compliance Score: ${result.complianceScore}%`);
    console.log(`Clauses Covered: ${result.clausesCovered.length}/${ISO45001_REQUIREMENTS.length}`);
    console.log(`Gaps Found: ${result.gaps.length}`);
    console.log("\nTop 5 Priority Gaps:");
    result.gaps.slice(0, 5).forEach((g, i) => {
      console.log(`  ${i + 1}. [${g.severity}] ${g.clauseId} — ${g.clauseTitle}`);
    });

    const outputPath = filePath.replace(/\.[^.]+$/, "") + "-iso45001-analysis.json";
    fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
    console.log(`\nFull report saved to: ${outputPath}`);

  } else if (command === "requirements") {
    const clauseId = filePath;
    if (clauseId) {
      const req = ISO45001_REQUIREMENTS.find(r => r.id === clauseId);
      if (req) {
        console.log(`\nISO 45001:2018 §${req.id} — ${req.clause}`);
        console.log(`Section: ${req.section}`);
        console.log(`Type: ${req.type}`);
        console.log(`\nRequirement:\n${req.requirement}`);
        console.log(`\nKeywords: ${req.keywords.join(", ")}`);
        console.log(`\nEvidence Types: ${req.evidenceTypes.join(", ")}`);
      } else {
        console.log(`Clause ${clauseId} not found.`);
        console.log(`Available clauses: ${ISO45001_REQUIREMENTS.map(r => r.id).join(", ")}`);
      }
    } else {
      console.log("\nAll ISO 45001:2018 Clauses:");
      ISO45001_REQUIREMENTS.forEach(r => {
        console.log(`  ${r.id.padEnd(12)} ${r.clause}`);
      });
    }
  }
}

main().catch(console.error);
