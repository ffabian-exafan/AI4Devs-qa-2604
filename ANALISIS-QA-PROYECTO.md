# Análisis QA — LTI Talent Tracking System

**Rol:** QA Senior  
**Fecha:** 11 de julio de 2026  
**Alcance:** Análisis de estructura, stack tecnológico y funcionalidad del proyecto (sin modificación de código)

---

## 1. Resumen ejecutivo

**LTI (Talent Tracking System)** es una aplicación full-stack orientada a reclutadores para gestionar candidatos, posiciones abiertas y procesos de entrevista. El sistema permite registrar candidatos con su historial académico/laboral y CV, consultar posiciones visibles y visualizar el pipeline de selección mediante un tablero Kanban con arrastrar y soltar.

| Aspecto | Detalle |
|---------|---------|
| **Tipo** | Aplicación web monorepo (frontend + backend) |
| **Dominio** | Recursos Humanos / ATS (Applicant Tracking System) |
| **Estado** | Proyecto educativo con funcionalidad parcial implementada |
| **Puertos** | Frontend: `3000` · Backend: `3010` · PostgreSQL: `5432` |

---

## 2. Objetivo del sistema

El sistema cubre el ciclo básico de reclutamiento:

1. **Captación** — Alta de candidatos con datos personales, educación, experiencia y CV.
2. **Gestión de vacantes** — Listado de posiciones abiertas visibles.
3. **Pipeline de selección** — Seguimiento de candidatos por etapas de entrevista (Kanban).
4. **Evaluación** — Consulta de detalle del candidato y registro de entrevistas (parcialmente implementado en UI).

---

## 3. Stack tecnológico

### 3.1 Frontend

| Tecnología | Versión / Uso |
|------------|---------------|
| **React** | 18.3.1 |
| **Create React App** | react-scripts 5.0.1 |
| **React Router DOM** | 6.23.1 — Enrutamiento SPA |
| **Bootstrap + React Bootstrap** | 5.3.3 / 2.10.2 — UI |
| **react-beautiful-dnd** | 13.1.1 — Tablero Kanban drag & drop |
| **react-datepicker** | 6.9.0 — Selección de fechas |
| **TypeScript** | 4.9.5 — Uso parcial (mezcla `.js` y `.tsx`) |
| **Testing Library** | Dependencias presentes, sin tests implementados |

### 3.2 Backend

| Tecnología | Versión / Uso |
|------------|---------------|
| **Node.js + Express** | 4.19.2 |
| **TypeScript** | 4.9.5 |
| **Prisma ORM** | 5.13.0 |
| **PostgreSQL** | Base de datos relacional |
| **Multer** | 1.4.5 — Subida de archivos (PDF/DOCX) |
| **CORS** | Restringido a `http://localhost:3000` |
| **Swagger** | Dependencias instaladas (`swagger-jsdoc`, `swagger-ui-express`) |
| **Jest + ts-jest** | 29.7.0 — Tests unitarios backend |
| **ESLint + Prettier** | Calidad de código |

### 3.3 Infraestructura y herramientas

| Componente | Descripción |
|------------|-------------|
| **Docker Compose** | Contenedor PostgreSQL |
| **dotenv** | Variables de entorno |
| **Cypress** | Dependencia en raíz (`^15.18.1`), sin configuración ni specs |
| **AWS EC2 + GitHub Actions** | Documentado en README, sin workflows en el repositorio |
| **PM2 / Nginx** | Mencionados para despliegue en producción |

---

## 4. Estructura del proyecto

