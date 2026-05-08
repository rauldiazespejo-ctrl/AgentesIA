/**
 * ISO 45001:2018 — Occupational Health & Safety Management Systems
 * Complete Requirements Database (updated to May 2026)
 *
 * Structure follows the High Level Structure (HLS/Annex SL) used by all
 * ISO management system standards. Each clause maps to auditable requirements.
 *
 * References:
 *  - ISO 45001:2018 (en)
 *  - ISO 45001:2018/Amd 1:2024 (Climate change amendment)
 *  - ILO-OSH 2001 Guidelines
 *  - Regional legal updates through May 2026
 */

export interface ISO45001Requirement {
  id: string;           // e.g. "4.1", "6.1.2.1"
  clause: string;       // Human-readable clause title
  section: string;      // Top-level section name
  type: "SHALL" | "SHOULD" | "MAY";
  requirement: string;  // Full requirement text
  keywords: string[];   // Keywords to match in documents
  evidenceTypes: string[]; // Types of evidence that satisfy this requirement
  legalReferences?: string[]; // Applicable legal norms (generic)
  amendedBy?: string;   // Amendment reference if updated post-2018
}

export interface ISO45001Clause {
  id: string;
  title: string;
  description: string;
  requirements: ISO45001Requirement[];
  subclauses?: ISO45001Clause[];
}

// ─────────────────────────────────────────────────────────────────────────────
// FULL ISO 45001:2018 REQUIREMENTS DATABASE
// ─────────────────────────────────────────────────────────────────────────────

