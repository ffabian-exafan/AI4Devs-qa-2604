# Alcance y casos de prueba E2E — Pantalla Position (Detalle Kanban)

**Rol:** QA Senior  
**Fecha:** 11 de julio de 2026  
**Herramienta:** Cypress 15.x  
**Pantalla objetivo:** `/positions/:id` — componente `PositionDetails.js`  
**Objetivo del día:** Definir alcance, pre-requisitos de instalación y casos de prueba E2E para la pantalla de detalle de posición (tablero Kanban de candidatos).

---

## 1. Verificación de la instalación de Cypress

### 1.1 Estado actual

| Elemento | Estado | Detalle |
|----------|--------|---------|
| Dependencia en `package.json` (raíz) | ✅ Parcial | `"cypress": "^15.18.1"` en `devDependencies` |
| Paquete npm en `node_modules` | ✅ Instalado | Versión del paquete: **15.18.1** |
| Binario de Cypress | ❌ **No instalado** | `Cypress binary version: not installed` |
| `cypress.config.js` / `.ts` | ❌ Ausente | Sin configuración |
| Carpeta `cypress/` | ❌ Ausente | Sin `e2e/`, `support/`, `fixtures/` |
| Scripts npm | ❌ Ausentes | No hay `cypress:open` ni `cypress:run` |
| Integración con frontend | ❌ Ausente | Cypress está en la raíz; la app React vive en `frontend/` |

### 1.2 Conclusión

**La instalación de Cypress NO es correcta para ejecutar pruebas E2E.** Solo está declarada la dependencia npm; falta el binario, la estructura de proyecto, la configuración y los scripts de ejecución.

### 1.3 Acciones necesarias antes de implementar tests

Ejecutar en la raíz del repositorio:

```bash
# 1. Instalar dependencias (si no están)
npm install

# 2. Descargar el binario de Cypress (obligatorio)
npx cypress install

# 3. Inicializar estructura Cypress
npx cypress open
# Seleccionar "E2E Testing" → generará cypress.config.js y carpeta cypress/
```

Añadir scripts en `package.json` (raíz):

```json
{
  "scripts": {
    "cypress:open": "cypress open",
    "cypress:run": "cypress run"
  }
}
```

Configuración mínima recomendada en `cypress.config.js`:

```javascript
const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    supportFile: 'cypress/support/e2e.js',
    specPattern: 'cypress/e2e/**/*.cy.js',
    viewportWidth: 1280,
    viewportHeight: 800,
    setupNodeEvents(on, config) {},
  },
});
```

### 1.4 Pre-requisitos de entorno para ejecutar los E2E

| Servicio | URL | Comando |
|----------|-----|---------|
| PostgreSQL | `localhost:5432` | `docker-compose up -d` |
| Backend API | `http://localhost:3010` | `cd backend && npm run dev` |
| Frontend React | `http://localhost:3000` | `cd frontend && npm start` |
| Datos de prueba | BD con seed | `npx prisma migrate dev` + `ts-node prisma/seed.ts` |

**Posición recomendada para los tests:** `id = 1` → **Senior Full-Stack Engineer** (visible, con flujo de entrevistas y candidatos en seed).

---

## 2. Análisis de la pantalla Position (Detalle)

### 2.1 Identificación

| Atributo | Valor |
|----------|-------|
| **Ruta** | `/positions/:id` |
| **Componente** | `frontend/src/components/PositionDetails.js` |
| **Componentes hijos** | `StageColumn.js`, `CandidateCard.js`, `CandidateDetails.js` |
| **Librería DnD** | `react-beautiful-dnd` (`DragDropContext`, `Droppable`, `Draggable`) |

> **Nota:** La pantalla `/positions` (listado) es distinta. Este documento cubre el **detalle Kanban** porque es donde aplican las fases, columnas y drag & drop solicitados.

### 2.2 Elementos de UI

| Elemento | Implementación | Selector sugerido para Cypress |
|----------|----------------|--------------------------------|
| Botón volver | `Button variant="link"` → `/positions` | `cy.contains('Volver a Posiciones')` |
| Título de posición | `<h2>{positionName}</h2>` | `cy.get('h2').should('be.visible')` |
| Columnas (fases) | `StageColumn` → `Card.Header` con `stage.title` | `cy.contains('.card-header', 'Initial Screening')` |
| Tarjeta candidato | `CandidateCard` → `Card.Title` con nombre | `cy.contains('.card-title', 'John Doe')` |
| Rating | Círculos verdes (`🟢`) según `averageScore` | Verificar cantidad de spans |
| Panel lateral | `CandidateDetails` (Offcanvas) al hacer clic | `cy.contains('Detalles del Candidato')` |

