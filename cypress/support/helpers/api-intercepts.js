/**
 * Intercepts API calls with cy.intercept() — no Docker/PostgreSQL required.
 * Only the frontend (localhost:3000) must be running.
 */

const loadStepIdsFromFixture = () => {
  cy.fixture('interview-flow').then((data) => {
    const steps = data.interviewFlow.interviewFlow.interviewSteps;
    const stepByName = (name) => steps.find((step) => step.name === name);

    Cypress.env('initialScreeningStepId', stepByName('Initial Screening').id);
    Cypress.env('technicalInterviewStepId', stepByName('Technical Interview').id);
    Cypress.env('managerInterviewStepId', stepByName('Manager Interview').id);
  });
};

const setupPositionBoardIntercepts = (positionId = Cypress.env('positionId')) => {
  cy.intercept('GET', `**/positions/${positionId}/interviewflow`, {
    fixture: 'interview-flow.json',
  }).as('getInterviewFlow');

  cy.intercept('GET', `**/positions/${positionId}/candidates`, {
    fixture: 'candidates-by-position.json',
    delay: 150,
  }).as('getCandidates');
};

const setupPositionsListIntercept = () => {
  cy.intercept('GET', `${Cypress.env('apiUrl')}/positions`, {
    fixture: 'positions-list.json',
  }).as('getPositionsList');
};

/**
 * Simulates persistence: after PUT /candidates/3, subsequent GET candidates
 * returns Carlos in Technical Interview (for CP-013).
 */
const setupBoardWithPersistedMove = (positionId = Cypress.env('positionId')) => {
  const state = { carlosMoved: false };

  cy.intercept('GET', `**/positions/${positionId}/interviewflow`, {
    fixture: 'interview-flow.json',
  }).as('getInterviewFlow');

  cy.intercept('GET', `**/positions/${positionId}/candidates`, (req) => {
    const fixture = state.carlosMoved
      ? 'candidates-carlos-technical.json'
      : 'candidates-by-position.json';
    req.reply({ fixture, delay: 150 });
  }).as('getCandidates');

  cy.intercept('PUT', '**/candidates/3', (req) => {
    state.carlosMoved = true;
    req.reply({ statusCode: 200, fixture: 'update-candidate-stage.json' });
  }).as('updateCandidateStage');

  return state;
};

const setupUpdateCandidateIntercept = (candidateId) => {
  cy.intercept('PUT', `**/candidates/${candidateId}`, {
    statusCode: 200,
    fixture: 'update-candidate-stage.json',
  }).as('updateCandidateStage');
};

const setupUpdateCandidateInterceptFailure = (candidateId) => {
  cy.intercept('PUT', `**/candidates/${candidateId}`, {
    statusCode: 500,
    body: { message: 'Internal server error' },
  }).as('updateCandidateStage');
};

const setupNotFoundPositionIntercepts = (positionId = 99999) => {
  cy.intercept('GET', `**/positions/${positionId}/interviewflow`, {
    statusCode: 404,
    body: { message: 'Position not found' },
  }).as('getInterviewFlow');

  cy.intercept('GET', `**/positions/${positionId}/candidates`, {
    statusCode: 200,
    body: [],
  }).as('getCandidates');
};

const setupCandidateDetailIntercept = (candidateId) => {
  cy.intercept('GET', `**/candidates/${candidateId}`, {
    fixture: 'candidate-john-doe.json',
  }).as('getCandidateDetail');
};

const waitForBoardData = () => {
  cy.wait('@getInterviewFlow').its('response.statusCode').should('eq', 200);
  cy.wait('@getCandidates').its('response.statusCode').should('eq', 200);
};

const visitPositionBoard = (positionId = Cypress.env('positionId')) => {
  cy.visit(`/positions/${positionId}`);
  waitForBoardData();
  cy.get('[data-rbd-droppable-id]').should('have.length.at.least', 1);
};

module.exports = {
  loadStepIdsFromFixture,
  setupPositionBoardIntercepts,
  setupPositionsListIntercept,
  setupBoardWithPersistedMove,
  setupUpdateCandidateIntercept,
  setupUpdateCandidateInterceptFailure,
  setupNotFoundPositionIntercepts,
  setupCandidateDetailIntercept,
  waitForBoardData,
  visitPositionBoard,
};
