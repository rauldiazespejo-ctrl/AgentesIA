/**
 * ISO 45001:2018 MCP Tools — Ruflo Plugin
 *
 * Exposes the following MCP tools to Claude:
 *  - iso45001_analyze_document     : Analyze a document for ISO 45001 compliance
 *  - iso45001_gap_analysis         : Run full gap analysis across multiple documents
 *  - iso45001_update_legal_matrix  : Update/enrich a legal matrix with missing requirements
 *  - iso45001_get_requirements     : Get ISO 45001 requirements for a specific clause
 *  - iso45001_generate_report      : Generate a full compliance report in markdown
 *  - iso45001_list_clauses         : List all ISO 45001:2018 clauses
 *  - iso45001_check_compliance     : Quick compliance check for a specific clause
 */

import {
  analyzeDocument,
  runGapAnalysis,
  updateLegalMatrix,
  generateMarkdownReport,
} from "./iso45001-analyzer.js";

import {
  ISO45001_REQUIREMENTS,
  getRequirementById,
  getRequirementsBySection,
  STANDARD_VERSION,
  ANALYSIS_DATE,
  LegalMatrixEntry,
} from "./iso45001-requirements.js";

// ─────────────────────────────────────────────────────────────────────────────
// MCP TOOL DEFINITIONS
// ─────────────────────────────────────────────────────────────────────────────

