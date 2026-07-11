# Análisis completo — Implementación tests E2E Position

**Rol:** QA Senior  
**Fecha:** 11 de julio de 2026  
**Alcance:** `cypress/integration/position.spec.js` + helpers, fixtures, aplicación real  
**Estado suite:** 16/16 passing (100% mocked API)

---

## 1. Resumen ejecutivo

| Dimensión | Valoración | Comentario |
|-----------|------------|------------|
| **Cobertura alcance documentado** | ✅ Alta | CP-001 a CP-017 y CP-020 implementados |
| **Calidad de la suite mock** | ✅ Buena | Estable, ~13s, 16 tests |
| **Validación integración real** | ❌ Nula | 100% `cy.intercept()` — no valida backend ni BD |
| **Detección bugs app críticos** | ⚠️ Parcial | Documenta algunos; no falla ante regresiones reales |
| **Riesgo falsa confianza** | 🔴 **Alto** | Tests verdes ≠ sistema funcional end-to-end real |

**Conclusión:** La suite cumple el alcance funcional **a nivel UI con API simulada**, pero existen **brechas críticas** entre lo que los tests garantizan y lo que el usuario experimenta con backend/BD reales.

---

## 2. Inventario de implementación

### 2.1 Tests (16 casos)

| Fase | IDs | Archivo |
|------|-----|---------|
| P0 | CP-001, CP-002, CP-003, CP-010, CP-011, CP-012 | `position.spec.js` |
| P1 | CP-004, CP-005, CP-013, CP-016, CP-017 | `position.spec.js` |
| P2 | CP-006, CP-007, CP-014, CP-015, CP-020 | `position.spec.js` |

### 2.2 Infraestructura

| Componente | Estado |
|------------|--------|
| `cypress.config.js` | ✅ |
| Page Objects (`PositionDetailsPage`, `PositionsPage`) | ✅ |
| Helpers (`api-intercepts`, `kanban.helpers`) | ✅ |
| Comandos custom (`dragKanbanCardByKeyboard`, `cancelKanbanDrag`) | ✅ |
| Fixtures (7 JSON) | ✅ |
| Plugin `@4tw/cypress-drag-drop` | ⚠️ Instalado pero **no usado** |
| CI / GitHub Actions para Cypress | ❌ |
| Tests contra backend real | ❌ |

---

## 3. Matriz de trazabilidad — Alcance vs implementación

| ID | Implementado | Valida comportamiento real | Observación |
|----|:------------:|:--------------------------:|-------------|
| CP-001 | ✅ | ⚠️ Parcial | Título viene del mock, no del backend |
| CP-002 | ✅ | ⚠️ Parcial | Orden columnas no valida `orderIndex` del API |
| CP-003 | ✅ | ⚠️ Parcial | Race condition real (BLK-002) enmascarada por delay mock |
| CP-004 | ✅ | ⚠️ Parcial | Listado mockeado |
| CP-005 | ✅ | ⚠️ Parcial | Asume posición id=1 en índice 0 del listado |
| CP-006 | ✅ | ✅ UI | Documenta fallo silencioso; no exige mensaje error usuario |
| CP-007 | ✅ | ⚠️ Parcial | Solo John (score=5); no decimales ni score=0 |
| CP-010 | ✅ | ✅ | Teclado (CP-010) + ratón real-events (CP-010b) |
| CP-011 | ✅ | ⚠️ Parcial | Idem |
| CP-012 | ✅ | ⚠️ Parcial | Valida intercept PUT, no persistencia real |
| CP-013 | ✅ | ⚠️ `@mock-only` | Persistencia **simulada** en mock, no BD — etiquetado explícitamente |
| CP-014 | ✅ | ⚠️ Parcial | Escape ≠ soltar fuera de columna (caso alcance) |
| CP-015 | ✅ | ✅ Documenta bug | Pasa aunque UX sea incorrecta (UI optimista) |
| CP-016 | ✅ | ⚠️ Parcial | Teclado; 2 flechas derecha |
| CP-017 | ✅ | ⚠️ Parcial | Selector `.card-title` puede ser frágil |
| CP-020 | ✅ | ⚠️ Parcial | Solo abre panel; no valida registro entrevista |

