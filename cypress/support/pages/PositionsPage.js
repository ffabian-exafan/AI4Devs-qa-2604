class PositionsPage {
  static visit() {
    cy.visit('/positions');
    return this;
  }

  static waitForPositionsLoaded() {
    cy.wait('@getPositionsList').its('response.statusCode').should('eq', 200);
    return this;
  }

  static assertLoaded() {
    cy.contains('h2', 'Posiciones').should('be.visible');
    return this;
  }

  static clickVerProceso(index = 0) {
    cy.contains('button', 'Ver proceso').eq(index).click();
    return this;
  }
}

module.exports = { PositionsPage };
