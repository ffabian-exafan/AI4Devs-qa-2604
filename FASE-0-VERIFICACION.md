# Verificación Fase 0 — Tests E2E Cypress Position

**Fecha:** 11 de julio de 2026  
**Estado global:** ✅ **Fase 0 completada** — API mockeada con `cy.intercept()`, sin Docker

---

## Estrategia: cy.intercept() (sin Docker/PostgreSQL)

Los tests E2E **no requieren** Docker ni backend real. Solo necesitan el **frontend** en `http://localhost:3000`.

| Petición | Mock |
|----------|------|
| `GET /positions/1/interviewflow` | `cypress/fixtures/interview-flow.json` |
| `GET /positions/1/candidates` | `cypress/fixtures/candidates-by-position.json` (delay 150ms) |
| `PUT /candidates/:id` | `cypress/fixtures/update-candidate-stage.json` |

---

## Checklist Fase 0

| # | Tarea | Estado |
|---|-------|--------|
| 0.1 | `npm install` en raíz | ✅ |
| 0.2 | Binario Cypress 15.18.1 | ✅ |
| 0.3 | Plugin `@4tw/cypress-drag-drop` | ✅ |
| 0.4 | `cypress.config.js` | ✅ |
| 0.5 | Estructura `cypress/` | ✅ |
| 0.6 | Scripts npm | ✅ |
| 0.7 | `scripts/start-e2e-env.ps1` | ✅ |
| 0.8 | Entorno E2E | ✅ Frontend `:3000` + intercepts (sin Docker) |
| 0.9 | BLK-001 resuelto | ✅ URL `interviewflow` en frontend |
| 0.10 | Spike drag & drop | ✅ 3/3 tests passing |

---

## Resultado spike

```bash
npm run cypress:run:spike
```

```
√ [SPIKE-001] carga título y columnas del tablero Kanban
√ [SPIKE-002] muestra candidatos en la columna correcta
√ [SPIKE-003] drag & drop actualiza columna y dispara PUT /candidates/:id

3 passing (5s)
```

---

## Archivos clave

```
cypress/fixtures/
├── interview-flow.json          # Mock GET interviewflow
├── candidates-by-position.json  # Mock GET candidates
├── update-candidate-stage.json  # Mock PUT response
└── position-detail.json         # Datos de referencia para aserciones

cypress/support/helpers/
└── api-intercepts.js            # setupPositionBoardIntercepts(), loadStepIdsFromFixture()

cypress/support/commands.js      # dragKanbanCardByKeyboard() para react-beautiful-dnd
```

---

## Cómo ejecutar

```bash
# Terminal 1 — solo frontend necesario
cd frontend && npm start

# Terminal 2 — tests
npm run cypress:run:spike
# o modo interactivo:
npm run cypress:open
```

---

## Notas técnicas

- **Drag & drop:** `@4tw/cypress-drag-drop` no activa `onDragEnd` con react-beautiful-dnd. Se usa **`dragKanbanCardByKeyboard()`** (patrón oficial rbd).
- **Race condition BLK-002:** Mitigado con delay de 150ms en intercept de candidatos.
- **Backend opcional:** Las peticiones nunca llegan al servidor real; Cypress las intercepta en el navegador.