---

## 4. Hallazgos críticos (prioridad QA)

### 🔴 CRIT-001 — Cero integración con backend real

**Severidad:** Crítica  
**Descripción:** Todos los tests mockean `GET/PUT` con fixtures. Un backend caído, mal configurado o con contrato distinto **no haría fallar la suite**.

**Impacto:** Regresiones en API, Prisma, validaciones o CORS pasan desapercibidas.

**Recomendación:** Añadir al menos 1 spec `@integration` (smoke) sin intercepts contra backend+BD, o pipeline dual mock/real.

---

### 🔴 CRIT-002 — CP-013 no valida persistencia real

**Severidad:** Crítica  
**Descripción:** `setupBoardWithPersistedMove()` cambia el fixture tras PUT simulado. El test **pasa aunque el backend nunca persista nada**.

**Impacto:** Falsa sensación de que "recargar mantiene la fase" funciona en producción.

**Recomendación:** Test de integración con BD real o verificar `cy.request GET` al backend sin mock post-drag.

---

### 🔴 CRIT-003 — Drag & drop solo probado por teclado

**Severidad:** Crítica (UX)  
**Descripción:** CP-010 a CP-017 usan `dragKanbanCardByKeyboard`. El plugin `@4tw/cypress-drag-drop` (ratón) está instalado en `e2e.js` pero **no se usa en ningún test**.

**Impacto:** El flujo principal del usuario (arrastrar con ratón) puede estar roto y los tests seguirían en verde.

**Evidencia:** Durante Fase 0, el plugin `.drag()` falló; se migró a teclado sin test de regresión mouse.

**Recomendación:** Añadir CP-010b con drag por ratón o comando coordenadas; marcar teclado como complementario.

---

### 🔴 CRIT-004 — Registro de entrevistas no testeado (endpoint inexistente)

**Severidad:** Crítica funcional  
**Descripción:** `CandidateDetails.js` llama `POST /candidates/:id/interviews` que **no existe** en backend. CP-020 solo abre el offcanvas; no prueba el formulario "Registrar Nueva Entrevista".

**Impacto:** Funcionalidad core del panel lateral **100% rota** sin cobertura de test que falle.

**Recomendación:** Caso CP-021 (falla esperada hasta implementar endpoint) o excluir explícitamente del alcance con ticket.

---

### 🟠 CRIT-005 — BLK-002 race condition sigue en producción

**Severidad:** Alta  
**Descripción:** `fetchInterviewFlow()` y `fetchCandidates()` en `PositionDetails.js` corren en paralelo. Los tests lo enmascaran con `delay: 150` en el mock de candidatos.

**Impacto:** CP-003 puede fallar intermitentemente en entorno real (tarjetas ausentes hasta reload).

**Recomendación:** Fix en app (secuencializar) + test integración sin delay artificial.

---

### 🟠 CRIT-006 — UI optimista sin rollback (CP-015 pasa = bug abierto)

**Severidad:** Alta  
**Descripción:** Si PUT falla (500), la UI mueve la tarjeta pero no revierte. CP-015 **documenta** el comportamiento y **pasa** — no alerta al equipo como defecto.

**Impacto:** Usuario ve candidato en fase incorrecta sin feedback de error.

**Recomendación:** Convertir en test que falle (`cy.on('fail')`) o ticket BUG con `@knownIssue`; añadir aserción de mensaje error visible (no existe hoy).

---

### 🟠 CRIT-007 — Rating con `averageScore` decimal no cubierto

**Severidad:** Alta  
**Descripción:** Backend devuelve promedio float (`totalScore / interviews.length`). `CandidateCard.js` usa:

```javascript
Array.from({ length: candidate.rating })
```