```
AI4Devs-qa-2604/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Esquema de BD
│   │   ├── seed.ts                # Datos de ejemplo
│   │   └── migrations/            # Migraciones SQL
│   ├── src/
│   │   ├── index.ts               # Punto de entrada Express
│   │   ├── application/
│   │   │   ├── services/          # Lógica de negocio
│   │   │   └── validator.ts       # Validaciones de entrada
│   │   ├── domain/
│   │   │   └── models/            # Entidades DDD (Candidate, Position, etc.)
│   │   ├── presentation/
│   │   │   └── controllers/       # Controladores HTTP
│   │   └── routes/                # Definición de rutas
│   ├── api-spec.yaml              # Especificación OpenAPI 3.0
│   ├── ModeloDatos.md             # Documentación del modelo ERD
│   └── ManifestoBuenasPracticas.md
├── frontend/
│   ├── public/                    # Assets estáticos
│   └── src/
│       ├── App.js                 # Router principal
│       ├── components/            # Componentes UI
│       └── services/              # Servicios API (candidateService.js)
├── docker-compose.yml
├── package.json                   # Cypress + referencia Prisma
└── README.md
```

---

## 5. Arquitectura

### 5.1 Patrón arquitectónico

El backend sigue **Domain-Driven Design (DDD)** con capas separadas:

```
┌─────────────────────────────────────────┐
│  Presentation (Controllers)               │
├─────────────────────────────────────────┤
│  Application (Services + Validator)       │
├─────────────────────────────────────────┤
│  Domain (Models / Entities)             │
├─────────────────────────────────────────┤
│  Infrastructure (Prisma Client)         │
└─────────────────────────────────────────┘
```

Las entidades de dominio (`Candidate`, `Education`, `WorkExperience`, `Resume`, `Application`, etc.) encapsulan lógica de persistencia mediante métodos `save()`, `findOne()`, etc.

### 5.2 Comunicación Frontend ↔ Backend

- Protocolo: **REST/JSON** sobre HTTP
- URLs hardcodeadas a `http://localhost:3010` en componentes frontend
- CORS habilitado solo para origen `http://localhost:3000`
- Subida de archivos: `multipart/form-data` en `POST /upload`

### 5.3 Base de datos

- **Motor:** PostgreSQL (Docker)
- **ORM:** Prisma con migraciones versionadas
- **Seed:** Datos de prueba (empresa LTI, 2 posiciones, candidatos, flujos de entrevista, aplicaciones e entrevistas)

---

## 6. Modelo de datos

### 6.1 Entidades principales

| Entidad | Propósito |
|---------|-----------|
| **Candidate** | Datos personales del candidato |
| **Education** | Formación académica (1:N con Candidate) |
| **WorkExperience** | Experiencia laboral (1:N con Candidate) |
| **Resume** | CVs subidos (1:N con Candidate) |
| **Company** | Empresa empleadora |
| **Employee** | Empleados entrevistadores |
| **Position** | Vacantes / puestos de trabajo |
| **InterviewFlow** | Flujo de entrevistas asociado a una posición |
| **InterviewStep** | Etapas del flujo (ordenadas por `orderIndex`) |
| **InterviewType** | Tipos de entrevista |
| **Application** | Candidatura de un candidato a una posición |
| **Interview** | Registro de entrevista con puntuación y notas |

### 6.2 Relaciones clave

```
Company ──< Position ──< Application >── Candidate
                │              │
                │              └──< Interview
                └── InterviewFlow ──< InterviewStep
```

Un candidato puede aplicar a múltiples posiciones. Cada aplicación tiene una etapa actual (`currentInterviewStep`) y puede acumular entrevistas con puntuaciones.

---

## 7. Funcionalidades implementadas

### 7.1 Frontend — Rutas y pantallas

| Ruta | Componente | Funcionalidad |
|------|------------|---------------|
| `/` | `RecruiterDashboard` | Panel principal con acceso a alta de candidatos y posiciones |
| `/add-candidate` | `AddCandidateForm` | Formulario completo de registro de candidato |
| `/positions` | `Positions` | Listado de posiciones visibles |
| `/positions/:id` | `PositionDetails` | Tablero Kanban del proceso de selección |

#### Detalle por módulo

**Dashboard del Reclutador**
- Punto de entrada con navegación a las dos funciones principales.