export const ISO45001_REQUIREMENTS: ISO45001Requirement[] = [

  // ── CLAUSE 4: CONTEXT OF THE ORGANIZATION ────────────────────────────────

  {
    id: "4.1",
    clause: "Understanding the organization and its context",
    section: "4. Context of the Organization",
    type: "SHALL",
    requirement: "The organization shall determine external and internal issues that are relevant to its purpose and that affect its ability to achieve the intended outcome(s) of its OH&S management system.",
    keywords: ["contexto", "context", "issues", "factores externos", "factores internos", "partes interesadas", "stakeholders", "PESTLE", "FODA", "SWOT"],
    evidenceTypes: ["context analysis", "SWOT/PESTLE matrix", "strategic plan", "management review minutes"],
  },
  {
    id: "4.2",
    clause: "Understanding the needs and expectations of workers and other interested parties",
    section: "4. Context of the Organization",
    type: "SHALL",
    requirement: "The organization shall determine the interested parties (other than workers) that are relevant to the OH&S management system; the relevant needs and expectations (i.e. requirements) of workers and other interested parties; and which of these needs and expectations are or could become legal requirements and other requirements.",
    keywords: ["partes interesadas", "interested parties", "trabajadores", "workers", "necesidades", "expectations", "requisitos legales", "legal requirements", "contratistas", "contractors"],
    evidenceTypes: ["interested parties register", "stakeholder analysis", "worker consultation records", "legal register"],
  },
  {
    id: "4.3",
    clause: "Determining the scope of the OH&S management system",
    section: "4. Context of the Organization",
    type: "SHALL",
    requirement: "The organization shall determine the boundaries and applicability of the OH&S management system to establish its scope. The scope shall be available as documented information.",
    keywords: ["alcance", "scope", "límites", "boundaries", "aplicabilidad", "applicability", "sistema de gestión", "management system"],
    evidenceTypes: ["scope document", "OH&S manual", "documented information"],
  },
  {
    id: "4.4",
    clause: "OH&S management system",
    section: "4. Context of the Organization",
    type: "SHALL",
    requirement: "To achieve the intended outcomes of the OH&S management system, including enhancing occupational health and safety performance, the organization shall establish, implement, maintain and continually improve an OH&S management system, including the processes needed and their interactions.",
    keywords: ["sistema de gestión SST", "SGSST", "OH&S management system", "establecer", "implementar", "mantener", "mejorar", "procesos"],
    evidenceTypes: ["OH&S manual", "process map", "management system documentation"],
  },

  // ── CLAUSE 5: LEADERSHIP AND WORKER PARTICIPATION ────────────────────────

  {
    id: "5.1",
    clause: "Leadership and commitment",
    section: "5. Leadership and Worker Participation",
    type: "SHALL",
    requirement: "Top management shall demonstrate leadership and commitment with respect to the OH&S management system by: taking overall responsibility and accountability; ensuring OH&S policy and objectives are established; ensuring integration of OH&S requirements into business processes; providing resources; communicating importance of OH&S; ensuring the system achieves intended outcomes; directing and supporting persons to contribute; ensuring and promoting continual improvement; supporting other relevant management roles.",
    keywords: ["alta dirección", "top management", "liderazgo", "leadership", "compromiso", "commitment", "responsabilidad", "accountability", "política SST", "OH&S policy", "recursos", "resources"],
    evidenceTypes: ["management review minutes", "policy signed by top management", "resource allocation records", "leadership communications"],
  },
  {
    id: "5.2",
    clause: "OH&S policy",
    section: "5. Leadership and Worker Participation",
    type: "SHALL",
    requirement: "Top management shall establish, implement and maintain an OH&S policy that: includes a commitment to provide safe and healthy working conditions; provides a framework for setting OH&S objectives; includes a commitment to fulfil legal requirements and other requirements; includes a commitment to eliminate hazards and reduce OH&S risks; includes a commitment to continual improvement; includes a commitment to consultation and participation of workers.",
    keywords: ["política SST", "OH&S policy", "política de seguridad", "safety policy", "condiciones seguras", "safe conditions", "mejora continua", "continual improvement", "eliminación de peligros", "hazard elimination"],
    evidenceTypes: ["OH&S policy document", "signed policy", "policy communication records"],
  },
  {
    id: "5.3",
    clause: "Organizational roles, responsibilities and authorities",
    section: "5. Leadership and Worker Participation",
    type: "SHALL",
    requirement: "Top management shall ensure that the responsibilities and authorities for relevant roles within the OH&S management system are assigned and communicated at all levels within the organization; and are documented as documented information.",
    keywords: ["roles", "responsabilidades", "responsibilities", "autoridades", "authorities", "funciones", "organigrama", "org chart", "RACI", "matriz de responsabilidades"],
    evidenceTypes: ["organizational chart", "job descriptions", "responsibility matrix", "RACI matrix"],
  },
  {
    id: "5.4",
    clause: "Consultation and participation of workers",
    section: "5. Leadership and Worker Participation",
    type: "SHALL",
    requirement: "The organization shall establish, implement and maintain process(es) for consultation and participation of workers at all applicable levels and functions, and, where they exist, workers' representatives, in the development, planning, implementation, performance evaluation and actions for improvement of the OH&S management system.",
    keywords: ["consulta", "consultation", "participación", "participation", "trabajadores", "workers", "representantes", "representatives", "comité SST", "safety committee", "COPASST", "COPASO"],
    evidenceTypes: ["consultation records", "participation minutes", "safety committee records", "worker survey results"],
  },

  // ── CLAUSE 6: PLANNING ────────────────────────────────────────────────────

  {
    id: "6.1.1",
    clause: "Actions to address risks and opportunities — General",
    section: "6. Planning",
    type: "SHALL",
    requirement: "When planning for the OH&S management system, the organization shall consider the issues referred to in 4.1, the requirements referred to in 4.2 and 4.3, and determine the risks and opportunities that need to be addressed to give assurance that the OH&S management system can achieve its intended outcome(s); prevent, or reduce, undesired effects; achieve continual improvement.",
    keywords: ["riesgos", "risks", "oportunidades", "opportunities", "planificación", "planning", "resultados previstos", "intended outcomes"],
    evidenceTypes: ["risk register", "opportunity register", "planning documents"],
  },
  {
    id: "6.1.2",
    clause: "Hazard identification and assessment of risks and opportunities",
    section: "6. Planning",
    type: "SHALL",
    requirement: "The organization shall establish, implement and maintain process(es) for hazard identification that is ongoing and proactive. The process(es) shall take into account: how work is organized, social factors, leadership and culture; routine and non-routine activities and situations; past relevant incidents; potential emergency situations; people, including contractors, visitors, workers in locations not under the organization's control; hazards originating outside the workplace; infrastructure, equipment, materials, substances and physical conditions; design of work areas, processes, installations, machinery/equipment, operating procedures and work organization.",
    keywords: ["identificación de peligros", "hazard identification", "IPER", "IPVR", "matriz de riesgos", "risk matrix", "peligros", "hazards", "evaluación de riesgos", "risk assessment", "panorama de riesgos", "GTC 45", "NTP"],
    evidenceTypes: ["hazard identification register", "risk assessment matrix", "IPER/IPVR", "job safety analysis", "GTC 45 matrix"],
  },
  {
    id: "6.1.2.1",
    clause: "Hazard identification",
    section: "6. Planning",
    type: "SHALL",
    requirement: "The organization shall establish, implement and maintain a process(es) for ongoing and proactive hazard identification. The process shall consider all workers, activities, situations, and infrastructure.",
    keywords: ["identificación de peligros", "hazard identification", "peligros", "hazards", "actividades", "activities", "infraestructura", "infrastructure"],
    evidenceTypes: ["hazard identification procedure", "hazard register", "workplace inspection records"],
  },
  {
    id: "6.1.2.2",
    clause: "Assessment of OH&S risks and other risks to the OH&S management system",
    section: "6. Planning",
    type: "SHALL",
    requirement: "The organization shall establish, implement and maintain process(es) to assess OH&S risks from the identified hazards, while taking into account the effectiveness of existing controls; and to determine and assess the other risks related to the establishment, implementation, operation and maintenance of the OH&S management system.",
    keywords: ["evaluación de riesgos SST", "OH&S risk assessment", "controles existentes", "existing controls", "probabilidad", "probability", "consecuencia", "consequence", "nivel de riesgo", "risk level"],
    evidenceTypes: ["risk assessment methodology", "risk matrix", "risk evaluation records"],
  },
  {
    id: "6.1.2.3",
    clause: "Assessment of OH&S opportunities and other opportunities",
    section: "6. Planning",
    type: "SHALL",
    requirement: "The organization shall establish, implement and maintain process(es) to assess OH&S opportunities to enhance OH&S performance, while taking into account planned changes to the organization, its policies, its processes or its activities; and opportunities to adapt work, work organization and work environment to workers.",
    keywords: ["oportunidades SST", "OH&S opportunities", "mejora del desempeño", "performance improvement", "adaptación del trabajo", "work adaptation"],
    evidenceTypes: ["opportunity assessment records", "improvement proposals", "management review outputs"],
  },
  {
    id: "6.1.3",
    clause: "Determination of legal requirements and other requirements",
    section: "6. Planning",
    type: "SHALL",
    requirement: "The organization shall establish, implement and maintain process(es) to determine and have access to up-to-date legal requirements and other requirements that are applicable to its hazards, OH&S risks and OH&S management system; determine how these legal requirements and other requirements apply to the organization and what needs to be communicated; take these legal requirements and other requirements into account when establishing, implementing, maintaining and continually improving its OH&S management system.",
    keywords: ["requisitos legales", "legal requirements", "matriz legal", "legal matrix", "legislación", "legislation", "normativa", "regulations", "decreto", "decree", "resolución", "resolution", "ley", "law", "actualización legal", "legal update", "vigente", "current"],
    evidenceTypes: ["legal register", "legal matrix", "compliance calendar", "legal update procedure", "regulatory tracking"],
    legalReferences: ["ISO 45001:2018 §6.1.3", "ILO-OSH 2001 §3.7"],
  },
  {
    id: "6.1.4",
    clause: "Planning action",
    section: "6. Planning",
    type: "SHALL",
    requirement: "The organization shall plan actions to address risks and opportunities; legal requirements and other requirements; prepare for and respond to emergency situations. The organization shall plan how to integrate and implement the actions into its OH&S management system processes or other business processes; and evaluate the effectiveness of these actions.",
    keywords: ["plan de acción", "action plan", "acciones correctivas", "corrective actions", "emergencias", "emergencies", "integración", "integration"],
    evidenceTypes: ["action plan", "corrective action register", "emergency response plan"],
  },
  {
    id: "6.2.1",
    clause: "OH&S objectives",
    section: "6. Planning",
    type: "SHALL",
    requirement: "The organization shall establish OH&S objectives at relevant functions and levels to maintain and continually improve the OH&S management system and OH&S performance. The OH&S objectives shall be consistent with the OH&S policy; measurable (if practicable) or capable of performance evaluation; take into account applicable requirements; take into account the results of the assessment of risks and opportunities; be monitored; be communicated; be updated as appropriate.",
    keywords: ["objetivos SST", "OH&S objectives", "metas", "targets", "indicadores", "KPIs", "medibles", "measurable", "SMART"],
    evidenceTypes: ["OH&S objectives document", "KPI dashboard", "performance targets", "management review records"],
  },
  {
    id: "6.2.2",
    clause: "Planning to achieve OH&S objectives",
    section: "6. Planning",
    type: "SHALL",
    requirement: "When planning how to achieve its OH&S objectives, the organization shall determine: what will be done; what resources will be required; who will be responsible; when it will be completed; how the results will be evaluated, including indicators for monitoring.",
    keywords: ["plan para objetivos", "objectives plan", "recursos", "resources", "responsable", "responsible", "plazo", "timeline", "indicadores", "indicators"],
    evidenceTypes: ["objectives action plan", "resource allocation", "responsibility assignment"],
  },

  // ── CLAUSE 7: SUPPORT ─────────────────────────────────────────────────────

  {
    id: "7.1",
    clause: "Resources",
    section: "7. Support",
    type: "SHALL",
    requirement: "The organization shall determine and provide the resources needed for the establishment, implementation, maintenance and continual improvement of the OH&S management system.",
    keywords: ["recursos", "resources", "presupuesto", "budget", "infraestructura", "infrastructure", "tecnología", "technology"],
    evidenceTypes: ["budget allocation", "resource plan", "infrastructure inventory"],
  },
  {
    id: "7.2",
    clause: "Competence",
    section: "7. Support",
    type: "SHALL",
    requirement: "The organization shall determine the necessary competence of workers that affects or can affect its OH&S performance; ensure that workers are competent (including the ability to identify hazards) on the basis of appropriate education, training or experience; where applicable, take actions to acquire and maintain the necessary competence, and evaluate the effectiveness of the actions taken; retain appropriate documented information as evidence of competence.",
    keywords: ["competencia", "competence", "capacitación", "training", "formación", "education", "habilidades", "skills", "certificaciones", "certifications", "inducción", "induction", "entrenamiento", "training records"],
    evidenceTypes: ["competence matrix", "training records", "training plan", "certificates", "induction records"],
  },
  {
    id: "7.3",
    clause: "Awareness",
    section: "7. Support",
    type: "SHALL",
    requirement: "Workers shall be made aware of: the OH&S policy and OH&S objectives; their contribution to the effectiveness of the OH&S management system, including the benefits of improved OH&S performance; the implications and potential consequences of not conforming to the OH&S management system requirements; incidents and the outcomes of investigations that are relevant to them; hazards, OH&S risks and actions determined that are relevant to them; the ability to remove themselves from work situations that they consider present an imminent and serious danger to their life or health.",
    keywords: ["sensibilización", "awareness", "concienciación", "política SST", "OH&S policy", "peligros relevantes", "relevant hazards", "derecho a retirarse", "right to withdraw", "peligro inminente", "imminent danger"],
    evidenceTypes: ["awareness training records", "communication records", "toolbox talks", "safety briefings"],
  },
  {
    id: "7.4",
    clause: "Communication",
    section: "7. Support",
    type: "SHALL",
    requirement: "The organization shall establish, implement and maintain process(es) needed for internal and external communications relevant to the OH&S management system, including determining on what it will communicate; when to communicate; with whom to communicate; how to communicate; who communicates. The organization shall take into account diversity aspects (e.g. gender, language, culture, literacy, disability) when considering its communication needs.",
    keywords: ["comunicación", "communication", "comunicación interna", "internal communication", "comunicación externa", "external communication", "diversidad", "diversity", "idioma", "language"],
    evidenceTypes: ["communication plan", "communication records", "meeting minutes", "bulletin boards", "intranet posts"],
  },
  {
    id: "7.5",
    clause: "Documented information",
    section: "7. Support",
    type: "SHALL",
    requirement: "The organization's OH&S management system shall include documented information required by this document; and documented information determined by the organization as being necessary for the effectiveness of the OH&S management system. When creating and updating documented information the organization shall ensure appropriate identification and description; format and media; review and approval for suitability and adequacy.",
    keywords: ["información documentada", "documented information", "documentos", "documents", "registros", "records", "control de documentos", "document control", "versión", "version", "aprobación", "approval"],
    evidenceTypes: ["document control procedure", "document register", "records management system"],
  },

  // ── CLAUSE 8: OPERATION ───────────────────────────────────────────────────

  {
    id: "8.1.1",
    clause: "Operational planning and control — General",
    section: "8. Operation",
    type: "SHALL",
    requirement: "The organization shall plan, implement, control, maintain and continually improve processes needed to meet requirements for the provision of products and services, and to implement the actions determined in Clause 6, by establishing criteria for the processes; implementing control of the processes in accordance with the criteria; maintaining and retaining documented information to the extent necessary to have confidence that the processes have been carried out as planned; adapting work to workers.",
    keywords: ["planificación operacional", "operational planning", "control operacional", "operational control", "procesos", "processes", "criterios", "criteria", "adaptación del trabajo", "work adaptation"],
    evidenceTypes: ["operational procedures", "work instructions", "process controls", "operational records"],
  },
  {
    id: "8.1.2",
    clause: "Eliminating hazards and reducing OH&S risks",
    section: "8. Operation",
    type: "SHALL",
    requirement: "The organization shall establish, implement and maintain process(es) for the elimination of hazards and reduction of OH&S risks using the following hierarchy of controls: eliminate the hazard; substitute with less hazardous processes, operations, materials or equipment; use engineering controls and reorganization of work; use administrative controls, including training; use adequate personal protective equipment.",
    keywords: ["jerarquía de controles", "hierarchy of controls", "eliminación", "elimination", "sustitución", "substitution", "controles de ingeniería", "engineering controls", "controles administrativos", "administrative controls", "EPP", "PPE", "equipo de protección personal", "personal protective equipment"],
    evidenceTypes: ["hierarchy of controls documentation", "control measures register", "PPE matrix", "engineering control records"],
  },
  {
    id: "8.1.3",
    clause: "Management of change",
    section: "8. Operation",
    type: "SHALL",
    requirement: "The organization shall establish a process(es) for the implementation and control of planned temporary and permanent changes that impact OH&S performance, including new products, services and processes, or changes to existing products, services and processes; changes to legal requirements and other requirements; changes in knowledge or information about hazards and OH&S risks; developments in knowledge and technology.",
    keywords: ["gestión del cambio", "management of change", "cambios", "changes", "nuevos procesos", "new processes", "cambios legales", "legal changes", "MOC"],
    evidenceTypes: ["change management procedure", "change request records", "MOC register"],
  },
  {
    id: "8.1.4",
    clause: "Procurement",
    section: "8. Operation",
    type: "SHALL",
    requirement: "The organization shall establish, implement and maintain process(es) to control the procurement of products and services in order to ensure their conformity to its OH&S management system. The organization shall coordinate its procurement process(es) with its contractors, in order to identify the hazards and to assess and control the OH&S risks arising from contractors' activities and operations that impact the organization; and ensure that the requirements of the OH&S management system are met by contractors.",
    keywords: ["adquisiciones", "procurement", "contratistas", "contractors", "proveedores", "suppliers", "subcontratistas", "subcontractors", "requisitos SST contratistas", "contractor OH&S requirements"],
    evidenceTypes: ["procurement procedure", "contractor management procedure", "contractor evaluation records", "contractor OH&S requirements"],
  },
  {
    id: "8.1.4.1",
    clause: "General procurement",
    section: "8. Operation",
    type: "SHALL",
    requirement: "The organization shall establish, implement and maintain process(es) to control the procurement of products and services in order to ensure their conformity to its OH&S management system.",
    keywords: ["adquisiciones", "procurement", "productos", "products", "servicios", "services", "conformidad", "conformity"],
    evidenceTypes: ["procurement procedure", "supplier evaluation", "product safety data sheets"],
  },
  {
    id: "8.1.4.2",
    clause: "Contractors",
    section: "8. Operation",
    type: "SHALL",
    requirement: "The organization shall coordinate its procurement process(es) with its contractors, in order to identify the hazards and to assess and control the OH&S risks arising from contractors' activities and operations that impact the organization; ensure that the requirements of the OH&S management system are met by contractors; ensure that contractors' workers are aware of the OH&S policy.",
    keywords: ["contratistas", "contractors", "coordinación", "coordination", "peligros contratistas", "contractor hazards", "política SST contratistas", "contractor policy awareness"],
    evidenceTypes: ["contractor management procedure", "contractor induction records", "contractor safety plan", "contractor evaluation"],
  },
  {
    id: "8.1.4.3",
    clause: "Outsourcing",
    section: "8. Operation",
    type: "SHALL",
    requirement: "The organization shall ensure that outsourced functions and processes are controlled. The organization shall ensure that its outsourcing arrangements are consistent with legal requirements and other requirements and with achieving the intended outcomes of the OH&S management system.",
    keywords: ["tercerización", "outsourcing", "externalización", "funciones externalizadas", "outsourced functions", "requisitos legales", "legal requirements"],
    evidenceTypes: ["outsourcing procedure", "outsourcing agreements", "outsourced process controls"],
  },
  {
    id: "8.2",
    clause: "Emergency preparedness and response",
    section: "8. Operation",
    type: "SHALL",
    requirement: "The organization shall establish, implement and maintain process(es) needed to prepare for and respond to potential emergency situations, including establishing a planned response to emergency situations, including the provision of first aid; providing training for the planned response; periodically testing and exercising the planned response capability; evaluating performance and, as necessary, revising the planned response; communicating and providing relevant information to all workers on their duties and responsibilities; communicating relevant information to contractors, visitors, emergency response services, government authorities, and, as appropriate, the local community; taking into account the needs and capabilities of all relevant interested parties and ensuring their involvement, as appropriate, in the development of the planned response.",
    keywords: ["preparación para emergencias", "emergency preparedness", "respuesta a emergencias", "emergency response", "plan de emergencias", "emergency plan", "simulacros", "drills", "primeros auxilios", "first aid", "brigada de emergencias", "emergency brigade", "evacuación", "evacuation"],
    evidenceTypes: ["emergency response plan", "drill records", "first aid training records", "emergency contact list", "evacuation plan"],
  },

  // ── CLAUSE 9: PERFORMANCE EVALUATION ─────────────────────────────────────

  {
    id: "9.1.1",
    clause: "Monitoring, measurement, analysis and performance evaluation — General",
    section: "9. Performance Evaluation",
    type: "SHALL",
    requirement: "The organization shall establish, implement and maintain process(es) for monitoring, measurement, analysis and performance evaluation. The organization shall determine what needs to be monitored and measured, including the extent to which legal requirements and other requirements are fulfilled; its activities and operations related to identified hazards, risks and opportunities; progress towards achieving the organization's OH&S objectives; effectiveness of operational and other controls.",
    keywords: ["seguimiento", "monitoring", "medición", "measurement", "análisis", "analysis", "evaluación del desempeño", "performance evaluation", "indicadores", "indicators", "KPIs", "métricas", "metrics"],
    evidenceTypes: ["monitoring plan", "measurement records", "KPI reports", "performance dashboards"],
  },
  {
    id: "9.1.2",
    clause: "Evaluation of compliance",
    section: "9. Performance Evaluation",
    type: "SHALL",
    requirement: "The organization shall establish, implement and maintain process(es) to evaluate compliance with legal requirements and other requirements. The organization shall determine the frequency and method(s) for the evaluation of compliance; evaluate compliance and take action if needed; maintain knowledge and understanding of its compliance status with legal requirements and other requirements; retain documented information as evidence of the compliance evaluation result(s).",
    keywords: ["evaluación de cumplimiento", "compliance evaluation", "cumplimiento legal", "legal compliance", "requisitos legales", "legal requirements", "estado de cumplimiento", "compliance status", "frecuencia de evaluación", "evaluation frequency"],
    evidenceTypes: ["compliance evaluation records", "legal compliance matrix", "compliance audit reports", "compliance calendar"],
  },
  {
    id: "9.2",
    clause: "Internal audit",
    section: "9. Performance Evaluation",
    type: "SHALL",
    requirement: "The organization shall conduct internal audits at planned intervals to provide information on whether the OH&S management system conforms to the organization's own requirements for its OH&S management system; the requirements of this document; is effectively implemented and maintained.",
    keywords: ["auditoría interna", "internal audit", "programa de auditoría", "audit program", "auditores", "auditors", "hallazgos", "findings", "no conformidades", "nonconformities", "plan de auditoría", "audit plan"],
    evidenceTypes: ["internal audit program", "audit plan", "audit reports", "audit findings", "auditor competence records"],
  },
  {
    id: "9.2.1",
    clause: "Internal audit — General",
    section: "9. Performance Evaluation",
    type: "SHALL",
    requirement: "The organization shall conduct internal audits at planned intervals to provide information on whether the OH&S management system conforms to requirements and is effectively implemented and maintained.",
    keywords: ["auditoría interna", "internal audit", "intervalos planificados", "planned intervals", "conformidad", "conformity"],
    evidenceTypes: ["audit schedule", "audit reports"],
  },
  {
    id: "9.2.2",
    clause: "Internal audit programme",
    section: "9. Performance Evaluation",
    type: "SHALL",
    requirement: "The organization shall establish, implement and maintain an audit programme(s) including the frequency, methods, responsibilities, planning requirements and reporting, which shall take into consideration the importance of the processes concerned, the results of previous audits and the results of the evaluation of compliance.",
    keywords: ["programa de auditoría", "audit programme", "frecuencia", "frequency", "métodos", "methods", "responsabilidades", "responsibilities", "resultados previos", "previous results"],
    evidenceTypes: ["audit programme document", "audit schedule", "audit methodology"],
  },
  {
    id: "9.3",
    clause: "Management review",
    section: "9. Performance Evaluation",
    type: "SHALL",
    requirement: "Top management shall review the organization's OH&S management system, at planned intervals, to ensure its continuing suitability, adequacy and effectiveness. The management review shall include consideration of: the status of actions from previous management reviews; changes in external and internal issues that are relevant to the OH&S management system; the extent to which the OH&S policy and OH&S objectives have been achieved; information on the OH&S performance, including trends in incidents, nonconformities, corrective actions, monitoring and measurement results, results of evaluation of compliance with legal requirements and other requirements, audit results; adequacy of resources; relevant communication(s) from interested parties; opportunities for continual improvement.",
    keywords: ["revisión por la dirección", "management review", "alta dirección", "top management", "adecuación", "suitability", "eficacia", "effectiveness", "tendencias", "trends", "incidentes", "incidents", "no conformidades", "nonconformities"],
    evidenceTypes: ["management review minutes", "management review agenda", "management review outputs", "action items"],
  },

  // ── CLAUSE 10: IMPROVEMENT ────────────────────────────────────────────────

  {
    id: "10.1",
    clause: "General improvement",
    section: "10. Improvement",
    type: "SHALL",
    requirement: "The organization shall determine opportunities for improvement and implement necessary actions to achieve the intended outcomes of its OH&S management system.",
    keywords: ["mejora", "improvement", "oportunidades de mejora", "improvement opportunities", "acciones", "actions", "resultados previstos", "intended outcomes"],
    evidenceTypes: ["improvement register", "action plans", "improvement records"],
  },
  {
    id: "10.2",
    clause: "Incident, nonconformity and corrective action",
    section: "10. Improvement",
    type: "SHALL",
    requirement: "The organization shall establish, implement and maintain process(es) including reporting, investigating and taking action to determine and manage incidents and nonconformities. When an incident or nonconformity occurs, the organization shall react in a timely manner; take action to control and correct it; deal with the consequences; evaluate, with the participation of workers and the involvement of other relevant interested parties, the need for corrective action to eliminate the root cause(s) of the incident or nonconformity; implement any action needed; review the effectiveness of any corrective action taken; make changes to the OH&S management system, if necessary.",
    keywords: ["incidentes", "incidents", "accidentes", "accidents", "no conformidades", "nonconformities", "acciones correctivas", "corrective actions", "causa raíz", "root cause", "investigación de incidentes", "incident investigation", "análisis de causa raíz", "root cause analysis", "5 porqués", "5 whys", "árbol de causas", "fault tree"],
    evidenceTypes: ["incident report", "incident investigation records", "corrective action register", "root cause analysis", "nonconformity register"],
  },
  {
    id: "10.3",
    clause: "Continual improvement",
    section: "10. Improvement",
    type: "SHALL",
    requirement: "The organization shall continually improve the suitability, adequacy and effectiveness of the OH&S management system to enhance OH&S performance, by promoting a culture that supports the OH&S management system; promoting the participation of workers in implementing actions for continual improvement of the OH&S management system; communicating the relevant results of continual improvement to its workers, and, where they exist, workers' representatives; maintaining and retaining documented information as evidence of continual improvement.",
    keywords: ["mejora continua", "continual improvement", "cultura SST", "OH&S culture", "participación de trabajadores", "worker participation", "desempeño SST", "OH&S performance"],
    evidenceTypes: ["improvement records", "culture survey results", "improvement communication records"],
  },

  // ── AMENDMENT 1:2024 — CLIMATE CHANGE ────────────────────────────────────

  {
    id: "4.1-AMD1",
    clause: "Climate change considerations in context (Amendment 1:2024)",
    section: "4. Context of the Organization",
    type: "SHALL",
    requirement: "The organization shall determine whether climate change is a relevant external issue. NOTE: Climate change may affect the organization's OH&S risks (e.g. extreme heat, flooding, wildfires affecting workers).",
    keywords: ["cambio climático", "climate change", "calor extremo", "extreme heat", "inundaciones", "flooding", "riesgos climáticos", "climate risks", "enmienda", "amendment"],
    evidenceTypes: ["climate risk assessment", "context analysis update", "climate change procedure"],
    amendedBy: "ISO 45001:2018/Amd 1:2024",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// LEGAL MATRIX TEMPLATE — Standard columns for ISO 45001 compliance
// ─────────────────────────────────────────────────────────────────────────────

export interface LegalMatrixEntry {
  id: string;
  norm: string;           // e.g. "Decreto 1072 de 2015"
  type: string;           // Ley / Decreto / Resolución / NTC / NTP / Circular
  country: string;        // Country of origin
  issuedBy: string;       // Issuing authority
  issueDate: string;      // ISO date
  lastUpdated: string;    // ISO date
  topic: string;          // Main topic
  iso45001Clause: string; // Mapped ISO 45001 clause(s)
  requirement: string;    // Specific requirement
  complianceStatus: "COMPLIANT" | "PARTIAL" | "NON_COMPLIANT" | "NOT_APPLICABLE" | "PENDING_REVIEW";
  evidence: string;       // Evidence of compliance
  responsiblePerson: string;
  reviewDate: string;     // Next review date
  notes: string;
}

export const LEGAL_MATRIX_COLUMNS: (keyof LegalMatrixEntry)[] = [
  "id", "norm", "type", "country", "issuedBy", "issueDate", "lastUpdated",
  "topic", "iso45001Clause", "requirement", "complianceStatus", "evidence",
  "responsiblePerson", "reviewDate", "notes"
];

// ─────────────────────────────────────────────────────────────────────────────
// GAP ANALYSIS RESULT TYPES
// ─────────────────────────────────────────────────────────────────────────────

export type GapSeverity = "CRITICAL" | "MAJOR" | "MINOR" | "OBSERVATION";
export type ComplianceLevel = "FULL" | "PARTIAL" | "NONE";

export interface GapFinding {
  clauseId: string;
  clauseTitle: string;
  section: string;
  complianceLevel: ComplianceLevel;
  severity: GapSeverity;
  finding: string;
  missingElements: string[];
  existingEvidence: string[];
  recommendedActions: string[];
  priority: number; // 1 = highest
  estimatedEffort: "LOW" | "MEDIUM" | "HIGH";
  deadline?: string;
}

export interface GapAnalysisReport {
  organizationName: string;
  analysisDate: string;
  analyzerVersion: string;
  documentsAnalyzed: string[];
  overallComplianceScore: number; // 0-100
  totalClauses: number;
  fullCompliance: number;
  partialCompliance: number;
  noCompliance: number;
  criticalGaps: GapFinding[];
  majorGaps: GapFinding[];
  minorGaps: GapFinding[];
  observations: GapFinding[];
  prioritizedActionPlan: GapFinding[];
  summary: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// DOCUMENT ANALYSIS TYPES
// ─────────────────────────────────────────────────────────────────────────────

export type DocumentType =
  | "LEGAL_MATRIX"
  | "RISK_ASSESSMENT"
  | "OH&S_POLICY"
  | "PROCEDURE"
  | "WORK_INSTRUCTION"
  | "EMERGENCY_PLAN"
  | "TRAINING_RECORD"
  | "AUDIT_REPORT"
  | "INCIDENT_REPORT"
  | "MANAGEMENT_REVIEW"
  | "OBJECTIVES_PLAN"
  | "COMPETENCE_MATRIX"
  | "COMMUNICATION_PLAN"
  | "CONTRACTOR_PROCEDURE"
  | "UNKNOWN";

export interface DocumentAnalysisResult {
  fileName: string;
  documentType: DocumentType;
  detectedLanguage: string;
  clausesCovered: string[];
  clausesMissing: string[];
  keywordsFound: Record<string, string[]>;
  complianceScore: number;
  gaps: GapFinding[];
  suggestedUpdates: SuggestedUpdate[];
  rawText?: string;
}

export interface SuggestedUpdate {
  clauseId: string;
  section: string;
  currentText?: string;
  suggestedAddition: string;
  rationale: string;
  urgency: "IMMEDIATE" | "SHORT_TERM" | "MEDIUM_TERM";
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Get requirements by clause ID
// ─────────────────────────────────────────────────────────────────────────────

export function getRequirementById(id: string): ISO45001Requirement | undefined {
  return ISO45001_REQUIREMENTS.find(r => r.id === id);
}

export function getRequirementsBySection(section: string): ISO45001Requirement[] {
  return ISO45001_REQUIREMENTS.filter(r => r.section.startsWith(section));
}

export function getAllKeywords(): string[] {
  const kw = new Set<string>();
  ISO45001_REQUIREMENTS.forEach(r => r.keywords.forEach(k => kw.add(k.toLowerCase())));
  return Array.from(kw);
}

export function getClauseIds(): string[] {
  return ISO45001_REQUIREMENTS.map(r => r.id);
}

export const TOTAL_CLAUSES = ISO45001_REQUIREMENTS.length;
export const STANDARD_VERSION = "ISO 45001:2018 + Amd 1:2024";
export const ANALYSIS_DATE = "2026-05-08";