### 2.3 Llamadas API de la pantalla

| Orden | Método | URL en frontend | URL real backend | Propósito |
|-------|--------|-----------------|------------------|-----------|
| 1 | `GET` | `/positions/:id/interviewFlow` | `/positions/:id/interviewflow` | Obtener fases del proceso |
| 2 | `GET` | `/positions/:id/candidates` | `/positions/:id/candidates` | Obtener candidatos y su fase |
| 3 | `PUT` | `/candidates/:id` | `/candidates/:id` | Actualizar fase tras drag & drop |

### 2.4 ⚠️ Bloqueadores detectados (impacto en E2E)

| ID | Severidad | Descripción | Impacto en pruebas |
|----|-----------|-------------|-------------------|
| **BLK-001** | **Alta** | Frontend llama `interviewFlow` (camelCase) pero backend expone `interviewflow` (lowercase). En Express la ruta no coincide → las **columnas no se cargan**. | CP-001, CP-002, CP-003 fallarán hasta corregir URL o usar mock |
| **BLK-002** | **Media** | `fetchInterviewFlow()` y `fetchCandidates()` se ejecutan en paralelo. Si candidatos responde antes que el flujo, `prevStages` está vacío y las tarjetas **no se asignan a columnas** → prueba flaky. | CP-003 puede fallar intermitentemente |
| **BLK-003** | **Baja** | Sin `data-testid` en componentes; selectores basados en clases Bootstrap y texto. | Mantenimiento más frágil de los tests |

**Recomendación QA:** Corregir BLK-001 antes de automatizar. Para BLK-002, en tests usar `cy.intercept` con delays controlados o recargar tras esperar ambas peticiones.

### 2.5 Datos de seed relevantes (posición `id=1`)

**Título:** Senior Full-Stack Engineer

**Fases del flujo (`interviewFlow1`):**

| orderIndex | Nombre fase | ID (referencia seed) |
|------------|-------------|----------------------|
| 1 | Initial Screening | `interviewStep1` |
| 2 | Technical Interview | `interviewStep2` |
| 2 | Manager Interview | `interviewStep3` |

**Candidatos en posición 1:**

| Candidato | Fase actual (nombre) | candidateId | applicationId |
|-----------|----------------------|-------------|---------------|
| John Doe | Technical Interview | 1 | 1 |
| Jane Smith | Technical Interview | 2 | 3 |
| Carlos García | Initial Screening | 3 | 4 |

**Body esperado en PUT al mover candidato:**

```json
{
  "applicationId": <number>,
  "currentInterviewStep": <interviewStepId>
}
```

---

## 3. Alcance de las pruebas E2E

### 3.1 Dentro del alcance (IN)

- Carga de la página `/positions/1` (acceso directo o navegación desde listado).
- Visualización del título de la posición.
- Renderizado de columnas según fases del `InterviewFlow`.
- Ubicación correcta de tarjetas de candidatos por fase.
- Drag & drop de candidato entre columnas.
- Verificación visual del movimiento de la tarjeta.
- Verificación de la petición `PUT /candidates/:id` (payload y respuesta).
- Persistencia de la nueva fase tras recarga (validación vía API o UI).
- Navegación de retorno a `/positions`.

### 3.2 Fuera del alcance (OUT)

- Pantalla listado `/positions` (filtros, botón Editar) — documento separado.
- Panel `CandidateDetails` y registro de entrevistas (`POST /candidates/:id/interviews` no existe).
- Alta de candidatos (`/add-candidate`).
- Tests de rendimiento, accesibilidad avanzada y multi-navegador.
- Autenticación/autorización (no implementada).

### 3.3 Nivel de prueba

| Tipo | Cobertura |
|------|-----------|
| E2E UI | Interacción usuario en navegador |
| E2E API (vía intercept) | Validación de contrato PUT en drag & drop |
| Smoke | CP-001 a CP-003 |
| Regresión | Todos los casos de este documento |

---

## 4. Plugins y utilidades de Cypress

### 4.1 Resumen de dependencias por caso de prueba