**Alta de candidato (`AddCandidateForm`)**
- Campos: nombre, apellido, email, teléfono, dirección.
- Secciones dinámicas: educación y experiencia laboral (añadir/eliminar).
- Subida de CV mediante `FileUploader` (PDF/DOCX).
- Validación de respuesta HTTP (201 éxito, 400 error de validación, 500 error servidor).
- Formateo de fechas a `YYYY-MM-DD` antes del envío.

**Listado de posiciones (`Positions`)**
- Consume `GET /positions`.
- Muestra tarjetas con título, manager (`contactInfo`), deadline y estado.
- Filtros de búsqueda (título, fecha, estado, manager): **solo UI, sin lógica conectada**.
- Botón "Editar": **no implementado**.
- Botón "Ver proceso" navega al detalle de la posición.

**Detalle de posición / Kanban (`PositionDetails`)**
- Obtiene flujo de entrevistas y candidatos por posición.
- Columnas = etapas del `InterviewFlow`.
- Tarjetas de candidato con nombre y puntuación media.
- Drag & drop entre columnas → `PUT /candidates/:id` para actualizar etapa.
- Panel lateral (`CandidateDetails`) al hacer clic en un candidato.

**Detalle de candidato (`CandidateDetails`)**
- Offcanvas con datos completos del candidato.
- Muestra educación, experiencia, CVs, solicitudes e historial de entrevistas.
- Formulario para registrar nueva entrevista con notas y puntuación (1-5 estrellas).
- **Endpoint `POST /candidates/:id/interviews` no existe en backend** → funcionalidad rota.

### 7.2 Backend — API REST

| Método | Endpoint | Descripción | Estado |
|--------|----------|-------------|--------|
| `GET` | `/` | Health check ("Hola LTI!") | ✅ |
| `POST` | `/candidates` | Crear candidato | ✅ |
| `GET` | `/candidates/:id` | Obtener candidato por ID | ✅ |
| `PUT` | `/candidates/:id` | Actualizar etapa de entrevista | ✅ |
| `POST` | `/upload` | Subir archivo CV (PDF/DOCX, máx. 10MB) | ✅ |
| `GET` | `/positions` | Listar posiciones visibles (`isVisible: true`) | ✅ |
| `GET` | `/positions/:id/candidates` | Candidatos de una posición con score medio | ✅ |
| `GET` | `/positions/:id/interviewflow` | Flujo de entrevistas de la posición | ✅ |
| `POST` | `/candidates/:id/interviews` | Registrar entrevista | ❌ No implementado |

### 7.3 Validaciones backend (`validator.ts`)

| Campo | Regla |
|-------|-------|
| Nombre/Apellido | 2-100 chars, solo letras y espacios (incl. acentos) |
| Email | Formato estándar regex |
| Teléfono | Formato español: `(6\|7\|9)` + 8 dígitos |
| Dirección | Máx. 100 caracteres |
| Fechas | Formato `YYYY-MM-DD` |
| CV | Objeto con `filePath` y `fileType` |
| Email duplicado | Error Prisma P2002 → "The email already exists" |

> **Nota QA:** La especificación OpenAPI (`api-spec.yaml`) define un patrón de teléfono internacional distinto al validador backend. Hay **discrepancia documentación vs. implementación**.

---

## 8. Flujos de usuario principales

### 8.1 Flujo: Alta de candidato

```mermaid
flowchart LR
    A[Dashboard] --> B[Formulario Alta]
    B --> C{¿Sube CV?}
    C -->|Sí| D[POST /upload]
    D --> E[POST /candidates]
    C -->|No| E
    E --> F{Respuesta}
    F -->|201| G[Mensaje éxito]
    F -->|400/500| H[Mensaje error]
```

### 8.2 Flujo: Gestión pipeline Kanban

```mermaid
flowchart LR
    A[Listado Posiciones] --> B[Detalle Posición]
    B --> C[GET interviewflow]
    B --> D[GET candidates]
    C --> E[Render columnas]
    D --> E
    E --> F[Drag & Drop candidato]
    F --> G[PUT /candidates/:id]
    E --> H[Click candidato]
    H --> I[GET /candidates/:id]
    I --> J[Panel detalle]
```

