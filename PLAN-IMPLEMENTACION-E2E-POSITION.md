# Plan de implementación — Tests E2E Position (Cypress)

**Rol:** QA Senior  
**Fecha:** 11 de julio de 2026  
**Documento base:** [ALCANCE-CASOS-PRUEBA-E2E-POSITION.md](./ALCANCE-CASOS-PRUEBA-E2E-POSITION.md)  
**Alcance:** 17 casos de prueba (CP-001 a CP-017, CP-020) para `/positions/:id`

---

## 1. Objetivo del plan

Implementar de forma ordenada y mantenible la suite E2E de Cypress para la pantalla **Position Details (Kanban)**, cubriendo:

- **Fase 1 (P0):** Smoke + drag & drop + verificación API — CP-001, CP-002, CP-003, CP-010, CP-011, CP-012  
- **Fase 2 (P1):** Navegación, persistencia y escenarios extendidos — CP-004, CP-005, CP-013, CP-016, CP-017  
- **Fase 3 (P2):** Negativos y complementarios — CP-006, CP-007, CP-014, CP-015, CP-020  

**Entregable final:** Suite ejecutable con `npm run cypress:run`, documentada, estable y repetible en local.

---

## 2. Resumen ejecutivo

| Métrica | Valor |
|---------|-------|
| Casos totales | 17 |
| Casos P0 | 6 |
| Casos P1 | 5 |
| Casos P2 | 6 |
| Duración estimada | **3–4 días** (1 dev QA) |
| Archivos spec | 3 |
| Helpers reutilizables | 4 módulos support |
| Bloqueadores a resolver | 2 (BLK-001, BLK-002) |

```mermaid
gantt
    title Plan de implementación E2E Position
    dateFormat  YYYY-MM-DD
    section Fase 0
    Infraestructura Cypress           :f0, 2026-07-11, 1d
    section Fase 1
    Helpers + Fixtures                :f1a, after f0, 1d
    Spec P0 (CP-001 a CP-012)         :f1b, after f1a, 1d
    section Fase 2
    Spec P1 (CP-004,005,013,016,017)  :f2, after f1b, 1d
    section Fase 3
    Spec P2 + estabilización          :f3, after f2, 1d
```

---

## 3. Decisiones previas (tomar antes de codificar)

### 3.1 Estrategia ante BLK-001 (URL `interviewFlow` vs `interviewflow`)

| Opción | Descripción | Pros | Contras | Recomendación |
|--------|-------------|------|---------|---------------|
| **A** | Corregir URL en `PositionDetails.js` | Tests reales contra backend; solución definitiva | Modifica código app | ✅ **Preferida** si el equipo permite fix mínimo |
| **B** | Mock completo con `cy.intercept` + fixtures | No toca app; tests aislados | No valida integración real GET | Fallback temporal |
| **C** | Híbrido: intercept solo para URL incorrecta | Compensa bug sin mock total | Parche en tests | ⚠️ Solo transitorio |

**Decisión recomendada:** Opción **A** (1 línea en frontend) + tests contra backend real. Si no se puede tocar código hoy, implementar Opción **B** en Fase 0 y migrar a A en Fase 1.

### 3.2 Estrategia drag & drop (react-beautiful-dnd)

| Orden | Enfoque | Cuándo usar |
|-------|---------|-------------|
| 1 | `@4tw/cypress-drag-drop` | Intento principal en CP-010+ |
| 2 | Comando custom `cy.dragKanbanCard()` | Si plugin falla en Chrome |
| 3 | `cypress-real-events` | Último recurso |

**Spike técnico (2 h):** Validar CP-010 con plugin antes de implementar el resto del Módulo B.

### 3.3 Aislamiento de datos

| Enfoque | Descripción |
|---------|-------------|
| **Re-seed antes de suite** | Script `before()` que resetea BD o ejecuta seed |
| **Reset por test crítico** | `beforeEach` con `cy.request` PUT para restaurar fase de Carlos García |
| **BD dedicada E2E** | Variable `DATABASE_URL` separada en `.env.cypress` |

**Recomendación:** Reset selectivo en tests de drag (CP-010 a CP-017) vía helper `restoreCandidateStage(3, stepId)` usando API PUT.

---

## 4. Fases de implementación

---

### FASE 0 — Infraestructura y entorno (Día 1 · mañana)

**Objetivo:** Cypress operativo, entorno levantado, spike de drag & drop.