| Herramienta | Tipo | Casos asociados | ¿Instalar? |
|-------------|------|-----------------|------------|
| **Cypress core** (`cy.intercept`, `cy.visit`, `cy.request`) | Incluido | CP-003, CP-010, CP-011, CP-012, CP-013 | ✅ Ya en proyecto (completar binario) |
| **`@4tw/cypress-drag-drop`** | Plugin npm | CP-010, CP-011, CP-012, CP-013 | ✅ **Recomendado** |
| **`cypress-real-events`** | Plugin npm (fallback) | CP-010+ si `@4tw` falla con `react-beautiful-dnd` | ⚠️ Opcional |
| **Comando custom `cy.dragAndDrop()`** | `cypress/support/commands.js` | CP-010+ (alternativa sin plugin) | ⚠️ Opcional |

### 4.2 Detalle: `@4tw/cypress-drag-drop`

**Por qué:** `react-beautiful-dnd` no responde bien a los eventos drag nativos básicos de Cypress. Este plugin añade el comando `.drag()` compatible con HTML5 DnD.

**Instalación:**

```bash
npm install --save-dev @4tw/cypress-drag-drop
```

**Registro en `cypress/support/e2e.js`:**

```javascript
require('@4tw/cypress-drag-drop');
```

**Uso orientativo:**

```javascript
cy.get('[data-rbd-draggable-id="3"]')
  .drag('[data-rbd-droppable-id="1"]');
```

> `react-beautiful-dnd` genera automáticamente atributos `data-rbd-draggable-id` (=`candidate.id`) y `data-rbd-droppable-id` (=`index` de columna: `"0"`, `"1"`, `"2"`).

**Limitación conocida:** Con `react-beautiful-dnd` el plugin puede no ser suficiente. Si falla, usar comando custom basado en `mousedown` / `mousemove` / `mouseup` (patrón oficial del repo archivado de Atlassian) o `cypress-real-events`.

### 4.3 Detalle: `cypress-real-events` (plan B)

**Instalación:**

```bash
npm install --save-dev cypress-real-events
```

**Casos:** CP-010, CP-011 — simular eventos de puntero reales cuando `.drag()` no active el sensor de `react-beautiful-dnd`.

### 4.4 Sin plugin: verificación API con `cy.intercept`

**Casos:** CP-012, CP-013 — incluido en Cypress, no requiere plugin.

```javascript
cy.intercept('PUT', 'http://localhost:3010/candidates/*').as('updateCandidateStage');
// ... acción drag ...
cy.wait('@updateCandidateStage')
  .its('request.body')
  .should('deep.include', {
    applicationId: 4,
    currentInterviewStep: 2,
  });
```

---

## 5. Casos de prueba

### Convenciones

| Campo | Significado |
|-------|-------------|
| **ID** | Identificador único del caso |
| **Prioridad** | P0 = crítico / P1 = alto / P2 = medio |
| **Precondiciones** | Estado requerido antes del test |
| **Plugin** | Dependencia extra necesaria |

---

### Módulo A — Carga de la página de Position

---

#### CP-001 — Verificar que el título de la posición se muestra correctamente

| Campo | Detalle |
|-------|---------|
| **Prioridad** | P0 |
| **Tipo** | E2E UI — Smoke |
| **Plugin** | Ninguno |
| **Precondiciones** | Backend y frontend activos; seed aplicado; posición `id=1` visible |
| **Pasos** | 1. Visitar `/positions/1`. 2. Esperar carga de APIs. 3. Localizar el encabezado principal. |
| **Resultado esperado** | El `<h2>` visible contiene el texto **"Senior Full-Stack Engineer"** (valor de `positionName` devuelto por API). |
| **Notas** | Si BLK-001 no está corregido, mockear `GET /positions/1/interviewflow` para aislar este caso. |

---

#### CP-002 — Verificar que se muestran las columnas de cada fase del proceso de contratación

| Campo | Detalle |
|-------|---------|
| **Prioridad** | P0 |
| **Tipo** | E2E UI — Smoke |
| **Plugin** | Ninguno (opcional: `cy.intercept` nativo para estabilizar carga) |
| **Precondiciones** | Misma que CP-001; flujo de entrevistas cargado correctamente |
| **Pasos** | 1. Visitar `/positions/1`. 2. Esperar respuesta de flujo de entrevistas. 3. Verificar headers de columnas. |
| **Resultado esperado** | Se muestran **3 columnas** con títulos: **Initial Screening**, **Technical Interview**, **Manager Interview**. Cada columna es un `.card` con `.card-header` visible. |
| **Notas** | Validar orden visual según `orderIndex` del seed. Depende de corrección de BLK-001 o mock de API. |

