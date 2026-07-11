# Verificación Fase 1 — Tests E2E Position (P0)

**Fecha:** 11 de julio de 2026  
**Estado:** ✅ **Fase 1 completada**

---

## Entregables

| Entregable | Ubicación | Estado |
|------------|-----------|--------|
| Spec P0 | `cypress/integration/position.spec.js` | ✅ 6 casos |
| Page Object | `cypress/support/pages/PositionDetailsPage.js` | ✅ |
| API intercepts | `cypress/support/helpers/api-intercepts.js` | ✅ |
| Kanban helpers | `cypress/support/helpers/kanban.helpers.js` | ✅ |
| Comando drag teclado | `cypress/support/commands.js` | ✅ |
| Fixtures | `cypress/fixtures/*.json` | ✅ |

---

## Casos implementados (P0)

| ID | Módulo | Descripción |
|----|--------|-------------|
| CP-001 | A — Carga | Título de posición visible |
| CP-002 | A — Carga | 3 columnas por fase del proceso |
| CP-003 | A — Carga | Tarjetas en columna correcta |
| CP-010 | B — Drag | Simular arrastre entre columnas |
| CP-011 | B — Drag | Tarjeta visible en nueva columna |
| CP-012 | B — Drag | PUT `/candidates/:id` con body y response correctos |

---

## Validación de estabilidad

3 ejecuciones consecutivas sin fallos:

```bash
npm run cypress:run:position
```

| Run | Resultado | Duración |
|-----|-----------|----------|
| 1 | 6/6 passing | ~5s |
| 2 | 6/6 passing | ~5s |
| 3 | 6/6 passing | ~5s |

---

## Criterios de salida Fase 1

- [x] CP-001 a CP-003 implementados (smoke)
- [x] CP-010 a CP-012 implementados (drag + API)
- [x] API mockeada con `cy.intercept()` (sin Docker)
- [x] Helpers reutilizables (`visitPositionBoard`, `CARLOS`, Page Object)
- [x] CP-012 valida body, status 200 y exactamente 1 PUT
- [x] 3 runs consecutivos en verde
- [x] Sin `cy.wait(ms)` arbitrarios

---

## Ejecución

```bash
# Terminal 1
cd frontend && npm start

# Terminal 2
npm run cypress:run:position
```

---

## Próximo paso — Fase 2 (P1)

Casos pendientes para añadir a `position.spec.js`:

- CP-004 — Volver a Posiciones
- CP-005 — Acceso desde listado
- CP-013 — Persistencia tras reload
- CP-016 — Salto a columna no adyacente
- CP-017 — Sin duplicado de tarjeta