Con `rating = 4.5` puede producir comportamiento inválido (longitud no entera).

**Impacto:** CP-007 solo prueba score entero 5; bug visual con decimales no detectado.

**Recomendación:** Fixture con `averageScore: 4.5` + caso CP-007b.

---

## 5. Hallazgos medios

| ID | Hallazgo | Detalle |
|----|----------|---------|
| MED-001 | Fixture desacoplado del seed | Cambios en BD/seed no rompen tests mock |
| MED-002 | `setupCandidateDetailIntercept(id)` ignora id | Siempre devuelve `candidate-john-doe.json` |
| MED-003 | CP-005 acoplado a índice 0 | Fragilidad si orden del listado cambia |
| MED-004 | `countCandidateCards` usa `.card-title` global | Podría contar títulos de listado si navegación errónea |
| MED-005 | CP-014 ≠ alcance original | Alcance pedía "soltar fuera de columna"; test usa Escape |
| MED-006 | Sin tests listado vacío / API 500 | `/positions` falla → pantalla vacía silenciosa |
| MED-007 | Sin validación PUT 400/404 | applicationId inválido, candidato inexistente |
| MED-008 | Reorden en misma columna dispara PUT | `onDragEnd` no compara source/dest column id |
| MED-009 | URLs hardcodeadas en frontend | Tests no detectan despliegue en otro host |
| MED-010 | Solo Electron headless | Sin Chrome/Firefox en CI |

---

## 6. Casos críticos NO implementados

| Prioridad | Caso sugerido | Por qué es crítico |
|-----------|---------------|-------------------|
| **P0** | Smoke integración sin mocks (1 flujo completo) | Única forma de validar sistema real |
| **P0** | Drag & drop con ratón | Flujo principal del Kanban |
| **P0** | POST entrevista desde panel (CP-021) | Feature rota en producción |
| **P1** | GET candidatos falla / timeout | Tablero vacío sin feedback |
| **P1** | PUT 404 application not found | Error handling backend |
| **P1** | Rating score decimal / score 0 (Carlos) | Edge case visual |
| **P1** | CP-003 sin delay en intercept | Reproducir BLK-002 |
| **P2** | Múltiples posiciones en listado | CP-005 robusto por id no índice |
| **P2** | Candidato GET 404 en panel | Panel "Cargando..." infinito |
| **P2** | Filtros `/positions` | UI presente pero sin lógica — riesgo expectativa usuario |

---

## 7. Riesgos de falsos positivos

```
┌─────────────────────────────────────────────────────────────┐
│  Tests PASS (16/16)                                         │
│       ↓                                                     │
│  ¿Backend funciona?        → NO VERIFICADO                  │
│  ¿BD persiste drag?        → NO VERIFICADO (CP-013 mock)    │
│  ¿Ratón drag funciona?     → NO VERIFICADO                  │
│  ¿Entrevistas registrables?→ NO VERIFICADO (endpoint falta) │
│  ¿Race condition resuelta? → NO (solo enmascarada)          │
└─────────────────────────────────────────────────────────────┘
```

### Tests que pasan pero no garantizan calidad real

1. **CP-012** — PUT interceptado; backend podría no aceptar el body real  
2. **CP-013** — Persistencia es cambio de fixture, no de BD  
3. **CP-015** — Pasa confirmando un **defecto de UX**  
4. **CP-006** — Pasa con tablero vacío; no valida mensaje al usuario  

---

## 8. Riesgos de flakiness

| Elemento | Riesgo | Mitigación actual |
|----------|--------|-------------------|
| `cy.wait(100)` en comandos drag | Medio | Necesario para rbd |
| `delay: 150` en candidatos | Bajo | Estable en mock |
| Keyboard drag en Electron | Medio | No probado en Chrome |
| `loadStepIdsFromFixture` en `before()` | Bajo | Cypress encadena bien |
| Paralelización specs | N/A | Un solo spec |

---

## 9. Bugs de aplicación no cubiertos por tests que fallan