### 8.3 Flujo: Registro de entrevista (incompleto)

El frontend intenta `POST /candidates/:id/interviews` pero el backend no expone esta ruta. El flujo falla silenciosamente (error en consola).

---

## 9. Entorno de ejecución

### 9.1 Requisitos

- Node.js + npm
- Docker (PostgreSQL)
- Variables de entorno (`.env` en raíz y backend)

### 9.2 Comandos clave

```bash
# Base de datos
docker-compose up -d

# Backend
cd backend && npm install && npm run build && npm start
# Dev: npm run dev

# Frontend
cd frontend && npm install && npm start

# Prisma
npx prisma generate
npx prisma migrate dev
ts-node prisma/seed.ts

# Tests backend
cd backend && npm test
```

### 9.3 Configuración Docker

PostgreSQL expone puerto configurable vía variables:
- `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`

---

## 10. Estado de pruebas y calidad

### 10.1 Tests existentes (backend)

| Archivo | Cobertura |
|---------|-----------|
| `candidateService.test.ts` | `updateCandidateStage` |
| `candidateController.test.ts` | `updateCandidateStageController` |
| `positionService.test.ts` | `getCandidatesByPositionService` |
| `positionController.test.ts` | `getCandidatesByPosition` |

**Total:** 4 tests unitarios con mocks. Sin tests de integración ni E2E.

### 10.2 Tests ausentes

| Área | Estado |
|------|--------|
| Frontend (unit/integration) | ❌ Sin tests |
| Cypress E2E | ❌ Dependencia instalada, sin specs ni config |
| API — `POST /candidates` | ❌ Sin test |
| API — `GET /candidates/:id` | ❌ Sin test |
| API — `POST /upload` | ❌ Sin test |
| Validaciones (`validator.ts`) | ❌ Sin test |
| Prisma / integración BD | ❌ Sin test |

### 10.3 Documentación de referencia QA

| Documento | Ubicación | Utilidad |
|-----------|-----------|----------|
| OpenAPI Spec | `backend/api-spec.yaml` | Casos de prueba API, contratos |
| Modelo de datos | `backend/ModeloDatos.md` | Diseño de datos, relaciones |
| Buenas prácticas | `backend/ManifestoBuenasPracticas.md` | Arquitectura esperada |
| README | Raíz | Setup, despliegue, checklist PR |

---

## 11. Hallazgos y riesgos (perspectiva QA)

### 11.1 Defectos / inconsistencias detectadas

| ID | Severidad | Descripción |
|----|-----------|-------------|
| QA-001 | **Alta** | Frontend llama `GET /positions/:id/interviewFlow` (camelCase) pero backend expone `/interviewflow` (lowercase). En entornos case-sensitive el Kanban no cargará etapas. |
| QA-002 | **Alta** | `CandidateDetails` invoca `POST /candidates/:id/interviews` inexistente. Registro de entrevistas no funcional. |
| QA-003 | **Media** | Filtros en pantalla Positions son decorativos (no filtran datos). |
| QA-004 | **Media** | Botón "Editar" posición sin funcionalidad. |
| QA-005 | **Media** | Discrepancia validación teléfono: OpenAPI (internacional) vs backend (español 9 dígitos). |
| QA-006 | **Media** | Alta de candidato no asocia automáticamente una `Application` a una posición. El pipeline Kanban requiere datos seed o lógica adicional. |
| QA-007 | **Baja** | URLs API hardcodeadas (`localhost:3010`) — dificulta pruebas en otros entornos. |
| QA-008 | **Baja** | Sin autenticación ni autorización en ninguna capa. |
| QA-009 | **Baja** | Mezcla de archivos `.js` y `.tsx` en frontend — inconsistencia de tipado. |
| QA-010 | **Info** | Swagger instalado pero no montado en Express (no hay UI de documentación interactiva). |