#### Tareas

| # | Tarea | Responsable | Entregable |
|---|-------|-------------|------------|
| 0.1 | `npm install` en raíz | QA | `node_modules` actualizado |
| 0.2 | `npx cypress install` | QA | Binario Cypress funcional |
| 0.3 | Instalar `@4tw/cypress-drag-drop` | QA | Dependencia en `package.json` |
| 0.4 | Crear `cypress.config.js` | QA | Config con `baseUrl`, viewport, timeouts |
| 0.5 | Crear estructura de carpetas | QA | Ver §5 |
| 0.6 | Añadir scripts npm | QA | `cypress:open`, `cypress:run`, `test:e2e` |
| 0.7 | Documentar script de arranque entorno | QA | `scripts/start-e2e-env.ps1` o `.sh` |
| 0.8 | Levantar stack: Docker + backend + frontend + seed | QA | Smoke manual en `:3000/positions/1` |
| 0.9 | Resolver BLK-001 (fix URL o fixture mock) | QA/Dev | Columnas visibles en pantalla |
| 0.10 | Spike CP-010: probar `.drag()` con Carlos García | QA | Go/No-Go plugin documentado |

#### Scripts npm propuestos (raíz `package.json`)

```json
{
  "scripts": {
    "cypress:open": "cypress open",
    "cypress:run": "cypress run",
    "cypress:run:position": "cypress run --spec cypress/e2e/position/**",
    "test:e2e": "cypress run",
    "test:e2e:smoke": "cypress run --spec cypress/e2e/position/position-details.smoke.cy.js"
  }
}
```

#### Configuración Cypress propuesta

```javascript
// cypress.config.js
const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    apiUrl: 'http://localhost:3010',
    viewportWidth: 1280,
    viewportHeight: 900,
    defaultCommandTimeout: 10000,
    requestTimeout: 10000,
    responseTimeout: 15000,
    video: true,
    screenshotOnRunFailure: true,
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    env: {
      positionId: 1,
      positionTitle: 'Senior Full-Stack Engineer',
    },
  },
});
```

#### Criterios de salida Fase 0

- [ ] `npx cypress open` abre sin errores
- [ ] `cy.visit('/positions/1')` carga la página con columnas visibles
- [ ] Spike drag documentado (plugin funciona o plan B definido)

---

### FASE 1 — Helpers, fixtures y casos P0 (Día 1 · tarde + Día 2)

**Objetivo:** Suite smoke + drag & drop + PUT API (6 casos obligatorios).

#### Tareas

| # | Tarea | Casos cubiertos |
|---|-------|-----------------|
| 1.1 | Crear fixtures JSON | Todos (datos estáticos de referencia) |
| 1.2 | Implementar Page Object `PositionDetailsPage` | CP-001 a CP-003, CP-010+ |
| 1.3 | Implementar `api-intercepts.js` | CP-003, CP-012 |
| 1.4 | Implementar `kanban.helpers.js` | CP-010 a CP-017 |
| 1.5 | Implementar `database.helpers.js` | CP-013, reset entre tests |
| 1.6 | Spec `position-details.smoke.cy.js` | CP-001, CP-002, CP-003 |
| 1.7 | Spec `position-details.drag-drop.cy.js` | CP-010, CP-011, CP-012 |
| 1.8 | Ejecutar suite P0 en modo headless | Validación |
| 1.9 | Corregir flakiness BLK-002 | CP-003 estable |

#### Criterios de salida Fase 1

- [ ] 6/6 casos P0 pasan en 3 ejecuciones consecutivas
- [ ] CP-012 valida body y status del PUT
- [ ] Sin waits arbitrarios (`cy.wait(5000)`) — solo intercepts/aliases

---

### FASE 2 — Casos P1 (Día 3)

**Objetivo:** Navegación, persistencia y escenarios extendidos de drag.

#### Tareas

| # | Tarea | Casos |
|---|-------|-------|
| 2.1 | Spec `position-details.navigation.cy.js` | CP-004, CP-005 |
| 2.2 | Añadir CP-013 a `drag-drop.cy.js` | CP-013 |
| 2.3 | Añadir CP-016, CP-017 a `drag-drop.cy.js` | CP-016, CP-017 |
| 2.4 | Helper `visitPositionFromList()` | CP-005 |
| 2.5 | Validar persistencia con `cy.request` post-reload | CP-013 |

