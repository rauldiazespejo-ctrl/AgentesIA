import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Storage for uploaded reference documents
const upload = multer({ dest: path.join(__dirname, 'uploads/') });

// In-memory store (replace with DB in production)
let documents = {};
let signatures = {};
let referenceFiles = {};

// ─── ISO 45001 Audit Requirements for Chile ───────────────────────────────────
const ISO45001_REQUIREMENTS = [
  {
    id: 'req-4.1',
    clause: '4.1',
    title: 'Contexto de la Organización',
    description: 'Comprensión de la organización y su contexto. Factores internos y externos que afectan el SST.',
    requiredBackups: [
      'Análisis FODA/PESTEL del contexto organizacional',
      'Registro de partes interesadas y sus necesidades',
      'Alcance del Sistema de Gestión SST',
    ],
    template: `ANÁLISIS DE CONTEXTO ORGANIZACIONAL
Organización: [NOMBRE_EMPRESA]
Período: [AÑO]
Responsable: [NOMBRE_RESPONSABLE]

1. CONTEXTO EXTERNO
   - Factores legales y regulatorios (Ley 16.744, DS 40, DS 594, etc.)
   - Factores económicos del sector
   - Factores sociales y culturales
   - Factores tecnológicos

2. CONTEXTO INTERNO
   - Estructura organizacional
   - Roles y responsabilidades SST
   - Recursos disponibles
   - Cultura organizacional

3. PARTES INTERESADAS
   - Trabajadores y sus representantes
   - Clientes y contratistas
   - Organismos reguladores (SUSESO, Inspección del Trabajo, SEREMI Salud)
   - Mutualidades (ACHS, IST, Mutual de Seguridad)

4. ALCANCE DEL SISTEMA SST
   [Descripción del alcance]

Firma Responsable: ___________________
Fecha: ___________________`,
  },
  {
    id: 'req-4.2',
    clause: '4.2',
    title: 'Necesidades y Expectativas de Trabajadores y Partes Interesadas',
    description: 'Identificación de partes interesadas relevantes y sus requisitos.',
    requiredBackups: [
      'Registro de partes interesadas',
      'Matriz de necesidades y expectativas',
      'Actas de consulta con trabajadores',
    ],
    template: `REGISTRO DE PARTES INTERESADAS - ISO 45001
Organización: [NOMBRE_EMPRESA]
Período: [AÑO]

PARTE INTERESADA | NECESIDADES | EXPECTATIVAS | REQUISITOS LEGALES | FRECUENCIA COMUNICACIÓN
Trabajadores | Ambiente seguro | Capacitación | Ley 16.744 | Mensual
Contratistas | Procedimientos claros | Inducción | DS 76 | Por contrato
SUSESO | Cumplimiento normativo | Reportes | Ley 16.744 | Anual
Inspección del Trabajo | Registros actualizados | Acceso a documentos | Código del Trabajo | Según fiscalización
SEREMI de Salud | Control de riesgos higiénicos | Mediciones | DS 594 | Según programa
Mutualidad | Prevención de accidentes | Estadísticas | Ley 16.744 | Mensual

ACTA DE CONSULTA CON TRABAJADORES
Fecha: ___________________
Participantes: ___________________
Temas tratados: ___________________
Acuerdos: ___________________

Firma Representante Trabajadores: ___________________
Firma Empleador: ___________________`,
  },
  {
    id: 'req-5.1',
    clause: '5.1',
    title: 'Liderazgo y Compromiso',
    description: 'Demostración de liderazgo y compromiso de la alta dirección con el SST.',
    requiredBackups: [
      'Política de SST firmada por la alta dirección',
      'Actas de revisión por la dirección',
      'Evidencia de participación de la dirección en actividades SST',
    ],
    template: `POLÍTICA DE SEGURIDAD Y SALUD EN EL TRABAJO
Organización: [NOMBRE_EMPRESA]
RUT: [RUT_EMPRESA]
Fecha de emisión: [FECHA]
Versión: [VERSION]

La alta dirección de [NOMBRE_EMPRESA] se compromete a:

1. Proporcionar condiciones de trabajo seguras y saludables para la prevención de lesiones y deterioro de la salud.
2. Cumplir con los requisitos legales aplicables en materia de SST (Ley 16.744, DS 40, DS 594, DS 76 y demás normativa vigente en Chile).
3. Eliminar los peligros y reducir los riesgos para la SST.
4. Consultar y participar a los trabajadores y sus representantes.
5. Mejorar continuamente el Sistema de Gestión de la SST.

Esta política es comunicada, entendida y aplicada dentro de la organización y está disponible para las partes interesadas.

Gerente General: ___________________
RUT: ___________________
Firma: ___________________
Fecha: ___________________`,
  },
  {
    id: 'req-5.2',
    clause: '5.2',
    title: 'Política de SST',
    description: 'Establecimiento, implementación y mantenimiento de la política de SST.',
    requiredBackups: [
      'Política SST documentada y firmada',
      'Registros de comunicación de la política',
      'Evidencia de disponibilidad para partes interesadas',
    ],
    template: `REGISTRO DE COMUNICACIÓN DE POLÍTICA SST
Organización: [NOMBRE_EMPRESA]
Período: [AÑO]

MÉTODO DE COMUNICACIÓN | FECHA | DESTINATARIOS | RESPONSABLE | EVIDENCIA
Inducción nuevos trabajadores | | Nuevos ingresos | RRHH | Lista de asistencia
Reunión de seguridad | | Todos los trabajadores | Prevencionista | Acta
Publicación en cartelera | | Todos | Prevencionista | Fotografía
Correo electrónico | | Jefaturas | Gerencia | Registro envío
Intranet/Portal | | Todos | TI | Captura pantalla

DECLARACIÓN DE DISPONIBILIDAD
La Política SST está disponible para todas las partes interesadas en:
- Carteleras de la empresa
- Portal web corporativo
- Intranet
- Solicitud directa al Departamento de Prevención

Responsable SST: ___________________
Firma: ___________________
Fecha: ___________________`,
  },
  {
    id: 'req-5.3',
    clause: '5.3',
    title: 'Roles, Responsabilidades y Autoridades',
    description: 'Asignación y comunicación de roles y responsabilidades en SST.',
    requiredBackups: [
      'Organigrama con responsabilidades SST',
      'Descripción de cargos con funciones SST',
      'Designación del responsable de SST',
    ],
    template: `MATRIZ DE ROLES Y RESPONSABILIDADES SST
Organización: [NOMBRE_EMPRESA]
Período: [AÑO]

CARGO | RESPONSABILIDADES SST | AUTORIDAD | RENDICIÓN DE CUENTAS
Gerente General | Aprobar política y recursos SST | Alta | Directorio
Gerente de Operaciones | Implementar SST en operaciones | Media-Alta | Gerente General
Prevencionista de Riesgos | Gestionar sistema SST | Media | Gerente RRHH
Jefes de Área | Supervisar SST en su área | Media | Gerente Operaciones
Trabajadores | Cumplir procedimientos SST | Baja | Jefe de Área
Comité Paritario | Participar en gestión SST | Consultiva | Trabajadores/Empleador

DESIGNACIÓN FORMAL DEL RESPONSABLE SST
Por medio del presente documento, se designa a:
Nombre: ___________________
Cargo: ___________________
RUT: ___________________
Como responsable del Sistema de Gestión SST de la organización.

Gerente General: ___________________
Firma: ___________________
Fecha: ___________________`,
  },
  {
    id: 'req-5.4',
    clause: '5.4',
    title: 'Consulta y Participación de los Trabajadores',
    description: 'Procesos para consulta y participación de trabajadores en el SST.',
    requiredBackups: [
      'Actas del Comité Paritario de Higiene y Seguridad (CPHS)',
      'Registros de consultas a trabajadores',
      'Evidencia de participación en identificación de peligros',
    ],
    template: `ACTA DE REUNIÓN COMITÉ PARITARIO DE HIGIENE Y SEGURIDAD
Organización: [NOMBRE_EMPRESA]
N° Acta: [NUMERO]
Fecha: [FECHA]
Lugar: [LUGAR]

ASISTENTES:
Representantes del Empleador:
1. ___________________
2. ___________________
3. ___________________

Representantes de los Trabajadores:
1. ___________________
2. ___________________
3. ___________________

TABLA:
1. Revisión acta anterior
2. Estadísticas de accidentabilidad del período
3. Investigación de accidentes/incidentes
4. Revisión de medidas correctivas
5. Capacitaciones realizadas
6. Otros

ACUERDOS Y COMPROMISOS:
N° | Acuerdo | Responsable | Plazo | Estado

PRÓXIMA REUNIÓN: ___________________

Presidente CPHS: ___________________
Secretario CPHS: ___________________
Firma: ___________________`,
  },
  {
    id: 'req-6.1',
    clause: '6.1',
    title: 'Identificación de Peligros y Evaluación de Riesgos',
    description: 'Proceso sistemático para identificar peligros y evaluar riesgos SST.',
    requiredBackups: [
      'Matriz de Identificación de Peligros y Evaluación de Riesgos (IPER)',
      'Procedimiento de identificación de peligros',
      'Registro de peligros identificados por área/proceso',
    ],
    template: `MATRIZ IPER - IDENTIFICACIÓN DE PELIGROS Y EVALUACIÓN DE RIESGOS
Organización: [NOMBRE_EMPRESA]
Área/Proceso: [AREA]
Período: [AÑO]
Metodología: GTC 45 / RM 260-2021 MINSAL

PROCESO | ACTIVIDAD | PELIGRO | RIESGO | CONSECUENCIA | PROBABILIDAD | SEVERIDAD | NIVEL RIESGO | MEDIDAS DE CONTROL | RESPONSABLE | PLAZO

CRITERIOS DE EVALUACIÓN:
Probabilidad: 1-Baja, 2-Media, 3-Alta
Severidad: 1-Leve, 2-Moderada, 3-Grave, 4-Muy Grave
Nivel de Riesgo = Probabilidad × Severidad
1-3: Bajo (Verde) | 4-6: Medio (Amarillo) | 8-12: Alto (Naranja) | 12+: Crítico (Rojo)

JERARQUÍA DE CONTROLES (ISO 45001):
1. Eliminación
2. Sustitución
3. Controles de ingeniería
4. Controles administrativos
5. EPP

Elaborado por: ___________________
Revisado por: ___________________
Aprobado por: ___________________
Fecha: ___________________`,
  },
  {
    id: 'req-6.1.3',
    clause: '6.1.3',
    title: 'Determinación de Requisitos Legales',
    description: 'Identificación y acceso a requisitos legales y otros requisitos aplicables.',
    requiredBackups: [
      'Matriz de requisitos legales SST aplicables en Chile',
      'Procedimiento de actualización legal',
      'Registro de evaluación de cumplimiento legal',
    ],
    template: `MATRIZ DE REQUISITOS LEGALES SST - CHILE
Organización: [NOMBRE_EMPRESA]
Período: [AÑO]
Responsable de actualización: ___________________

NORMATIVA APLICABLE:
N° | NORMA | DESCRIPCIÓN | ARTÍCULOS APLICABLES | REQUISITO | CUMPLIMIENTO | EVIDENCIA | RESPONSABLE

NORMATIVA BASE CHILE:
1 | Ley 16.744 | Accidentes del Trabajo y Enfermedades Profesionales | Todos | Afiliación mutualidad, reportes | Sí/No | | RRHH
2 | DS 40 | Reglamento sobre Prevención de Riesgos | Todos | Reglamento Interno, CPHS | Sí/No | | Prevencionista
3 | DS 594 | Condiciones Sanitarias en Lugares de Trabajo | Todos | Mediciones higiene | Sí/No | | Prevencionista
4 | DS 76 | Empresas Contratistas y Subcontratistas | Todos | Coordinación SST | Sí/No | | Prevencionista
5 | DS 132 | Reglamento Minería (si aplica) | Aplicables | | Sí/No | | 
6 | Ley 21.643 | Ley Karin - Acoso Laboral | Todos | Protocolo acoso | Sí/No | | RRHH
7 | DS 44 | Protocolo TMERT | Aplicables | Evaluación ergonómica | Sí/No | | Prevencionista
8 | Circular 3767 SUSESO | Protocolo SGSST | Todos | Sistema gestión | Sí/No | | Prevencionista

FRECUENCIA DE ACTUALIZACIÓN: Semestral o ante cambios normativos

Responsable Legal: ___________________
Firma: ___________________
Fecha última actualización: ___________________`,
  },
  {
    id: 'req-6.2',
    clause: '6.2',
    title: 'Objetivos de SST y Planificación',
    description: 'Establecimiento de objetivos SST medibles y planes para alcanzarlos.',
    requiredBackups: [
      'Objetivos SST documentados y medibles',
      'Plan anual de SST',
      'Indicadores de desempeño SST',
    ],
    template: `PLAN ANUAL DE SEGURIDAD Y SALUD EN EL TRABAJO
Organización: [NOMBRE_EMPRESA]
Período: [AÑO]
Aprobado por: ___________________

OBJETIVOS SST:
N° | OBJETIVO | META | INDICADOR | LÍNEA BASE | RESPONSABLE | PLAZO | RECURSOS | ESTADO

OBJETIVOS SUGERIDOS:
1 | Reducir tasa de accidentabilidad | <[X]% | N° accidentes/trabajadores×200.000 | [VALOR_AÑO_ANTERIOR] | Prevencionista | Dic | $[MONTO] | 
2 | Reducir días perdidos | <[X] días | Días perdidos/período | [VALOR_AÑO_ANTERIOR] | Prevencionista | Dic | $[MONTO] | 
3 | Cumplir programa capacitación | 100% | Horas capacitación ejecutadas/planificadas | [VALOR_AÑO_ANTERIOR] | RRHH | Dic | $[MONTO] | 
4 | Actualizar IPER | 100% áreas | N° áreas actualizadas/total | [VALOR_AÑO_ANTERIOR] | Prevencionista | Jun | $[MONTO] | 
5 | Inspecciones planificadas | 100% | N° inspecciones realizadas/planificadas | [VALOR_AÑO_ANTERIOR] | Jefaturas | Mensual | $[MONTO] | 

ESTADÍSTICAS AÑO ANTERIOR:
- Tasa de accidentabilidad: ___________________
- Tasa de siniestralidad: ___________________
- Días perdidos: ___________________
- N° accidentes: ___________________

Gerente General: ___________________
Firma: ___________________
Fecha: ___________________`,
  },
  {
    id: 'req-7.2',
    clause: '7.2',
    title: 'Competencia y Capacitación',
    description: 'Determinación y mantenimiento de competencias necesarias para SST.',
    requiredBackups: [
      'Programa anual de capacitación SST',
      'Registros de capacitaciones realizadas (listas de asistencia)',
      'Evaluaciones de efectividad de capacitaciones',
    ],
    template: `PROGRAMA ANUAL DE CAPACITACIÓN SST
Organización: [NOMBRE_EMPRESA]
Período: [AÑO]

N° | ACTIVIDAD | OBJETIVO | DIRIGIDO A | DURACIÓN | MES | RELATOR | COSTO | ESTADO

CAPACITACIONES OBLIGATORIAS CHILE:
1 | Inducción SST nuevos trabajadores | Conocer riesgos y medidas | Nuevos ingresos | 8 hrs | Según ingreso | Prevencionista | | 
2 | Uso correcto de EPP | Uso adecuado de equipos | Todos | 2 hrs | Marzo | Prevencionista | | 
3 | Primeros auxilios | Respuesta emergencias | Brigadistas | 16 hrs | Abril | ACHS/IST | | 
4 | Prevención de incendios | Uso extintores, evacuación | Todos | 4 hrs | Mayo | Bomberos/Mutualidad | | 
5 | Manejo manual de cargas | Prevención TMERT | Operarios | 4 hrs | Junio | Prevencionista | | 
6 | Riesgos psicosociales | Ley Karin, acoso laboral | Todos | 4 hrs | Agosto | RRHH | | 
7 | Actualización IPER | Identificación peligros | Jefaturas | 4 hrs | Septiembre | Prevencionista | | 
8 | Simulacro evacuación | Respuesta emergencias | Todos | 2 hrs | Octubre | Prevencionista | | 

REGISTRO DE CAPACITACIÓN REALIZADA:
Actividad: ___________________
Fecha: ___________________
Relator: ___________________
N° participantes: ___________________
Evaluación promedio: ___________________

Responsable Capacitación: ___________________
Firma: ___________________`,
  },
  {
    id: 'req-7.4',
    clause: '7.4',
    title: 'Comunicación',
    description: 'Procesos de comunicación interna y externa sobre SST.',
    requiredBackups: [
      'Plan de comunicación SST',
      'Registros de comunicaciones internas (charlas, reuniones)',
      'Registros de comunicaciones externas con organismos reguladores',
    ],
    template: `PLAN DE COMUNICACIÓN SST
Organización: [NOMBRE_EMPRESA]
Período: [AÑO]

COMUNICACIONES INTERNAS:
TIPO | QUÉ | CUÁNDO | CÓMO | A QUIÉN | RESPONSABLE
Charla diaria 5 min | Riesgos del día | Diario | Verbal | Trabajadores turno | Supervisor
Reunión CPHS | Estadísticas, acuerdos | Mensual | Presencial | Comité | Presidente CPHS
Boletín SST | Novedades, alertas | Mensual | Email/Cartelera | Todos | Prevencionista
Reporte accidentes | Investigación, medidas | Inmediato | Escrito | Jefaturas, CPHS | Prevencionista
Resultados objetivos | Indicadores SST | Trimestral | Reunión | Alta dirección | Prevencionista

COMUNICACIONES EXTERNAS:
TIPO | QUÉ | CUÁNDO | A QUIÉN | RESPONSABLE
Denuncia accidente | DIAT/DIEP | 24 hrs del evento | Mutualidad | RRHH
Reporte estadístico | Estadísticas accidentabilidad | Mensual | Mutualidad | Prevencionista
Respuesta fiscalización | Documentación solicitada | Según requerimiento | Inspección del Trabajo | Gerencia
Notificación enfermedades | DIEP | Según diagnóstico | SUSESO/Mutualidad | RRHH

Responsable Comunicaciones: ___________________
Firma: ___________________
Fecha: ___________________`,
  },
  {
    id: 'req-7.5',
    clause: '7.5',
    title: 'Información Documentada',
    description: 'Control de la información documentada del sistema SST.',
    requiredBackups: [
      'Listado maestro de documentos SST',
      'Procedimiento de control de documentos',
      'Registros de revisión y aprobación de documentos',
    ],
    template: `LISTADO MAESTRO DE DOCUMENTOS SST
Organización: [NOMBRE_EMPRESA]
Período: [AÑO]
Responsable: ___________________

N° | CÓDIGO | TÍTULO DEL DOCUMENTO | TIPO | VERSIÓN | FECHA EMISIÓN | FECHA REVISIÓN | RESPONSABLE | UBICACIÓN | ESTADO

DOCUMENTOS OBLIGATORIOS ISO 45001:
1 | POL-SST-001 | Política SST | Política | | | | Gerencia | Cartelera/Intranet | Vigente
2 | PRO-SST-001 | Identificación de Peligros y Evaluación de Riesgos | Procedimiento | | | | Prevencionista | Sistema documental | Vigente
3 | PRO-SST-002 | Identificación de Requisitos Legales | Procedimiento | | | | Prevencionista | Sistema documental | Vigente
4 | PRO-SST-003 | Investigación de Incidentes | Procedimiento | | | | Prevencionista | Sistema documental | Vigente
5 | PRO-SST-004 | Auditoría Interna SST | Procedimiento | | | | Prevencionista | Sistema documental | Vigente
6 | PRO-SST-005 | Acciones Correctivas | Procedimiento | | | | Prevencionista | Sistema documental | Vigente
7 | REG-SST-001 | Matriz IPER | Registro | | | | Prevencionista | Sistema documental | Vigente
8 | REG-SST-002 | Programa Capacitación | Registro | | | | RRHH | Sistema documental | Vigente
9 | REG-SST-003 | Actas CPHS | Registro | | | | CPHS | Archivo físico | Vigente
10 | REG-SST-004 | Estadísticas Accidentabilidad | Registro | | | | Prevencionista | Sistema documental | Vigente

Elaborado por: ___________________
Aprobado por: ___________________
Fecha: ___________________`,
  },
  {
    id: 'req-8.1',
    clause: '8.1',
    title: 'Planificación y Control Operacional',
    description: 'Planificación, implementación y control de procesos para cumplir requisitos SST.',
    requiredBackups: [
      'Procedimientos operativos seguros (POS)',
      'Permisos de trabajo de alto riesgo',
      'Registros de inspecciones de seguridad',
    ],
    template: `PROCEDIMIENTO OPERATIVO SEGURO (POS)
Organización: [NOMBRE_EMPRESA]
Código: POS-[NUMERO]
Proceso/Actividad: [NOMBRE_ACTIVIDAD]
Área: [AREA]
Versión: [VERSION]
Fecha: [FECHA]

1. OBJETIVO
   Establecer los pasos seguros para realizar [ACTIVIDAD] minimizando los riesgos de accidentes.

2. ALCANCE
   Aplica a todos los trabajadores que realicen [ACTIVIDAD] en [AREA].

3. RESPONSABILIDADES
   - Supervisor: Verificar cumplimiento del procedimiento
   - Trabajador: Seguir los pasos establecidos
   - Prevencionista: Actualizar y auditar el procedimiento

4. PELIGROS IDENTIFICADOS Y MEDIDAS DE CONTROL
   PELIGRO | RIESGO | MEDIDA DE CONTROL | EPP REQUERIDO

5. PASOS DEL PROCEDIMIENTO
   Paso 1: [DESCRIPCIÓN]
   Paso 2: [DESCRIPCIÓN]
   Paso 3: [DESCRIPCIÓN]

6. EPP REQUERIDO
   - [LISTA DE EPP]

7. ANTE UNA EMERGENCIA
   - Detener la actividad inmediatamente
   - Dar aviso al supervisor
   - Llamar al número de emergencias: [NÚMERO]

Elaborado por: ___________________
Revisado por: ___________________
Aprobado por: ___________________
Fecha: ___________________`,
  },
  {
    id: 'req-8.2',
    clause: '8.2',
    title: 'Gestión del Cambio',
    description: 'Control de cambios planificados y no planificados que afecten el SST.',
    requiredBackups: [
      'Procedimiento de gestión del cambio',
      'Registros de evaluación de cambios',
      'Evidencia de comunicación de cambios',
    ],
    template: `REGISTRO DE GESTIÓN DEL CAMBIO SST
Organización: [NOMBRE_EMPRESA]
N° Registro: [NUMERO]
Fecha: [FECHA]

DESCRIPCIÓN DEL CAMBIO:
Tipo de cambio: [ ] Tecnológico [ ] Organizacional [ ] Proceso [ ] Instalaciones [ ] Otro
Descripción detallada: ___________________
Área(s) afectada(s): ___________________
Fecha prevista de implementación: ___________________

EVALUACIÓN DE IMPACTO SST:
¿Genera nuevos peligros? [ ] Sí [ ] No
Si es Sí, describir: ___________________
¿Modifica riesgos existentes? [ ] Sí [ ] No
Si es Sí, describir: ___________________
¿Requiere actualización de IPER? [ ] Sí [ ] No
¿Requiere actualización de procedimientos? [ ] Sí [ ] No
¿Requiere capacitación? [ ] Sí [ ] No

MEDIDAS DE CONTROL PARA EL CAMBIO:
1. ___________________
2. ___________________
3. ___________________

APROBACIÓN:
Solicitante: ___________________
Prevencionista: ___________________
Gerencia: ___________________
Fecha aprobación: ___________________
Firma: ___________________`,
  },
  {
    id: 'req-8.6',
    clause: '8.6',
    title: 'Contratistas y Subcontratistas (DS 76)',
    description: 'Coordinación de actividades SST con contratistas según DS 76.',
    requiredBackups: [
      'Registro de empresas contratistas',
      'Actas de coordinación SST con contratistas',
      'Evaluación de desempeño SST de contratistas',
    ],
    template: `REGISTRO DE COORDINACIÓN SST - EMPRESAS CONTRATISTAS
Organización: [NOMBRE_EMPRESA] (Empresa Principal)
Período: [AÑO]
Responsable: ___________________

REGISTRO DE CONTRATISTAS:
N° | EMPRESA CONTRATISTA | RUT | ACTIVIDAD | N° TRABAJADORES | MUTUALIDAD | VIGENCIA CONTRATO | ESTADO

ACTA DE COORDINACIÓN SST (DS 76)
Fecha: ___________________
Empresa Principal: ___________________
Empresa Contratista: ___________________
Obra/Faena: ___________________

TEMAS COORDINADOS:
1. Identificación de peligros y riesgos de la obra
2. Medidas de prevención y control
3. Procedimientos de emergencia
4. Uso de EPP
5. Reporte de accidentes e incidentes
6. Acceso a instalaciones de bienestar

COMPROMISOS:
Empresa Principal: ___________________
Empresa Contratista: ___________________

Representante Empresa Principal: ___________________
Representante Empresa Contratista: ___________________
Firma: ___________________
Fecha: ___________________`,
  },
  {
    id: 'req-9.1',
    clause: '9.1',
    title: 'Seguimiento, Medición y Análisis del Desempeño',
    description: 'Evaluación del desempeño y la eficacia del sistema SST.',
    requiredBackups: [
      'Estadísticas de accidentabilidad mensuales',
      'Informes de inspecciones de seguridad',
      'Resultados de mediciones higiénicas (ruido, polvo, etc.)',
    ],
    template: `INFORME DE DESEMPEÑO SST
Organización: [NOMBRE_EMPRESA]
Período: [MES/AÑO]
Responsable: ___________________

1. ESTADÍSTICAS DE ACCIDENTABILIDAD
   N° trabajadores promedio: ___________________
   N° accidentes con tiempo perdido: ___________________
   N° accidentes sin tiempo perdido: ___________________
   N° enfermedades profesionales: ___________________
   Días perdidos: ___________________
   
   INDICADORES:
   Tasa de accidentabilidad = (N° accidentes × 200.000) / N° horas trabajadas = ___________________
   Tasa de siniestralidad = (Días perdidos × 200.000) / N° horas trabajadas = ___________________
   Índice de frecuencia = (N° accidentes × 1.000.000) / N° horas trabajadas = ___________________
   Índice de gravedad = (Días perdidos × 1.000.000) / N° horas trabajadas = ___________________

2. INSPECCIONES REALIZADAS
   N° inspecciones planificadas: ___________________
   N° inspecciones realizadas: ___________________
   N° condiciones inseguras detectadas: ___________________
   N° condiciones corregidas: ___________________

3. CAPACITACIONES
   N° capacitaciones planificadas: ___________________
   N° capacitaciones realizadas: ___________________
   N° trabajadores capacitados: ___________________

4. ESTADO DE ACCIONES CORRECTIVAS
   Abiertas: ___________________
   Cerradas en el período: ___________________
   Vencidas: ___________________

Elaborado por: ___________________
Revisado por: ___________________
Firma: ___________________
Fecha: ___________________`,
  },
  {
    id: 'req-9.2',
    clause: '9.2',
    title: 'Auditoría Interna',
    description: 'Realización de auditorías internas para evaluar el sistema SST.',
    requiredBackups: [
      'Programa anual de auditorías internas',
      'Informes de auditoría interna',
      'Registros de hallazgos y acciones correctivas',
    ],
    template: `INFORME DE AUDITORÍA INTERNA SST
Organización: [NOMBRE_EMPRESA]
N° Auditoría: [NUMERO]
Fecha: [FECHA]
Auditores: ___________________
Área(s) auditada(s): ___________________

CRITERIOS DE AUDITORÍA: ISO 45001:2018, Normativa legal chilena aplicable

ALCANCE: ___________________

HALLAZGOS:
N° | CLÁUSULA ISO 45001 | DESCRIPCIÓN DEL HALLAZGO | TIPO (NC/OM/BP) | EVIDENCIA | RESPONSABLE | PLAZO

TIPOS: NC = No Conformidad | OM = Oportunidad de Mejora | BP = Buena Práctica

RESUMEN:
No Conformidades Mayores: ___________________
No Conformidades Menores: ___________________
Oportunidades de Mejora: ___________________
Buenas Prácticas: ___________________

CONCLUSIÓN:
El sistema de gestión SST [ ] es conforme [ ] presenta oportunidades de mejora [ ] presenta no conformidades

PLAN DE ACCIÓN:
N° | HALLAZGO | ACCIÓN CORRECTIVA | RESPONSABLE | PLAZO | ESTADO

Auditor Líder: ___________________
Firma: ___________________
Fecha del informe: ___________________
Aprobado por: ___________________`,
  },
  {
    id: 'req-9.3',
    clause: '9.3',
    title: 'Revisión por la Dirección',
    description: 'Revisión periódica del sistema SST por la alta dirección.',
    requiredBackups: [
      'Actas de revisión por la dirección',
      'Informe de entradas a la revisión',
      'Registro de decisiones y acciones de la dirección',
    ],
    template: `ACTA DE REVISIÓN POR LA DIRECCIÓN - SST
Organización: [NOMBRE_EMPRESA]
Fecha: [FECHA]
Participantes: ___________________

ENTRADAS A LA REVISIÓN (ISO 45001 cl. 9.3):
1. Estado de acciones de revisiones anteriores: ___________________
2. Cambios en contexto externo e interno: ___________________
3. Cumplimiento de política y objetivos SST: ___________________
4. Desempeño SST (estadísticas, indicadores): ___________________
5. Cumplimiento de requisitos legales: ___________________
6. Resultados de auditorías: ___________________
7. Consulta y participación de trabajadores: ___________________
8. Riesgos y oportunidades: ___________________
9. Adecuación de recursos: ___________________
10. Comunicaciones con partes interesadas: ___________________

RESULTADOS DE LA REVISIÓN:
Conclusiones sobre la idoneidad, adecuación y eficacia del sistema: ___________________

DECISIONES Y ACCIONES:
N° | DECISIÓN/ACCIÓN | RESPONSABLE | PLAZO | RECURSOS ASIGNADOS

OPORTUNIDADES DE MEJORA IDENTIFICADAS:
1. ___________________
2. ___________________

NECESIDADES DE CAMBIO:
1. ___________________

Gerente General: ___________________
Firma: ___________________
Fecha: ___________________`,
  },
  {
    id: 'req-10.2',
    clause: '10.2',
    title: 'Incidentes, No Conformidades y Acciones Correctivas',
    description: 'Investigación de incidentes y gestión de no conformidades.',
    requiredBackups: [
      'Registros de investigación de accidentes/incidentes',
      'DIAT (Denuncia Individual de Accidente del Trabajo)',
      'Plan de acciones correctivas y preventivas',
    ],
    template: `INFORME DE INVESTIGACIÓN DE ACCIDENTE/INCIDENTE
Organización: [NOMBRE_EMPRESA]
N° Investigación: [NUMERO]
Fecha del evento: [FECHA]
Fecha del informe: [FECHA]

DATOS DEL TRABAJADOR AFECTADO:
Nombre: ___________________
RUT: ___________________
Cargo: ___________________
Área: ___________________
Antigüedad en la empresa: ___________________
Turno: ___________________

DESCRIPCIÓN DEL EVENTO:
Tipo: [ ] Accidente con tiempo perdido [ ] Accidente sin tiempo perdido [ ] Incidente [ ] Enfermedad profesional
Lugar exacto: ___________________
Hora: ___________________
Descripción detallada: ___________________
Lesión/daño: ___________________
Parte del cuerpo afectada: ___________________

ANÁLISIS DE CAUSAS (Método 5 Por Qué / Árbol de Causas):
Causa inmediata: ___________________
Causa básica: ___________________
Causa raíz: ___________________

TESTIGOS:
1. ___________________
2. ___________________

MEDIDAS CORRECTIVAS:
N° | MEDIDA | RESPONSABLE | PLAZO | ESTADO

DENUNCIA A MUTUALIDAD:
N° DIAT: ___________________
Fecha denuncia: ___________________
Mutualidad: ___________________

Investigado por: ___________________
Revisado por: ___________________
Aprobado por: ___________________
Firma: ___________________
Fecha: ___________________`,
  },
];

