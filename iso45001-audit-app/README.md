# ISO 45001 – Sistema de Gestión de Respaldos de Auditoría

Aplicación web para redactar y gestionar los respaldos requeridos en una auditoría ISO 45001 (Seguridad y Salud en el Trabajo) en Chile.

## Características

- **17 cláusulas ISO 45001** cubiertas con plantillas pre-cargadas
- **Normativa chilena integrada**: Ley 16.744, DS 40, DS 594, DS 76, Ley Karin 21.643, Circular SUSESO 3767
- **Firma digital manuscrita** con registro de nombre, RUT, cargo, fecha/hora
- **Generación automática** de documentos con datos de la organización
- **Carga de documentos de referencia** del año anterior
- **Exportación** de documentos con firmas incluidas
- **Seguimiento de estado** (Pendiente / Redactado / Firmado)

## Cláusulas Cubiertas

| Cláusula | Requisito |
|----------|-----------|
| 4.1 | Contexto de la Organización |
| 4.2 | Necesidades y Expectativas de Partes Interesadas |
| 5.1 | Liderazgo y Compromiso |
| 5.2 | Política de SST |
| 5.3 | Roles, Responsabilidades y Autoridades |
| 5.4 | Consulta y Participación de Trabajadores |
| 6.1 | Identificación de Peligros y Evaluación de Riesgos (IPER) |
| 6.1.3 | Determinación de Requisitos Legales |
| 6.2 | Objetivos de SST y Planificación |
| 7.2 | Competencia y Capacitación |
| 7.4 | Comunicación |
| 7.5 | Información Documentada |
| 8.1 | Planificación y Control Operacional |
| 8.2 | Gestión del Cambio |
| 8.6 | Contratistas y Subcontratistas (DS 76) |
| 9.1 | Seguimiento, Medición y Análisis del Desempeño |
| 9.2 | Auditoría Interna |
| 9.3 | Revisión por la Dirección |
| 10.2 | Incidentes, No Conformidades y Acciones Correctivas |

## Instalación y Uso

```bash
npm install
npm start
```

Abrir en el navegador: http://localhost:3000

## Flujo de Trabajo

1. **Configurar Organización** → Ingresar datos de la empresa (nombre, RUT, responsable SST, etc.)
2. **Seleccionar Cláusula** → Elegir el requisito a documentar en el panel izquierdo
3. **Cargar Plantilla** → Usar la plantilla pre-cargada o generar con datos de la organización
4. **Redactar** → Editar el documento en el editor de texto
5. **Cargar Referencias** → Subir documentos del año anterior como referencia
6. **Firmar** → Aplicar firma digital manuscrita con datos del firmante
7. **Exportar** → Descargar el documento con firmas incluidas

## Tecnologías

- **Backend**: Node.js + Express.js
- **Frontend**: HTML5 + CSS3 + JavaScript vanilla
- **Almacenamiento**: En memoria (para producción, conectar a base de datos)