| Bug | Ubicación | ¿Test lo detecta? |
|-----|-----------|-------------------|
| POST `/candidates/:id/interviews` inexistente | Backend | ❌ No |
| Race condition fetch paralelo | `PositionDetails.js:55-56` | ❌ Enmascarado |
| Sin rollback UI en PUT error | `PositionDetails.js:72-77` | ⚠️ CP-015 pasa |
| Sin feedback usuario en errores API | Varios `catch` solo `console.error` | ❌ No |
| `onDragEnd` PUT en reorden misma columna | `PositionDetails.js:80-97` | ❌ No |
| Rating con float | `CandidateCard.js:18` | ❌ No |
| Listado posiciones sin manejo error UI | `Positions.tsx:30-32` | ❌ No |

---

## 10. Coherencia fixtures ↔ contrato API

| Fixture | ¿Alineado con backend? | Gap |
|---------|------------------------|-----|
| `interview-flow.json` | ✅ Estructura `{ interviewFlow: { positionName, interviewFlow: {...} } }` | — |
| `candidates-by-position.json` | ✅ Campos `fullName`, `currentInterviewStep`, etc. | — |
| `update-candidate-stage.json` | ✅ Mensaje controller | `data` es Application, no Candidate |
| `positions-list.json` | ✅ Campos position | OK |
| `candidate-john-doe.json` | ⚠️ Parcial | Estructura simplificada vs modelo Prisma completo |

---

## 11. Backend tests unitarios (contexto)

| Área | Tests backend | Cobertura E2E equivalente |
|------|---------------|---------------------------|
| `updateCandidateStage` | ✅ 1 test | CP-012 (mock) |
| `getCandidatesByPosition` | ✅ 1 test | CP-003 (mock) |
| `addCandidate` | ❌ | Fuera alcance Position |
| `GET candidate by id` | ❌ | CP-020 (mock parcial) |
| Validaciones PUT 400/404 | ❌ | No E2E |

**Gap:** No hay puente entre tests unitarios backend y E2E mock.

---

## 12. Recomendaciones priorizadas

### Inmediatas (críticas)

1. **Añadir spec `@integration`** — mínimo 3 tests sin intercept: carga tablero, drag+PUT, reload (requiere Docker/seed).  
2. **CP-021 POST entrevista** — debe **fallar** hasta implementar endpoint (TDD).  
3. ~~**Test drag ratón**~~ — ✅ **Hecho:** CP-010b con `cypress-real-events` (`dragKanbanCardWithRealMouse`).  
4. ~~**Marcar CP-013**~~ — ✅ **Hecho:** título `[@mock-only]` + comentario en spec y `FASE-2-VERIFICACION.md`.

### Corto plazo

5. Fix BLK-002 en frontend + test sin delay.  
6. CP-007b rating decimal y score 0.  
7. CP-014b soltar fuera de columna (mouseup en body).  
8. CI con `npm run cypress:run:position` en pipeline.

### Medio plazo

9. `data-testid` en columnas, tarjetas y panel (BLK-003).  
10. Contract testing fixtures vs OpenAPI (`api-spec.yaml`).  
11. Cross-browser (Chrome) en CI.

---

## 13. Conclusión final

La implementación actual es **sólida como suite de regresión UI con API simulada** y cumple el alcance documentado (16/16 casos). Sin embargo, desde la perspectiva de un QA senior, **no debe considerarse suficiente para release** sin:

- Al menos un **smoke de integración real**  
- **Drag por ratón** probado  
- Cobertura del **registro de entrevistas** (hoy roto)  
- Tratamiento explícito de **BLK-002** y **UI optimista en errores**

| Métrica | Valor |
|---------|-------|
| Casos alcance implementados | **16/16 (100%)** |
| Confianza en UI mockada | **Alta** |
| Confianza en sistema E2E real | **Baja** |
| Bugs críticos app sin test que falle | **4+** |

---

*Análisis estático + revisión cruzada código app / tests / alcance. No modifica código.*