---

#### CP-003 — Verificar que las tarjetas de candidatos se muestran en la columna correcta según su fase actual

| Campo | Detalle |
|-------|---------|
| **Prioridad** | P0 |
| **Tipo** | E2E UI — Smoke |
| **Plugin** | Ninguno (recomendado: `cy.intercept` para sincronizar ambas peticiones GET) |
| **Precondiciones** | Seed con candidatos en posición 1; APIs respondiendo correctamente |
| **Pasos** | 1. Visitar `/positions/1`. 2. Esperar `GET .../interviewflow` y `GET .../candidates`. 3. Por cada candidato del seed, verificar columna. |
| **Resultado esperado** | • **Carlos García** en columna **Initial Screening**. • **John Doe** en columna **Technical Interview**. • **Jane Smith** en columna **Technical Interview**. Cada tarjeta muestra el nombre en `.card-title`. |
| **Notas** | Vulnerable a BLK-002 (race condition). Mitigación: `cy.intercept` + `cy.wait(['@getFlow', '@getCandidates'])` o `cy.reload()` tras espera. |

---

#### CP-004 — Verificar botón "Volver a Posiciones"

| Campo | Detalle |
|-------|---------|
| **Prioridad** | P1 |
| **Tipo** | E2E UI — Navegación |
| **Plugin** | Ninguno |
| **Pasos** | 1. Visitar `/positions/1`. 2. Clic en "Volver a Posiciones". |
| **Resultado esperado** | URL cambia a `/positions`; se muestra listado de posiciones. |

---

#### CP-005 — Verificar acceso desde listado de posiciones ("Ver proceso")

| Campo | Detalle |
|-------|---------|
| **Prioridad** | P1 |
| **Tipo** | E2E UI — Navegación |
| **Plugin** | Ninguno |
| **Pasos** | 1. Visitar `/positions`. 2. Clic en "Ver proceso" de la primera posición. |
| **Resultado esperado** | Navega a `/positions/1` y se renderiza el tablero Kanban. |

---

#### CP-006 — Verificar estado de carga sin datos (posición inexistente)

| Campo | Detalle |
|-------|---------|
| **Prioridad** | P2 |
| **Tipo** | E2E UI — Negativo |
| **Plugin** | Ninguno |
| **Pasos** | 1. Visitar `/positions/99999`. |
| **Resultado esperado** | Título vacío o sin columnas; no hay error JS fatal en consola (comportamiento actual: fallo silencioso en consola). Documentar comportamiento real. |

---

#### CP-007 — Verificar visualización del rating en tarjetas

| Campo | Detalle |
|-------|---------|
| **Prioridad** | P2 |
| **Tipo** | E2E UI |
| **Plugin** | Ninguno |
| **Pasos** | 1. Visitar `/positions/1`. 2. Localizar tarjeta de John Doe (averageScore = 5 según entrevistas seed). |
| **Resultado esperado** | La tarjeta muestra **5** indicadores de rating (spans con emoji 🟢). |

---

### Módulo B — Cambio de fase de un candidato (Drag & Drop)

---

#### CP-010 — Simular arrastre de tarjeta de candidato de una columna a otra

| Campo | Detalle |
|-------|---------|
| **Prioridad** | P0 |
| **Tipo** | E2E UI — Interacción |
| **Plugin** | **`@4tw/cypress-drag-drop`** (recomendado) o comando custom / `cypress-real-events` |
| **Precondiciones** | CP-003 en verde; Carlos García visible en columna "Initial Screening" (draggable id `"3"`, droppable origen `"0"`) |
| **Pasos** | 1. Visitar `/positions/1`. 2. Esperar carga completa. 3. Arrastrar tarjeta **Carlos García** desde columna **Initial Screening** hacia **Technical Interview** (droppable destino `"1"`). |
| **Resultado esperado** | La operación de drag & drop se completa sin error; `onDragEnd` se dispara en la aplicación. |
| **Implementación sugerida** | `cy.get('[data-rbd-draggable-id="3"]').drag('[data-rbd-droppable-id="1"]')` |

---

#### CP-011 — Verificar que la tarjeta del candidato se mueve a la nueva columna