#### Criterios de salida Fase 2

- [ ] 11/17 casos totales implementados y en verde
- [ ] Tests de drag no interfieren entre sí (reset de estado)

---

### FASE 3 — Casos P2 y estabilización (Día 4)

**Objetivo:** Negativos, complementarios, limpieza y documentación.

#### Tareas

| # | Tarea | Casos |
|---|-------|-------|
| 3.1 | Spec `position-details.edge-cases.cy.js` | CP-006, CP-007, CP-014, CP-015, CP-020 |
| 3.2 | Documentar comportamiento real CP-006 y CP-015 | Informe QA |
| 3.3 | Revisar selectores y extraer constantes | Mantenibilidad |
| 3.4 | Añadir tags `@smoke`, `@regression`, `@drag` | Filtrado CI |
| 3.5 | Ejecutar suite completa 5 veces | Medir flakiness |
| 3.6 | Actualizar README con instrucciones E2E | Documentación |
| 3.7 | (Opcional) Workflow GitHub Actions | CI |

#### Criterios de salida Fase 3

- [ ] 17/17 casos implementados
- [ ] Tasa de éxito ≥ 95% en 5 runs consecutivos
- [ ] README actualizado

---

## 5. Estructura de archivos a crear

```
cypress/
├── e2e/
│   └── position/
│       ├── position-details.smoke.cy.js       # CP-001, CP-002, CP-003
│       ├── position-details.navigation.cy.js  # CP-004, CP-005
│       ├── position-details.drag-drop.cy.js   # CP-010 a CP-017
│       └── position-details.edge-cases.cy.js  # CP-006, CP-007, CP-014, CP-015, CP-020
├── fixtures/
│   ├── position-detail.json                   # Datos posición id=1
│   ├── interview-flow.json                    # Mock flujo (fallback BLK-001)
│   └── candidates-by-position.json            # Mock candidatos
├── support/
│   ├── e2e.js                                 # Imports globales
│   ├── commands.js                            # cy.dragKanbanCard (fallback)
│   ├── pages/
│   │   └── PositionDetailsPage.js             # Page Object
│   └── helpers/
│       ├── api-intercepts.js                  # setupPositionIntercepts()
│       ├── kanban.helpers.js                  # assertCardInColumn(), dragCard()
│       └── database.helpers.js                # restoreCandidateStage()
cypress.config.js
scripts/
└── start-e2e-env.ps1                          # Levantar stack completo
```

---

## 6. Diseño técnico de componentes reutilizables

### 6.1 Page Object — `PositionDetailsPage.js`

```javascript
// Responsabilidades:
// - visit(id)
// - waitForBoardLoaded()
// - getTitle()
// - getColumnByName(name)
// - getCandidateCard(name)
// - assertCandidateInColumn(candidateName, columnName)
// - clickBackToPositions()
```

**Casos que lo usan:** CP-001 a CP-007, CP-010 a CP-017, CP-020

### 6.2 Helper — `api-intercepts.js`

```javascript
// setupPositionBoardIntercepts(positionId)
//   - intercept GET **/positions/:id/interviewflow (o interviewFlow)
//   - intercept GET **/positions/:id/candidates
//   - alias: @getInterviewFlow, @getCandidates
//
// setupUpdateCandidateIntercept(candidateId)
//   - intercept PUT **/candidates/:id
//   - alias: @updateCandidateStage
```

**Mitiga BLK-002:** Esperar `@getInterviewFlow` antes de `@getCandidates`, o usar `cy.wait(['@getInterviewFlow', '@getCandidates'])` + reload condicional.

### 6.3 Helper — `kanban.helpers.js`

```javascript
// dragCandidateToColumn(draggableId, targetDroppableIndex)
//   - Intenta @4tw/cypress-drag-drop .drag()
//   - Fallback: cy.dragKanbanCard()
//
// assertCardNotInColumn(name, columnName)
// assertCardInColumn(name, columnName)
// countCardOccurrences(name) → number
```

### 6.4 Helper — `database.helpers.js`

```javascript
// restoreCarlosToInitialScreening()
//   cy.request('PUT', `${apiUrl}/candidates/3`, {
//     applicationId: 4,
//     currentInterviewStep: <stepId Initial Screening>
//   })
//
// getCandidatesForPosition(positionId) → cy.request GET
```

