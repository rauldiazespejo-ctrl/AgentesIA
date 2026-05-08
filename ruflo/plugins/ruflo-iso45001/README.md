# ruflo-iso45001

> ISO 45001:2018 Occupational Health & Safety compliance analyzer for Ruflo

[![Ruflo Plugin](https://img.shields.io/badge/Ruflo-Plugin-6366f1?style=for-the-badge)](https://github.com/ruvnet/ruflo)
[![ISO 45001:2018](https://img.shields.io/badge/ISO_45001-2018+Amd1:2024-green?style=for-the-badge)](https://www.iso.org/standard/63787.html)

---

## ¿Qué hace este plugin?

**ruflo-iso45001** es un plugin de Ruflo que permite:

1. **📄 Cargar documentos** (matrices legales, matrices de riesgos, políticas SST, procedimientos, planes de emergencia, etc.)
2. **🔍 Analizarlos** contra los requisitos completos de ISO 45001:2018 + Enmienda 1:2024
3. **📊 Identificar brechas** (gaps) con severidad: Crítica, Mayor, Menor, Observación
4. **✏️ Actualizar automáticamente** la matriz legal y otros documentos para incorporar requisitos faltantes
5. **📋 Generar informes** de auditoría completos en markdown

---

## Instalación

```bash
# Via Claude Code plugin marketplace
/plugin install ruflo-iso45001@ruflo

# Via CLI
npx ruflo@latest plugins install ruflo-iso45001
```

---

## Comandos Disponibles

### `/iso45001-analyze` — Analizar un documento
```bash
/iso45001-analyze ./matriz-legal.txt --org "Empresa ABC"
/iso45001-analyze ./politica-sst.pdf --format markdown
```
Analiza un documento y retorna:
- Tipo de documento detectado
- Puntuación de cumplimiento (0-100%)
- Cláusulas cubiertas vs. faltantes
- Brechas identificadas con severidad
- Actualizaciones sugeridas

### `/iso45001-gap` — Análisis de brechas completo
```bash
/iso45001-gap ./docs/*.txt --org "Empresa ABC"
/iso45001-gap ./politica.txt ./matriz-riesgos.txt ./plan-emergencias.txt
```
Analiza múltiples documentos y produce:
- Informe consolidado de cumplimiento
- Brechas críticas y mayores
- Plan de acción priorizado

### `/iso45001-update` — Actualizar matriz legal
```bash
/iso45001-update ./matriz-legal.json
/iso45001-update ./matriz-legal.csv --gap-report ./gap-report.json
```
Actualiza automáticamente la matriz legal:
- Agrega filas para cláusulas ISO 45001 no cubiertas
- Actualiza estado de cumplimiento
- Genera matriz actualizada en JSON o CSV

### `/iso45001-report` — Generar informe de auditoría
```bash
/iso45001-report --org "Empresa ABC S.A.S."
/iso45001-report --gap-report ./gap-report.json --output ./auditoria-mayo-2026.md
```
Genera un informe completo con:
- Resumen ejecutivo
- Resultados por cláusula
- Plan de acción priorizado
- Estado de la matriz legal

### `/iso45001-requirements` — Consultar requisitos
```bash
/iso45001-requirements 6.1.3    # Requisitos de la Matriz Legal
/iso45001-requirements 8.2      # Preparación para emergencias
/iso45001-requirements all      # Todas las cláusulas
/iso45001-requirements 6        # Toda la sección 6
```

---

## MCP Tools (para uso programático)

| Tool | Descripción |
|------|-------------|
| `iso45001_analyze_document` | Analizar un documento |
| `iso45001_gap_analysis` | Análisis de brechas multi-documento |
| `iso45001_update_legal_matrix` | Actualizar matriz legal |
| `iso45001_get_requirements` | Obtener requisitos de una cláusula |
| `iso45001_generate_report` | Generar informe en markdown |
| `iso45001_list_clauses` | Listar todas las cláusulas |
| `iso45001_check_compliance` | Verificar cumplimiento de una cláusula |

---

## Agentes Especializados

| Agente | Función |
|--------|---------|
| `iso45001-document-analyzer` | Análisis profundo de documentos |
| `iso45001-gap-detector` | Detección de brechas sistémicas |
| `iso45001-compliance-updater` | Generación de actualizaciones |
| `iso45001-legal-matrix-agent` | Gestión especializada de matrices legales |

---

## Cobertura de la Norma

El plugin cubre **todos los requisitos** de ISO 45001:2018:

| Sección | Cláusulas | Descripción |
|---------|-----------|-------------|
| 4 | 4.1 – 4.4 | Contexto de la organización |
| 5 | 5.1 – 5.4 | Liderazgo y participación |
| 6 | 6.1.1 – 6.2.2 | Planificación |
| 7 | 7.1 – 7.5 | Apoyo |
| 8 | 8.1.1 – 8.2 | Operación |
| 9 | 9.1.1 – 9.3 | Evaluación del desempeño |
| 10 | 10.1 – 10.3 | Mejora |
| Amd 1 | 4.1-AMD1 | Cambio climático (2024) |

**Total: 35+ requisitos auditables**

---

## Formatos de Documento Soportados

| Formato | Descripción |
|---------|-------------|
| `.txt` | Texto plano |
| `.md` | Markdown |
| `.csv` | Matrices en CSV (legal, riesgos) |
| `.json` | Datos estructurados |
| `.pdf` | PDF con texto extraído |

---

## Ejemplo de Flujo de Trabajo

```bash
# 1. Analizar la matriz legal existente
/iso45001-analyze ./matriz-legal.csv --org "Mi Empresa"

# 2. Ejecutar análisis de brechas completo con todos los documentos
/iso45001-gap ./docs/politica-sst.txt ./docs/matriz-legal.csv \
  ./docs/matriz-riesgos.txt ./docs/plan-emergencias.txt \
  --org "Mi Empresa"

# 3. Actualizar la matriz legal con requisitos faltantes
/iso45001-update ./docs/matriz-legal.csv \
  --gap-report ./iso45001-gap-report-2026-05-08.json

# 4. Generar informe de auditoría completo
/iso45001-report --org "Mi Empresa S.A.S." \
  --output ./informes/auditoria-iso45001-mayo-2026.md
```

---

## Estructura del Plugin

```
ruflo-iso45001/
├── .claude-plugin/
│   └── plugin.json              # Manifiesto del plugin
├── commands/
│   ├── analyze.md               # /iso45001-analyze
│   ├── gap-analysis.md          # /iso45001-gap
│   ├── update-matrix.md         # /iso45001-update
│   ├── report.md                # /iso45001-report
│   └── requirements.md          # /iso45001-requirements
├── agents/
│   ├── document-analyzer.md     # Agente analizador de documentos
│   ├── gap-detector.md          # Agente detector de brechas
│   ├── compliance-updater.md    # Agente actualizador de cumplimiento
│   └── legal-matrix-agent.md   # Agente especialista en matrices legales
├── skills/
│   ├── parse-document.md        # Skill: parsear documentos
│   ├── check-clause.md          # Skill: verificar cláusula
│   └── update-requirement.md   # Skill: generar actualizaciones
├── scripts/
│   ├── iso45001-requirements.ts # Base de datos de requisitos ISO 45001
│   ├── iso45001-analyzer.ts     # Motor de análisis
│   └── iso45001-mcp-tools.ts   # Herramientas MCP
├── docs/
│   └── ISO45001-OVERVIEW.md    # Guía de la norma
├── templates/
│   ├── legal-matrix-template.json  # Plantilla de matriz legal
│   └── sample-document-for-testing.txt
└── README.md
```

---

## Referencias Normativas

- **ISO 45001:2018** — Sistemas de gestión de la seguridad y salud en el trabajo
- **ISO 45001:2018/Amd 1:2024** — Enmienda sobre cambio climático
- **ILO-OSH 2001** — Directrices sobre sistemas de gestión de la SST
- **ILO Convention 155** — Convenio sobre seguridad y salud de los trabajadores
- **ILO Convention 187** — Convenio sobre el marco promocional para la SST

---

## Licencia

MIT — [RuvNet](https://github.com/ruvnet)