// ─── API Routes ───────────────────────────────────────────────────────────────

// Get all requirements
app.get('/api/requirements', (req, res) => {
  res.json(ISO45001_REQUIREMENTS);
});

// Get single requirement
app.get('/api/requirements/:id', (req, res) => {
  const req_item = ISO45001_REQUIREMENTS.find(r => r.id === req.params.id);
  if (!req_item) return res.status(404).json({ error: 'Requisito no encontrado' });
  res.json(req_item);
});

// Save/update a document draft
app.post('/api/documents', (req, res) => {
  const { requirementId, content, metadata } = req.body;
  const id = uuidv4();
  const doc = {
    id,
    requirementId,
    content,
    metadata: metadata || {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    signed: false,
    signatures: [],
  };
  documents[id] = doc;
  res.json(doc);
});

app.put('/api/documents/:id', (req, res) => {
  const doc = documents[req.params.id];
  if (!doc) return res.status(404).json({ error: 'Documento no encontrado' });
  const { content, metadata } = req.body;
  doc.content = content;
  doc.metadata = { ...doc.metadata, ...metadata };
  doc.updatedAt = new Date().toISOString();
  res.json(doc);
});

app.get('/api/documents', (req, res) => {
  res.json(Object.values(documents));
});

app.get('/api/documents/:id', (req, res) => {
  const doc = documents[req.params.id];
  if (!doc) return res.status(404).json({ error: 'Documento no encontrado' });
  res.json(doc);
});

// Add signature to document
app.post('/api/documents/:id/sign', (req, res) => {
  const doc = documents[req.params.id];
  if (!doc) return res.status(404).json({ error: 'Documento no encontrado' });
  const { signerName, signerRole, signerRut, signatureData } = req.body;
  const signature = {
    id: uuidv4(),
    signerName,
    signerRole,
    signerRut,
    signatureData, // base64 canvas signature
    timestamp: new Date().toISOString(),
    ipAddress: req.ip,
  };
  doc.signatures.push(signature);
  doc.signed = true;
  doc.updatedAt = new Date().toISOString();
  res.json({ doc, signature });
});

// Upload reference document from previous year
app.post('/api/references/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No se recibió archivo' });
  const ref = {
    id: uuidv4(),
    originalName: req.file.originalname,
    path: req.file.path,
    size: req.file.size,
    mimetype: req.file.mimetype,
    requirementId: req.body.requirementId || null,
    year: req.body.year || new Date().getFullYear() - 1,
    uploadedAt: new Date().toISOString(),
  };
  referenceFiles[ref.id] = ref;
  res.json(ref);
});