### 11.2 Riesgos para estrategia de pruebas

1. **Cobertura insuficiente** — Solo 4 tests unitarios; regresiones no detectadas automáticamente.
2. **Dependencia de seed** — El Kanban necesita datos precargados (`seed.ts`) para ser demostrable.
3. **Sin CI en repo** — GitHub Actions documentado pero no presente; pipeline manual.
4. **Race condition en Kanban** — `fetchInterviewFlow` y `fetchCandidates` son independientes; candidatos pueden cargarse antes que las columnas existan.
5. **Subida de archivos** — Destino `../uploads/` relativo al cwd del servidor; puede fallar según directorio de ejecución.

---

## 12. Matriz funcional para plan de pruebas

| Módulo | Caso de prueba sugerido | Prioridad |
|--------|-------------------------|-----------|
| Alta candidato | Crear candidato válido con todos los campos | P0 |
| Alta candidato | Rechazar email duplicado | P0 |
| Alta candidato | Validar campos obligatorios y formatos | P0 |
| Upload CV | Subir PDF válido | P1 |
| Upload CV | Rechazar tipos no permitidos (.txt, .jpg) | P1 |
| Upload CV | Rechazar archivo > 10MB | P2 |
| Posiciones | Listar solo posiciones con `isVisible: true` | P0 |
| Posiciones | Verificar filtros (cuando se implementen) | P2 |
| Kanban | Cargar etapas del flujo correctamente | P0 |
| Kanban | Mover candidato entre etapas (drag & drop) | P0 |
| Kanban | Persistencia de etapa tras recargar página | P1 |
| Detalle candidato | Mostrar educación, experiencia y CV | P1 |
| Detalle candidato | Registrar entrevista con puntuación | P1 (bloqueado por QA-002) |
| API | Contrato OpenAPI vs respuestas reales | P1 |
| Seguridad | Acceso sin autenticación a todos los endpoints | P2 (documentar como limitación) |
| Regresión | Suite E2E flujo completo reclutador | P0 (por implementar) |

---

## 13. Recomendaciones QA

1. **Corregir QA-001 y QA-002** antes de automatizar E2E; son bloqueantes del flujo principal.
2. **Implementar Cypress** (ya está como dependencia) con escenarios críticos: alta candidato, navegación posiciones, drag & drop.
3. **Ampliar tests unitarios** en `validator.ts` y servicios de candidatos (`addCandidate`, `findCandidateById`).
4. **Tests de contrato API** comparando respuestas reales contra `api-spec.yaml`.
5. **Centralizar URL base** del API en variable de entorno (`REACT_APP_API_URL`) para facilitar pruebas en staging/CI.
6. **Datos de prueba aislados** — Fixture o factory para no depender exclusivamente del seed manual.
7. **Checklist de smoke test** previo a cada release:
   - [ ] Docker PostgreSQL activo
   - [ ] Migraciones aplicadas
   - [ ] Backend responde en `:3010`
   - [ ] Frontend carga en `:3000`
   - [ ] Alta candidato exitosa
   - [ ] Posiciones visibles
   - [ ] Kanban renderiza columnas y candidatos

---

## 14. Conclusión

LTI es un **ATS educativo bien estructurado arquitectónicamente** (DDD, Prisma, separación de capas) con documentación útil para QA (`api-spec.yaml`, `ModeloDatos.md`). La funcionalidad core — registro de candidatos, listado de posiciones y pipeline Kanban — está implementada pero presenta **gaps entre frontend y backend** (rutas inconsistentes, endpoint de entrevistas ausente) y **cobertura de pruebas muy limitada**.

Desde la perspectiva de un QA senior, el proyecto está en estado **"funcional con deuda técnica de pruebas"**, ideal para diseñar una estrategia de QA que combine corrección de defectos bloqueantes, automatización E2E con Cypress y ampliación de tests unitarios/integración en backend.

---

*Documento generado como análisis estático del código fuente. No se ha modificado ningún archivo del proyecto.*