**Usado en:** `beforeEach` de drag-drop spec para idempotencia.

### 6.5 Fixtures — `position-detail.json`

Contiene IDs dinámicos resueltos en runtime o valores del seed:

```json
{
  "positionId": 1,
  "title": "Senior Full-Stack Engineer",
  "stages": [
    { "name": "Initial Screening", "droppableIndex": "0", "stepId": null },
    { "name": "Technical Interview", "droppableIndex": "1", "stepId": null },
    { "name": "Manager Interview", "droppableIndex": "2", "stepId": null }
  ],
  "candidates": [
    { "name": "Carlos García", "id": "3", "applicationId": 4, "column": "Initial Screening" },
    { "name": "John Doe", "id": "1", "applicationId": 1, "column": "Technical Interview" },
    { "name": "Jane Smith", "id": "2", "applicationId": 3, "column": "Technical Interview" }
  ]
}
```

> **Nota:** Los `stepId` numéricos deben obtenerse en `before()` vía `cy.request('GET', '/positions/1/interviewflow')` y guardarse en `Cypress.env()` porque dependen del orden de inserción en seed.

---

## 7. Mapeo caso de prueba → implementación

### 7.1 Spec: `position-details.smoke.cy.js`

| Caso | Describe block | Implementación clave |
|------|----------------|----------------------|
| **CP-001** | `describe('Carga de página')` → `it('[CP-001] muestra título de posición')` | `PositionDetailsPage.visit(1)` → `cy.get('h2').should('contain', fixture.title)` |
| **CP-002** | `it('[CP-002] muestra columnas de fases')` | Iterar `fixture.stages` → `cy.contains('.card-header', stage.name).should('be.visible')` |
| **CP-003** | `it('[CP-003] tarjetas en columna correcta')` | `setupPositionBoardIntercepts()` + wait + `assertCandidateInColumn()` por cada candidato |

```javascript
// Pseudocódigo CP-003
beforeEach(() => {
  setupPositionBoardIntercepts(1);
  PositionDetailsPage.visit(1);
  cy.wait(['@getInterviewFlow', '@getCandidates']);
  // Mitigación BLK-002: si no hay tarjetas, reload una vez
  cy.get('body').then($body => {
    if ($body.find('[data-rbd-draggable-id="3"]').length === 0) {
      cy.reload();
      cy.wait(['@getInterviewFlow', '@getCandidates']);
    }
  });
});
```

### 7.2 Spec: `position-details.navigation.cy.js`

| Caso | Implementación clave |
|------|----------------------|
| **CP-004** | `visit('/positions/1')` → click "Volver a Posiciones" → `cy.url().should('include', '/positions')` |
| **CP-005** | `visit('/positions')` → click primer "Ver proceso" → `cy.url().should('include', '/positions/1')` + assert columnas visibles |

### 7.3 Spec: `position-details.drag-drop.cy.js`

| Caso | Implementación clave |
|------|----------------------|
| **CP-010** | `beforeEach`: restore Carlos → drag `[data-rbd-draggable-id="3"]` → droppable `"1"` |
| **CP-011** | Mismo drag + `assertCardInColumn('Carlos García', 'Technical Interview')` + `assertCardNotInColumn(..., 'Initial Screening')` |
| **CP-012** | `setupUpdateCandidateIntercept(3)` → drag → `cy.wait('@updateCandidateStage')` → assert body `{ applicationId: 4, currentInterviewStep: stepId }` + status 200 |
| **CP-013** | CP-010 + wait PUT + `cy.reload()` + assert columna Technical Interview |
| **CP-016** | Drag droppable `"0"` → `"2"` (Initial → Manager) |
| **CP-017** | Drag John Doe → `countCardOccurrences('John Doe').should('eq', 1)` |

```javascript
// Pseudocódigo CP-012
it('[CP-012] actualiza fase vía PUT /candidates/:id', () => {
  setupUpdateCandidateIntercept(3);
  PositionDetailsPage.visit(1);
  cy.wait(['@getInterviewFlow', '@getCandidates']);

  dragCandidateToColumn('3', '1'); // Carlos → Technical Interview

  cy.wait('@updateCandidateStage').then((interception) => {
    expect(interception.request.method).to.eq('PUT');
    expect(interception.request.url).to.include('/candidates/3');
    expect(interception.request.body).to.deep.include({
      applicationId: 4,
      currentInterviewStep: Cypress.env('technicalInterviewStepId'),
    });
    expect(interception.response.statusCode).to.eq(200);
    expect(interception.response.body.message).to.eq('Candidate stage updated successfully');
  });
});
```

