# Verificación Fase 2 — Tests E2E Position (P1)

**Fecha:** 11 de julio de 2026  
**Estado:** ✅ **Fase 2 completada** · ✅ **Fase 1 sigue en verde**

---

## Casos implementados (P1)

| ID | Módulo | Descripción |
|----|--------|-------------|
| CP-004 | C — Navegación | Botón "Volver a Posiciones" → `/positions` |
| CP-005 | C — Navegación | Acceso desde listado con "Ver proceso" |
| CP-013 | B — Drag extendido | **`[@mock-only]`** Persistencia simulada tras `cy.reload()` (intercept dinámico; no valida BD) |
| CP-016 | B — Drag extendido | Salto Initial Screening → Manager Interview |
| CP-017 | B — Drag extendido | John Doe aparece exactamente 1 vez tras mover |

---

## Nuevos artefactos

| Archivo | Propósito |
|---------|-----------|
| `cypress/fixtures/positions-list.json` | Mock `GET /positions` |
| `cypress/fixtures/candidates-carlos-technical.json` | Mock post-movimiento Carlos |
| `cypress/support/pages/PositionsPage.js` | Page Object listado |
| `setupPositionsListIntercept()` | Intercept listado exacto |
| `setupBoardWithPersistedMove()` | Simula persistencia CP-013 (**@mock-only**) |
| `dragKanbanCardWithMouse()` | Drag por ratón (coordenadas) — complemento CP-010b |
| `dragCandidateBetweenColumns()` | Drag izquierda/derecha por teclado |

---

## Resultado suite completa

```bash
npm run cypress:run:position
```

| Fase | Casos | Estado |
|------|-------|--------|
| **Fase 1 (P0)** | CP-001, CP-002, CP-003, CP-010, CP-010b, CP-011, CP-012 | ✅ 7/7 |
| **Fase 2 (P1)** | CP-004, CP-005, CP-013, CP-016, CP-017 | ✅ 5/5 |
| **Total** | 17 tests | ✅ **17/17 passing** |

---

## Próximo paso — Fase 3 (P2)

- CP-006 — Posición inexistente
- CP-007 — Rating en tarjetas
- CP-014 — Drag cancelado
- CP-015 — PUT fallido
- CP-020 — Panel detalle candidato