| Campo | Detalle |
|-------|---------|
| **Prioridad** | P0 |
| **Tipo** | E2E UI — Interacción |
| **Plugin** | **`@4tw/cypress-drag-drop`** (mismo que CP-010) |
| **Precondiciones** | CP-010 ejecutado o repetir drag en test independiente |
| **Pasos** | 1. Realizar drag de Carlos García de "Initial Screening" → "Technical Interview". 2. Inspeccionar DOM inmediatamente después. |
| **Resultado esperado** | • La tarjeta **Carlos García** ya **no** aparece bajo header "Initial Screening". • La tarjeta **Carlos García** **sí** aparece bajo header "Technical Interview". |
| **Notas** | Validar dentro del `.card-body` de cada columna, no solo en el documento global. |

---

#### CP-012 — Verificar que la fase del candidato se actualiza en el backend mediante PUT /candidates/:id

| Campo | Detalle |
|-------|---------|
| **Prioridad** | P0 |
| **Tipo** | E2E UI + verificación API |
| **Plugin** | **`@4tw/cypress-drag-drop`** para la acción + **`cy.intercept`** nativo para aserción |
| **Precondiciones** | Backend activo; candidato Carlos García (id=3) en fase Initial Screening (step id=1) |
| **Pasos** | 1. Registrar intercept: `cy.intercept('PUT', '**/candidates/3').as('updateStage')`. 2. Visitar `/positions/1`. 3. Arrastrar Carlos García a "Technical Interview". 4. Esperar alias `@updateStage`. 5. Validar request y response. |
| **Resultado esperado** | • Se realiza **exactamente 1** petición `PUT http://localhost:3010/candidates/3`. • Body: `{ "applicationId": 4, "currentInterviewStep": <id Technical Interview> }`. • Response HTTP **200**. • Body respuesta contiene `message: "Candidate stage updated successfully"`. |
| **Notas** | El usuario referencia `PUT /candidate/:id`; el endpoint real es **`PUT /candidates/:id`** (plural). |

---

#### CP-013 — Verificar persistencia de la nueva fase tras recargar la página

| Campo | Detalle |
|-------|---------|
| **Prioridad** | P1 |
| **Tipo** | E2E UI + API |
| **Plugin** | **`@4tw/cypress-drag-drop`** + **`cy.intercept`** o **`cy.request`** nativo |
| **Pasos** | 1. Ejecutar drag Carlos García → Technical Interview (CP-010). 2. Esperar PUT exitoso. 3. `cy.reload()`. 4. Esperar recarga de candidatos. |
| **Resultado esperado** | Tras recargar, Carlos García aparece en columna **Technical Interview** (dato persistido en BD). |
| **Alternativa API** | `cy.request('GET', 'http://localhost:3010/positions/1/candidates')` y assert `currentInterviewStep === 'Technical Interview'` para Carlos. |

---

#### CP-014 — Drag & drop cancelado (soltar fuera de columna)

| Campo | Detalle |
|-------|---------|
| **Prioridad** | P2 |
| **Tipo** | E2E UI — Negativo |
| **Plugin** | **`@4tw/cypress-drag-drop`** o comando custom |
| **Pasos** | 1. Iniciar drag de un candidato. 2. Soltar fuera de cualquier columna (`destination = null`). |
| **Resultado esperado** | La tarjeta permanece en la columna original; **no** se dispara `PUT /candidates/:id`. |

---

#### CP-015 — Error del backend al actualizar fase (PUT fallido)

| Campo | Detalle |
|-------|---------|
| **Prioridad** | P2 |
| **Tipo** | E2E — Manejo de errores |
| **Plugin** | **`@4tw/cypress-drag-drop`** + **`cy.intercept`** nativo |
| **Pasos** | 1. `cy.intercept('PUT', '**/candidates/*', { statusCode: 500 })`. 2. Realizar drag. |
| **Resultado esperado** | UI actualiza optimistamente (comportamiento actual); documentar si tras reload el candidato vuelve a fase anterior. **Nota:** La app no revierte el movimiento visual en error — posible defecto a registrar. |

---

#### CP-016 — Mover candidato entre columnas no adyacentes

| Campo | Detalle |
|-------|---------|
| **Prioridad** | P1 |
| **Tipo** | E2E UI |
| **Plugin** | **`@4tw/cypress-drag-drop`** |
| **Pasos** | 1. Arrastrar Carlos García de "Initial Screening" → "Manager Interview" (columna `"2"`). |
| **Resultado esperado** | Tarjeta en columna destino; PUT con `currentInterviewStep` = id de Manager Interview. |

---

#### CP-017 — Verificar que no se duplica la tarjeta al mover