### 7.4 Spec: `position-details.edge-cases.cy.js`

| Caso | Implementación clave |
|------|----------------------|
| **CP-006** | `visit('/positions/99999')` → assert título vacío o sin `.card-header` → `cy.window().then(win => cy.stub(win.console, 'error'))` opcional |
| **CP-007** | Localizar tarjeta John Doe → `cy.contains('.card-title', 'John Doe').parents('.card').find('span[aria-label="rating"]').should('have.length', 5)` |
| **CP-014** | Iniciar drag y soltar en `body` fuera de droppable → assert sin `@updateCandidateStage` |
| **CP-015** | `cy.intercept('PUT', '**/candidates/*', { statusCode: 500 })` → drag → assert UI optimista → reload → assert fase original |
| **CP-020** | Click tarjeta John Doe → `cy.contains('Detalles del Candidato').should('be.visible')` → assert email |

---

## 8. Gestión de bloqueadores

### BLK-001 — URL incorrecta

| Paso | Acción |
|------|--------|
| 1 | Confirmar en Network: `GET /positions/1/interviewFlow` → 404 |
| 2 | Si fix permitido: cambiar línea 19 de `PositionDetails.js` a `interviewflow` |
| 3 | Si no: fixture `interview-flow.json` + `cy.intercept('GET', '**/interviewFlow', { fixture: 'interview-flow.json' })` |
| 4 | Validar CP-002 en verde |

### BLK-002 — Race condition

| Paso | Acción |
|------|--------|
| 1 | Implementar `setupPositionBoardIntercepts` con alias |
| 2 | Tras ambos waits, comprobar existencia de columnas |
| 3 | Reload condicional si tarjetas ausentes |
| 4 | (Opcional dev) Secuencializar fetches en app — fuera de scope QA |

### BLK-003 — Selectores frágiles

| Paso | Acción |
|------|--------|
| 1 | Centralizar selectores en Page Object |
| 2 | Usar `data-rbd-*` para drag (estables con react-beautiful-dnd) |
| 3 | Proponer PR futuro con `data-testid` en componentes |

---

## 9. Estrategia de ejecución y orden de tests

### 9.1 Orden recomendado dentro de cada spec

1. Tests **solo lectura** antes de tests **mutantes** (drag modifica BD)
2. En drag-drop: `beforeEach` restaura estado de Carlos García
3. CP-013 al final del bloque de Carlos (deja BD modificada)
4. CP-016 usa Carlos restaurado en su propio `beforeEach`

### 9.2 Tags para filtrado

```javascript
it('[CP-001] ...', { tags: ['@smoke', '@position'] }, () => { ... });
it('[CP-010] ...', { tags: ['@smoke', '@drag'] }, () => { ... });
it('[CP-006] ...', { tags: ['@regression', '@negative'] }, () => { ... });
```

Comandos:

```bash
npm run cypress:run:position -- --env grepTags=@smoke
# o con plugin cypress-grep si se añade después
```

### 9.3 Script de arranque entorno (`scripts/start-e2e-env.ps1`)

```powershell
# 1. docker-compose up -d
# 2. cd backend; npm run dev (background)
# 3. cd frontend; npm start (background)
# 4. Wait-Until: curl http://localhost:3010 && curl http://localhost:3000
# 5. npx prisma migrate deploy + seed (si necesario)
```

---

## 10. Plan de validación y Definition of Done

### 10.1 DoD por caso de prueba

| Criterio | Descripción |
|----------|-------------|
| ✅ Implementado | Spec con ID `[CP-XXX]` en el nombre del `it()` |
| ✅ Aserciones explícitas | Sin `should('exist')` genéricos; validar contenido/estado |
| ✅ Sin sleeps fijos | Usar intercepts, `should()` con retry |
| ✅ Independiente | No depende del orden (excepto suite drag con reset) |
| ✅ Documentado | Caso referenciado en comentario si comportamiento es bug conocido |

### 10.2 DoD global de la suite

- [ ] 17 casos automatizados
- [ ] 3 ejecuciones consecutivas sin fallos en P0
- [ ] Vídeo/screenshot en fallos habilitado
- [ ] Instrucciones en README: requisitos, arranque, comandos
- [ ] Bloqueadores BLK-001/002 mitigados o documentados

