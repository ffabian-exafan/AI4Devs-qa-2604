const { PositionDetailsPage } = require('../support/pages/PositionDetailsPage');
const { PositionsPage } = require('../support/pages/PositionsPage');
const {
  loadStepIdsFromFixture,
  setupPositionBoardIntercepts,
  setupPositionsListIntercept,
  setupBoardWithPersistedMove,
  setupUpdateCandidateIntercept,
  setupUpdateCandidateInterceptFailure,
  setupNotFoundPositionIntercepts,
  setupCandidateDetailIntercept,
  visitPositionBoard,
  waitForBoardData,
} = require('../support/helpers/api-intercepts');
const {
  CARLOS,
  JOHN,
  dragCarlosToTechnicalInterview,
  dragCarlosToTechnicalInterviewWithMouse,
  dragCarlosToManagerInterview,
  dragJohnToInitialScreening,
  countCandidateCards,
  cancelCandidateDrag,
} = require('../support/helpers/kanban.helpers');

/**
 * E2E — Position Details (/positions/:id)
 * API mockeada con cy.intercept() — no requiere Docker ni backend.
 */
describe('Position Details', () => {
  before(() => {
    loadStepIdsFromFixture();
  });

  describe('Fase 1 (P0)', () => {
    beforeEach(() => {
      setupPositionBoardIntercepts();
    });

    describe('Módulo A — Carga de la página de Position', () => {
      it('[CP-001] verifica que el título de la posición se muestra correctamente', () => {
        visitPositionBoard();

        PositionDetailsPage.getTitle()
          .should('be.visible')
          .and('contain', Cypress.env('positionTitle'));
      });

      it('[CP-002] verifica que se muestran las columnas de cada fase del proceso', () => {
        visitPositionBoard();

        cy.fixture('position-detail').then((fixture) => {
          PositionDetailsPage.assertColumnCount(fixture.stages.length);
          PositionDetailsPage.assertStagesInOrder(fixture.stages.map((s) => s.name));

          fixture.stages.forEach((stage) => {
            PositionDetailsPage.getColumnByName(stage.name)
              .find('.card-header')
              .should('be.visible');
          });
        });
      });

      it('[CP-003] verifica que las tarjetas se muestran en la columna correcta', () => {
        visitPositionBoard();

        cy.fixture('position-detail').then((fixture) => {
          fixture.candidates.forEach((candidate) => {
            PositionDetailsPage.assertCandidateInColumn(candidate.name, candidate.column);
            PositionDetailsPage.getCandidateCard(candidate.name).should('be.visible');
          });
        });
      });
    });

    describe('Módulo B — Cambio de fase de un candidato', () => {
      beforeEach(() => {
        setupUpdateCandidateIntercept(CARLOS.draggableId);
      });

      it('[CP-010] simula arrastre con teclado de una tarjeta a otra columna', () => {
        visitPositionBoard();

        PositionDetailsPage.assertCandidateInColumn(CARLOS.name, CARLOS.fromColumn);

        dragCarlosToTechnicalInterview();

        cy.wait('@updateCandidateStage')
          .its('response.statusCode')
          .should('eq', 200);
      });

      it('[CP-010b] simula arrastre con ratón (complemento a CP-010 teclado)', () => {
        visitPositionBoard();

        PositionDetailsPage.assertCandidateInColumn(CARLOS.name, CARLOS.fromColumn);

        dragCarlosToTechnicalInterviewWithMouse();

        cy.wait('@updateCandidateStage').then((interception) => {
          expect(interception.response.statusCode).to.eq(200);
          expect(interception.request.body).to.deep.include({
            applicationId: CARLOS.applicationId,
            currentInterviewStep: Cypress.env('technicalInterviewStepId'),
          });
        });

        PositionDetailsPage.assertCandidateInColumn(CARLOS.name, CARLOS.toColumn);
        PositionDetailsPage.assertCandidateNotInColumn(CARLOS.name, CARLOS.fromColumn);
      });

      it('[CP-011] verifica que la tarjeta del candidato se mueve a la nueva columna', () => {
        visitPositionBoard();

        dragCarlosToTechnicalInterview();
        cy.wait('@updateCandidateStage');

        PositionDetailsPage.assertCandidateInColumn(CARLOS.name, CARLOS.toColumn);
        PositionDetailsPage.assertCandidateNotInColumn(CARLOS.name, CARLOS.fromColumn);
      });

      it('[CP-012] verifica que la fase se actualiza en backend mediante PUT /candidates/:id', () => {
        visitPositionBoard();

        dragCarlosToTechnicalInterview();

        cy.wait('@updateCandidateStage').then((interception) => {
          expect(interception.request.method).to.eq('PUT');
          expect(interception.request.url).to.include(`/candidates/${CARLOS.draggableId}`);
          expect(interception.request.body).to.deep.include({
            applicationId: CARLOS.applicationId,
            currentInterviewStep: Cypress.env('technicalInterviewStepId'),
          });
          expect(interception.response.statusCode).to.eq(200);
          expect(interception.response.body.message).to.eq(
            'Candidate stage updated successfully'
          );
        });

        cy.get('@updateCandidateStage.all').should('have.length', 1);
      });
    });
  });

  describe('Fase 2 (P1)', () => {
    describe('Módulo C — Navegación', () => {
      it('[CP-004] verifica botón Volver a Posiciones', () => {
        setupPositionBoardIntercepts();
        setupPositionsListIntercept();
        visitPositionBoard();

        PositionDetailsPage.clickBackToPositions();

        cy.url().should('include', '/positions');
        cy.url().should('not.match', /\/positions\/\d+$/);
        PositionsPage.assertLoaded();
        cy.wait('@getPositionsList');
      });

      it('[CP-005] verifica acceso desde listado con Ver proceso', () => {
        setupPositionsListIntercept();
        setupPositionBoardIntercepts();

        PositionsPage.visit();
        PositionsPage.waitForPositionsLoaded();
        PositionsPage.assertLoaded();

        cy.contains('.card-title', Cypress.env('positionTitle')).should('be.visible');
        PositionsPage.clickVerProceso(0);

        cy.url().should('include', '/positions/1');
        waitForBoardData();
        PositionDetailsPage.waitForBoardLoaded();
        PositionDetailsPage.getTitle().should('contain', Cypress.env('positionTitle'));
      });
    });

    describe('Módulo B — Escenarios extendidos de drag & drop', () => {
      /**
       * @mock-only — La persistencia se simula cambiando el fixture tras el PUT;
       * NO valida integración real con backend/PostgreSQL. Para persistencia real
       * usar suite contra stack completo (Docker + API sin mocks).
       */
      it('[CP-013][@mock-only] verifica persistencia simulada tras reload (no valida BD)', () => {
        setupBoardWithPersistedMove();

        visitPositionBoard();
        PositionDetailsPage.assertCandidateInColumn(CARLOS.name, CARLOS.fromColumn);

        dragCarlosToTechnicalInterview();
        cy.wait('@updateCandidateStage');

        PositionDetailsPage.assertCandidateInColumn(CARLOS.name, CARLOS.toColumn);

        cy.reload();
        waitForBoardData();

        PositionDetailsPage.assertCandidateInColumn(CARLOS.name, CARLOS.toColumn);
        PositionDetailsPage.assertCandidateNotInColumn(CARLOS.name, CARLOS.fromColumn);
      });

      it('[CP-016] mueve candidato a columna no adyacente', () => {
        setupPositionBoardIntercepts();
        setupUpdateCandidateIntercept(CARLOS.draggableId);

        visitPositionBoard();
        PositionDetailsPage.assertCandidateInColumn(CARLOS.name, CARLOS.fromColumn);

        dragCarlosToManagerInterview();

        cy.wait('@updateCandidateStage').then((interception) => {
          expect(interception.request.body.currentInterviewStep).to.eq(
            Cypress.env('managerInterviewStepId')
          );
        });

        PositionDetailsPage.assertCandidateInColumn(CARLOS.name, CARLOS.managerColumn);
        PositionDetailsPage.assertCandidateNotInColumn(CARLOS.name, CARLOS.fromColumn);
      });

      it('[CP-017] verifica que no se duplica la tarjeta al mover', () => {
        setupPositionBoardIntercepts();
        setupUpdateCandidateIntercept(JOHN.draggableId);

        visitPositionBoard();
        PositionDetailsPage.assertCandidateInColumn(JOHN.name, JOHN.fromColumn);

        dragJohnToInitialScreening();
        cy.wait('@updateCandidateStage');

        countCandidateCards(JOHN.name).should('have.length', 1);
        PositionDetailsPage.assertCandidateInColumn(JOHN.name, JOHN.toColumn);
      });
    });
  });

  describe('Fase 3 (P2)', () => {
    describe('Módulo A — Casos negativos y edge cases', () => {
      it('[CP-006] verifica estado cuando la posición no existe', () => {
        setupNotFoundPositionIntercepts(99999);

        cy.visit('/positions/99999');
        cy.wait('@getInterviewFlow').its('response.statusCode').should('eq', 404);

        PositionDetailsPage.getTitle().should('not.contain', Cypress.env('positionTitle'));
        cy.get('[data-rbd-droppable-id]').should('not.exist');
        cy.contains('Volver a Posiciones').should('be.visible');
      });

      it('[CP-007] verifica visualización del rating en tarjetas', () => {
        setupPositionBoardIntercepts();
        visitPositionBoard();

        PositionDetailsPage.assertRatingCount(JOHN.name, 5);
      });
    });

    describe('Módulo B — Drag & drop negativos', () => {
      it('[CP-014] drag cancelado no dispara PUT /candidates/:id', () => {
        setupPositionBoardIntercepts();
        cy.intercept('PUT', '**/candidates/*').as('updateCandidateStage');

        visitPositionBoard();
        PositionDetailsPage.assertCandidateInColumn(CARLOS.name, CARLOS.fromColumn);

        cancelCandidateDrag(CARLOS.draggableId);

        PositionDetailsPage.assertCandidateInColumn(CARLOS.name, CARLOS.fromColumn);
        cy.get('@updateCandidateStage.all').should('have.length', 0);
      });

      it('[CP-015] documenta UI optimista cuando PUT falla con 500', () => {
        setupPositionBoardIntercepts();
        setupUpdateCandidateInterceptFailure(CARLOS.draggableId);

        visitPositionBoard();
        dragCarlosToTechnicalInterview();
        cy.wait('@updateCandidateStage').its('response.statusCode').should('eq', 500);

        PositionDetailsPage.assertCandidateInColumn(CARLOS.name, CARLOS.toColumn);

        cy.reload();
        waitForBoardData();

        PositionDetailsPage.assertCandidateInColumn(CARLOS.name, CARLOS.fromColumn);
      });
    });

    describe('Módulo C — Interacciones complementarias', () => {
      it('[CP-020] clic en tarjeta abre panel de detalle del candidato', () => {
        setupPositionBoardIntercepts();
        setupCandidateDetailIntercept(JOHN.draggableId);

        visitPositionBoard();
        PositionDetailsPage.clickCandidate(JOHN.name);

        cy.wait('@getCandidateDetail').its('response.statusCode').should('eq', 200);
        PositionDetailsPage.assertOffcanvasVisible();
        PositionDetailsPage.assertOffcanvasShowsEmail('john.doe@gmail.com');
      });
    });
  });
});
