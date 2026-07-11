class PositionDetailsPage {
  static visit(positionId = Cypress.env('positionId')) {
    cy.visit(`/positions/${positionId}`);
    return this;
  }

  static waitForBoardLoaded() {
    cy.contains('Volver a Posiciones').should('be.visible');
    cy.get('h2').should('not.be.empty');
    cy.get('[data-rbd-droppable-id]').should('have.length.at.least', 1);
    return this;
  }

  static getTitle() {
    return cy.get('h2');
  }

  static getColumnHeaders() {
    return cy.get('.card-header');
  }

  static getColumnByName(columnName) {
    return cy.contains('.card-header', columnName).closest('.card');
  }

  static getCandidateCard(candidateName) {
    return cy.contains('.card-title', candidateName);
  }

  static assertColumnCount(expectedCount) {
    cy.get('[data-rbd-droppable-id]').should('have.length', expectedCount);
    return this;
  }

  static assertStagesInOrder(stageNames) {
    stageNames.forEach((name, index) => {
      cy.get('.card-header').eq(index).should('contain', name);
    });
    return this;
  }

  static assertCandidateInColumn(candidateName, columnName) {
    this.getColumnByName(columnName)
      .find('.card-title')
      .contains(candidateName)
      .should('be.visible');
    return this;
  }

  static assertCandidateNotInColumn(candidateName, columnName) {
    this.getColumnByName(columnName).within(() => {
      cy.contains('.card-title', candidateName).should('not.exist');
    });
    return this;
  }

  static clickBackToPositions() {
    cy.contains('Volver a Posiciones').click();
    return this;
  }

  static clickCandidate(candidateName) {
    this.getCandidateCard(candidateName).click();
    return this;
  }

  static assertRatingCount(candidateName, expectedCount) {
    this.getCandidateCard(candidateName)
      .closest('.card')
      .find('span[aria-label="rating"]')
      .should('have.length', expectedCount);
    return this;
  }

  static assertOffcanvasVisible() {
    cy.contains('Detalles del Candidato').should('be.visible');
    return this;
  }

  static assertOffcanvasShowsEmail(email) {
    cy.get('.offcanvas-body').contains(`Email: ${email}`).should('be.visible');
    return this;
  }
}

module.exports = { PositionDetailsPage };