### 10.3 Matriz de trazabilidad final

| ID | Spec file | Estado | Fase |
|----|-----------|--------|------|
| CP-001 | smoke | Pendiente | 1 |
| CP-002 | smoke | Pendiente | 1 |
| CP-003 | smoke | Pendiente | 1 |
| CP-004 | navigation | Pendiente | 2 |
| CP-005 | navigation | Pendiente | 2 |
| CP-006 | edge-cases | Pendiente | 3 |
| CP-007 | edge-cases | Pendiente | 3 |
| CP-010 | drag-drop | Pendiente | 1 |
| CP-011 | drag-drop | Pendiente | 1 |
| CP-012 | drag-drop | Pendiente | 1 |
| CP-013 | drag-drop | Pendiente | 2 |
| CP-014 | edge-cases | Pendiente | 3 |
| CP-015 | edge-cases | Pendiente | 3 |
| CP-016 | drag-drop | Pendiente | 2 |
| CP-017 | drag-drop | Pendiente | 2 |
| CP-020 | edge-cases | Pendiente | 3 |

---

## 11. Riesgos y mitigaciones

| Riesgo | Prob. | Impacto | Mitigación |
|--------|-------|---------|------------|
| Plugin drag no funciona con rbd | Media | Alto | Spike Fase 0; comando custom; cypress-real-events |
| BLK-001 sin fix ni mock | Alta | Alto | Fixture obligatorio en Fase 0 |
| Tests flaky por race condition | Media | Medio | Intercepts + reload condicional |
| Seed IDs cambian tras migraciones | Baja | Medio | Resolver stepIds en `before()` vía API |
| Estado BD sucio entre tests drag | Alta | Medio | `restoreCandidateStage` en beforeEach |
| Entorno no levantado | Media | Alto | Script `start-e2e-env` + health checks |
| CP-015 documenta bug UI | Baja | Bajo | Test + comentario `@knownIssue` |

---

## 12. Estimación de esfuerzo

| Fase | Tareas | Horas estimadas |
|------|--------|-----------------|
| Fase 0 — Infraestructura | 0.1–0.10 | 4 h |
| Fase 1 — P0 + helpers | 1.1–1.9 | 8 h |
| Fase 2 — P1 | 2.1–2.5 | 5 h |
| Fase 3 — P2 + estabilización | 3.1–3.7 | 5 h |
| **Total** | | **~22 h (3–4 días)** |

### Priorización si hay restricción de tiempo

| Entrega | Casos | Tiempo mínimo |
|---------|-------|---------------|
| **MVP (hoy)** | CP-001, CP-002, CP-003, CP-010, CP-011, CP-012 | 1 día |
| **Completa P1** | + CP-004, CP-005, CP-013, CP-016, CP-017 | +1 día |
| **Completa total** | + CP-006, CP-007, CP-014, CP-015, CP-020 | +1 día |

---

## 13. Próximos pasos inmediatos (acción hoy)

1. **Ejecutar Fase 0** — instalar binario Cypress y plugin drag & drop  
2. **Decidir** fix BLK-001 (URL) vs mock  
3. **Spike 30 min** — drag de Carlos García funciona con `@4tw/cypress-drag-drop`  
4. **Crear** `cypress.config.js`, support y Page Object base  
5. **Implementar** `position-details.smoke.cy.js` (CP-001 a CP-003)  
6. **Implementar** `position-details.drag-drop.cy.js` (CP-010 a CP-012)  
7. **Validar** 3 runs consecutivos en verde  

---

## 14. Referencias

- [ALCANCE-CASOS-PRUEBA-E2E-POSITION.md](./ALCANCE-CASOS-PRUEBA-E2E-POSITION.md) — Casos de prueba detallados  
- [ANALISIS-QA-PROYECTO.md](./ANALISIS-QA-PROYECTO.md) — Análisis general del proyecto  
- [backend/api-spec.yaml](./backend/api-spec.yaml) — Contrato API  
- [react-beautiful-dnd cypress examples](https://github.com/atlassian/react-beautiful-dnd/tree/master/cypress) — Patrones drag (archivado)  

---

*Plan de implementación QA. Documento de trabajo; no modifica código de la aplicación. Actualizar matriz de trazabilidad (§10.3) conforme avance la implementación.*