app.get('/api/references', (req, res) => {
  res.json(Object.values(referenceFiles));
});

// Generate document from template with org data
app.post('/api/generate', (req, res) => {
  const { requirementId, orgData } = req.body;
  const req_item = ISO45001_REQUIREMENTS.find(r => r.id === requirementId);
  if (!req_item) return res.status(404).json({ error: 'Requisito no encontrado' });

  let content = req_item.template;
  // Replace placeholders with org data
  if (orgData) {
    Object.entries(orgData).forEach(([key, value]) => {
      content = content.replace(new RegExp(`\\[${key}\\]`, 'g'), value || `[${key}]`);
    });
  }
  res.json({ content, requirementId, template: req_item.template });
});

// Export document as plain text
app.get('/api/documents/:id/export', (req, res) => {
  const doc = documents[req.params.id];
  if (!doc) return res.status(404).json({ error: 'Documento no encontrado' });
  const req_item = ISO45001_REQUIREMENTS.find(r => r.id === doc.requirementId);
  
  let exportContent = `================================================================================
SISTEMA DE GESTIÓN SST - ISO 45001:2018
${req_item ? `Cláusula ${req_item.clause}: ${req_item.title}` : 'Documento SST'}
================================================================================
Generado: ${new Date().toLocaleString('es-CL')}
ID Documento: ${doc.id}
================================================================================

${doc.content}

================================================================================
FIRMAS DIGITALES
================================================================================
`;
  doc.signatures.forEach((sig, i) => {
    exportContent += `
Firma ${i + 1}:
  Nombre: ${sig.signerName}
  Cargo: ${sig.signerRole}
  RUT: ${sig.signerRut}
  Fecha y hora: ${new Date(sig.timestamp).toLocaleString('es-CL')}
  ID Firma: ${sig.id}
`;
  });

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="ISO45001_${doc.requirementId}_${Date.now()}.txt"`);
  res.send(exportContent);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Servidor ISO 45001 corriendo en http://localhost:${PORT}`);
});