| Campo | Detalle |
|-------|---------|
| **Prioridad** | P1 |
| **Tipo** | E2E UI |
| **Plugin** | **`@4tw/cypress-drag-drop`** |
| **Pasos** | 1. Mover John Doe a otra columna. 2. Contar apariciones del nombre en el tablero. |
| **Resultado esperado** | El nombre "John Doe" aparece **exactamente 1 vez** en el tablero. |

---

### Módulo C — Interacciones complementarias (opcional same suite)

---

#### CP-020 — Clic en tarjeta abre panel de detalle del candidato

| Campo | Detalle |
|-------|---------|
| **Prioridad** | P2 |
| **Tipo** | E2E UI |
| **Plugin** | Ninguno |
| **Pasos** | 1. Visitar `/positions/1`. 2. Clic en tarjeta "John Doe". |
| **Resultado esperado** | Offcanvas visible con título "Detalles del Candidato" y datos del candidato (requiere `GET /candidates/1` exitoso). |

---

## 6. Matriz resumen

| ID | Caso | Prioridad | Plugin requerido |
|----|------|-----------|------------------|
| CP-001 | Título de posición visible | P0 | — |
| CP-002 | Columnas por fase del proceso | P0 | — |
| CP-003 | Tarjetas en columna correcta | P0 | — (intercept recomendado) |
| CP-004 | Volver a posiciones | P1 | — |
| CP-005 | Acceso desde listado | P1 | — |
| CP-006 | Posición inexistente | P2 | — |
| CP-007 | Rating en tarjetas | P2 | — |
| **CP-010** | **Simular drag entre columnas** | **P0** | **`@4tw/cypress-drag-drop`** |
| **CP-011** | **Tarjeta visible en nueva columna** | **P0** | **`@4tw/cypress-drag-drop`** |
| **CP-012** | **PUT /candidates/:id correcto** | **P0** | **`@4tw/cypress-drag-drop`** + `cy.intercept` |
| CP-013 | Persistencia tras reload | P1 | `@4tw/cypress-drag-drop` |
| CP-014 | Drag cancelado | P2 | `@4tw/cypress-drag-drop` |
| CP-015 | PUT fallido | P2 | `@4tw/cypress-drag-drop` + `cy.intercept` |
| CP-016 | Salto a columna no adyacente | P1 | `@4tw/cypress-drag-drop` |
| CP-017 | Sin duplicado de tarjeta | P1 | `@4tw/cypress-drag-drop` |
| CP-020 | Panel detalle al clic | P2 | — |

---

## 7. Suite mínima obligatoria (objetivo del día)

Para cumplir el objetivo solicitado, la **primera entrega E2E** debe incluir como mínimo:

1. **CP-001** — Título de posición  
2. **CP-002** — Columnas de fases  
3. **CP-003** — Tarjetas en columna correcta  
4. **CP-010** — Simular drag & drop  
5. **CP-011** — Verificar movimiento visual  
6. **CP-012** — Verificar PUT `/candidates/:id`  

Archivo spec sugerido: `cypress/e2e/position-details.cy.js`

---

## 8. Checklist de preparación

- [ ] Ejecutar `npx cypress install` (binario)
- [ ] Crear `cypress.config.js` con `baseUrl: http://localhost:3000`
- [ ] Crear estructura `cypress/e2e/`, `cypress/support/`
- [ ] Instalar `@4tw/cypress-drag-drop` y registrar en support
- [ ] Levantar Docker + backend + frontend + seed
- [ ] Resolver o mockear **BLK-001** (`interviewFlow` vs `interviewflow`)
- [ ] Mitigar **BLK-002** con `cy.intercept` + waits en CP-003
- [ ] Implementar spec con casos P0 (CP-001 → CP-003, CP-010 → CP-012)

---

## 9. Estructura de archivos recomendada

```
cypress/
├── e2e/
│   └── position-details.cy.js      # Suite principal
├── fixtures/
│   └── position-detail.json        # Mock API (si BLK-001 sin corregir)
└── support/
    ├── e2e.js                      # Import @4tw/cypress-drag-drop
    └── commands.js                 # cy.dragAndDrop custom (fallback)
cypress.config.js
```

---

*Documento de planificación QA. No modifica código de la aplicación. Los casos CP-001 a CP-012 incluyen obligatoriamente los escenarios solicitados: carga de página, columnas, tarjetas por fase, drag & drop y verificación PUT en backend.*