export const ISO45001_MCP_TOOLS = [
  {
    name: "iso45001_analyze_document",
    description: "Analyze a document (legal matrix, risk assessment, policy, procedure, etc.) against ISO 45001:2018 requirements. Returns compliance score, covered clauses, gaps, and suggested updates.",
    inputSchema: {
      type: "object",
      properties: {
        document_text: {
          type: "string",
          description: "Full text content of the document to analyze",
        },
        file_name: {
          type: "string",
          description: "Name of the document file (used for type detection)",
        },
        output_format: {
          type: "string",
          enum: ["json", "markdown", "summary"],
          description: "Output format: json (full data), markdown (report), summary (brief)",
          default: "summary",
        },
      },
      required: ["document_text"],
    },
  },
  {
    name: "iso45001_gap_analysis",
    description: "Run a comprehensive ISO 45001:2018 gap analysis across multiple documents. Identifies which clauses are covered, partially covered, or missing across the entire document set.",
    inputSchema: {
      type: "object",
      properties: {
        documents: {
          type: "array",
          items: {
            type: "object",
            properties: {
              text: { type: "string", description: "Document text content" },
              file_name: { type: "string", description: "Document file name" },
            },
            required: ["text"],
          },
          description: "Array of documents to analyze",
        },
        organization_name: {
          type: "string",
          description: "Name of the organization being audited",
          default: "Mi Organización",
        },
        output_format: {
          type: "string",
          enum: ["json", "markdown"],
          default: "markdown",
        },
      },
      required: ["documents"],
    },
  },
  {
    name: "iso45001_update_legal_matrix",
    description: "Update a legal matrix (JSON array) to incorporate missing ISO 45001:2018 requirements identified in a gap analysis. Adds new rows for uncovered clauses and updates existing rows with compliance status.",
    inputSchema: {
      type: "object",
      properties: {
        existing_matrix_json: {
          type: "string",
          description: "JSON string of the existing legal matrix (array of LegalMatrixEntry objects)",
        },
        gap_report_json: {
          type: "string",
          description: "JSON string of the gap analysis report (from iso45001_gap_analysis)",
        },
        output_format: {
          type: "string",
          enum: ["json", "csv", "summary"],
          default: "json",
        },
      },
      required: ["existing_matrix_json", "gap_report_json"],
    },
  },
  {
    name: "iso45001_get_requirements",
    description: "Get the full ISO 45001:2018 requirements for a specific clause or section. Includes requirement text, keywords, evidence types, and legal references.",
    inputSchema: {
      type: "object",
      properties: {
        clause_id: {
          type: "string",
          description: "ISO 45001 clause ID (e.g. '4.1', '6.1.3', '8.2'). Use 'all' to list all clauses.",
        },
        section: {
          type: "string",
          description: "Section number to filter (e.g. '4', '6', '8'). Optional.",
        },
      },
      required: [],
    },
  },
  {
    name: "iso45001_generate_report",
    description: "Generate a comprehensive ISO 45001:2018 compliance audit report in markdown format from a gap analysis result.",
    inputSchema: {
      type: "object",
      properties: {
        gap_report_json: {
          type: "string",
          description: "JSON string of the gap analysis report",
        },
        include_action_plan: {
          type: "boolean",
          description: "Include prioritized action plan in the report",
          default: true,
        },
        language: {
          type: "string",
          enum: ["es", "en"],
          description: "Report language (es=Spanish, en=English)",
          default: "es",
        },
      },
      required: ["gap_report_json"],
    },
  },
  {
    name: "iso45001_list_clauses",
    description: "List all ISO 45001:2018 clauses with their titles and sections. Useful for understanding the full scope of the standard.",
    inputSchema: {
      type: "object",
      properties: {
        section_filter: {
          type: "string",
          description: "Filter by section number (e.g. '4', '6', '8'). Optional.",
        },
        include_keywords: {
          type: "boolean",
          description: "Include keywords for each clause",
          default: false,
        },
      },
      required: [],
    },
  },
  {
    name: "iso45001_check_compliance",
    description: "Quick compliance check: given a text snippet and a clause ID, determine if the text satisfies that specific ISO 45001:2018 requirement.",
    inputSchema: {
      type: "object",
      properties: {
        text: {
          type: "string",
          description: "Text to check for compliance",
        },
        clause_id: {
          type: "string",
          description: "ISO 45001 clause ID to check against (e.g. '6.1.3')",
        },
      },
      required: ["text", "clause_id"],
    },
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// MCP TOOL HANDLERS
// ─────────────────────────────────────────────────────────────────────────────

export async function handleISO45001Tool(
  toolName: string,
  input: Record<string, unknown>
): Promise<{ content: Array<{ type: string; text: string }> }> {

  try {
    switch (toolName) {

      case "iso45001_analyze_document": {
        const text = input.document_text as string;
        const fileName = (input.file_name as string) || "document";
        const format = (input.output_format as string) || "summary";

        const result = analyzeDocument(text, fileName);

        if (format === "json") {
          return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
        }

        if (format === "markdown") {
          const report = runGapAnalysis([{ text, fileName }], "Análisis de Documento");
          return { content: [{ type: "text", text: generateMarkdownReport(report) }] };
        }

        // Summary format
        const summary = `## Análisis ISO 45001:2018 — ${result.fileName}

**Tipo de documento detectado:** ${result.documentType}
**Idioma:** ${result.detectedLanguage === "es" ? "Español" : "English"}
**Puntuación de cumplimiento:** ${result.complianceScore}%
**Cláusulas cubiertas:** ${result.clausesCovered.length}/${ISO45001_REQUIREMENTS.length}
**Brechas identificadas:** ${result.gaps.length}

### Brechas Críticas (${result.gaps.filter(g => g.severity === "CRITICAL").length}):
${result.gaps.filter(g => g.severity === "CRITICAL").map(g =>
  `- **${g.clauseId}** ${g.clauseTitle}: ${g.finding}`
).join("\n") || "_Ninguna_"}

### Brechas Mayores (${result.gaps.filter(g => g.severity === "MAJOR").length}):
${result.gaps.filter(g => g.severity === "MAJOR").slice(0, 5).map(g =>
  `- **${g.clauseId}** ${g.clauseTitle}`
).join("\n") || "_Ninguna_"}

### Top 3 Actualizaciones Sugeridas:
${result.suggestedUpdates.slice(0, 3).map((u, i) =>
  `${i + 1}. **[${u.urgency}]** §${u.clauseId}: ${u.suggestedAddition.substring(0, 150)}...`
).join("\n")}`;

        return { content: [{ type: "text", text: summary }] };
      }

      case "iso45001_gap_analysis": {
        const docs = input.documents as Array<{ text: string; file_name?: string }>;
        const orgName = (input.organization_name as string) || "Mi Organización";
        const format = (input.output_format as string) || "markdown";

        const documents = docs.map(d => ({ text: d.text, fileName: d.file_name || "document" }));
        const report = runGapAnalysis(documents, orgName);

        if (format === "json") {
          return { content: [{ type: "text", text: JSON.stringify(report, null, 2) }] };
        }

        return { content: [{ type: "text", text: generateMarkdownReport(report) }] };
      }

      case "iso45001_update_legal_matrix": {
        const matrixJson = input.existing_matrix_json as string;
        const reportJson = input.gap_report_json as string;
        const format = (input.output_format as string) || "json";

        const existingMatrix: LegalMatrixEntry[] = JSON.parse(matrixJson);
        const gapReport = JSON.parse(reportJson);

        const { updatedMatrix, addedRows, updatedRows } = updateLegalMatrix(existingMatrix, gapReport);

        if (format === "csv") {
          const headers = Object.keys(updatedMatrix[0] || {}).join(",");
          const rows = updatedMatrix.map(row =>
            Object.values(row).map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")
          );
          return { content: [{ type: "text", text: [headers, ...rows].join("\n") }] };
        }

        if (format === "summary") {
          return {
            content: [{
              type: "text",
              text: `## Actualización de Matriz Legal ISO 45001:2018

**Filas agregadas:** ${addedRows.length}
**Filas actualizadas:** ${updatedRows.length}
**Total de filas en matriz actualizada:** ${updatedMatrix.length}

### Nuevas filas agregadas:
${addedRows.slice(0, 10).map(r => `- **${r.id}** — ${r.norm} (${r.complianceStatus})`).join("\n")}

### Filas actualizadas:
${updatedRows.slice(0, 10).map(r => `- **${r.id}** — Estado: ${r.complianceStatus}`).join("\n")}`,
            }],
          };
        }

        return { content: [{ type: "text", text: JSON.stringify(updatedMatrix, null, 2) }] };
      }

      case "iso45001_get_requirements": {
        const clauseId = input.clause_id as string;
        const section = input.section as string;

        if (!clauseId || clauseId === "all") {
          const reqs = section
            ? getRequirementsBySection(section)
            : ISO45001_REQUIREMENTS;

          const text = reqs.map(r =>
            `### §${r.id} — ${r.clause}\n**Sección:** ${r.section}\n**Tipo:** ${r.type}\n**Requisito:** ${r.requirement.substring(0, 200)}...\n**Palabras clave:** ${r.keywords.slice(0, 6).join(", ")}\n**Evidencias:** ${r.evidenceTypes.join(", ")}\n`
          ).join("\n---\n");

          return { content: [{ type: "text", text: `# ISO 45001:2018 — Requisitos\n\n${text}` }] };
        }

        const req = getRequirementById(clauseId);
        if (!req) {
          return {
            content: [{
              type: "text",
              text: `Cláusula ${clauseId} no encontrada. Cláusulas disponibles: ${ISO45001_REQUIREMENTS.map(r => r.id).join(", ")}`,
            }],
          };
        }

        const text = `## ISO 45001:2018 §${req.id} — ${req.clause}

**Sección:** ${req.section}
**Tipo de requisito:** ${req.type}
${req.amendedBy ? `**Modificado por:** ${req.amendedBy}` : ""}

### Requisito Completo:
${req.requirement}

### Palabras Clave para Identificación:
${req.keywords.join(", ")}

### Tipos de Evidencia Aceptables:
${req.evidenceTypes.map(e => `- ${e}`).join("\n")}

${req.legalReferences ? `### Referencias Legales:\n${req.legalReferences.join("\n")}` : ""}`;

        return { content: [{ type: "text", text }] };
      }

      case "iso45001_generate_report": {
        const reportJson = input.gap_report_json as string;
        const report = JSON.parse(reportJson);
        const markdown = generateMarkdownReport(report);
        return { content: [{ type: "text", text: markdown }] };
      }

      case "iso45001_list_clauses": {
        const sectionFilter = input.section_filter as string;
        const includeKeywords = input.include_keywords as boolean;

        const reqs = sectionFilter
          ? ISO45001_REQUIREMENTS.filter(r => r.id.startsWith(sectionFilter))
          : ISO45001_REQUIREMENTS;

        const grouped: Record<string, typeof reqs> = {};
        for (const req of reqs) {
          if (!grouped[req.section]) grouped[req.section] = [];
          grouped[req.section].push(req);
        }

        let text = `# ISO 45001:2018 — Listado de Cláusulas\n**Estándar:** ${STANDARD_VERSION}\n**Total:** ${reqs.length} cláusulas\n\n`;

        for (const [section, clauses] of Object.entries(grouped)) {
          text += `## ${section}\n\n`;
          for (const c of clauses) {
            text += `- **§${c.id}** — ${c.clause}`;
            if (includeKeywords) {
              text += `\n  _Palabras clave: ${c.keywords.slice(0, 4).join(", ")}_`;
            }
            text += "\n";
          }
          text += "\n";
        }

        return { content: [{ type: "text", text }] };
      }

      case "iso45001_check_compliance": {
        const text = input.text as string;
        const clauseId = input.clause_id as string;

        const req = getRequirementById(clauseId);
        if (!req) {
          return {
            content: [{
              type: "text",
              text: `Cláusula ${clauseId} no encontrada en ISO 45001:2018.`,
            }],
          };
        }

        const lower = text.toLowerCase();
        const matchedKeywords = req.keywords.filter(kw => lower.includes(kw.toLowerCase()));
        const matchedEvidence = req.evidenceTypes.filter(ev => lower.includes(ev.toLowerCase()));
        const score = (matchedKeywords.length + matchedEvidence.length) /
          (req.keywords.length + req.evidenceTypes.length);

        const level = score >= 0.6 ? "COMPLIANT" : score >= 0.25 ? "PARTIAL" : "NON_COMPLIANT";
        const emoji = level === "COMPLIANT" ? "✅" : level === "PARTIAL" ? "⚠️" : "❌";

        const result = `## Verificación de Cumplimiento — §${req.id}

${emoji} **Estado:** ${level} (${Math.round(score * 100)}%)

**Cláusula:** ${req.clause}

**Palabras clave encontradas (${matchedKeywords.length}/${req.keywords.length}):**
${matchedKeywords.length > 0 ? matchedKeywords.map(k => `✓ ${k}`).join(", ") : "_Ninguna_"}

**Evidencias encontradas (${matchedEvidence.length}/${req.evidenceTypes.length}):**
${matchedEvidence.length > 0 ? matchedEvidence.map(e => `✓ ${e}`).join(", ") : "_Ninguna_"}

**Palabras clave faltantes:**
${req.keywords.filter(k => !lower.includes(k.toLowerCase())).slice(0, 6).join(", ")}

**Requisito completo:**
${req.requirement}`;

        return { content: [{ type: "text", text: result }] };
      }

      default:
        return {
          content: [{
            type: "text",
            text: `Tool ${toolName} not found in ruflo-iso45001 plugin.`,
          }],
        };
    }
  } catch (error) {
    return {
      content: [{
        type: "text",
        text: `Error executing ${toolName}: ${error instanceof Error ? error.message : String(error)}`,
      }],
    };
  }
}
