const CARLOS = {
  name: 'Carlos García',
  draggableId: '3',
  applicationId: 4,
  fromColumn: 'Initial Screening',
  fromDroppable: '0',
  toColumn: 'Technical Interview',
  toDroppable: '1',
  managerColumn: 'Manager Interview',
  managerDroppable: '2',
};

const JOHN = {
  name: 'John Doe',
  draggableId: '1',
  applicationId: 1,
  fromColumn: 'Technical Interview',
  fromDroppable: '1',
  toColumn: 'Initial Screening',
  toDroppable: '0',
};

const droppableSelector = (index) => `[data-rbd-droppable-id="${index}"]`;
const draggableSelector = (id) => `[data-rbd-draggable-id="${id}"]`;

const dragCandidateBetweenColumns = (draggableId, fromDroppableIndex, toDroppableIndex) => {
  const arrowPresses = Number(toDroppableIndex) - Number(fromDroppableIndex);
  cy.get(draggableSelector(draggableId)).dragKanbanCardByKeyboard(arrowPresses);
};

/**
 * Drag with mouse — real OS pointer events (primary); synthetic coords as fallback.
 */
const dragCandidateBetweenColumnsWithMouse = (draggableId, toDroppableIndex) => {
  const draggable = draggableSelector(draggableId);
  const droppable = droppableSelector(toDroppableIndex);

  if (Cypress.isBrowser('firefox')) {
    cy.get(draggable).dragKanbanCardWithMouse(droppable);
    return;
  }

  cy.get(draggable).dragKanbanCardWithRealMouse(droppable);
};

const dragCarlosToTechnicalInterview = () => {
  dragCandidateBetweenColumns(CARLOS.draggableId, CARLOS.fromDroppable, CARLOS.toDroppable);
};

const dragCarlosToTechnicalInterviewWithMouse = () => {
  dragCandidateBetweenColumnsWithMouse(CARLOS.draggableId, CARLOS.toDroppable);
};

const dragCarlosToManagerInterview = () => {
  dragCandidateBetweenColumns(CARLOS.draggableId, CARLOS.fromDroppable, CARLOS.managerDroppable);
};

const dragJohnToInitialScreening = () => {
  dragCandidateBetweenColumns(JOHN.draggableId, JOHN.fromDroppable, JOHN.toDroppable);
};

const countCandidateCards = (candidateName) => {
  return cy.get('.card-title').filter(`:contains("${candidateName}")`);
};

const cancelCandidateDrag = (draggableId) => {
  cy.get(draggableSelector(draggableId)).cancelKanbanDrag();
};

module.exports = {
  CARLOS,
  JOHN,
  dragCandidateBetweenColumns,
  dragCandidateBetweenColumnsWithMouse,
  dragCarlosToTechnicalInterview,
  dragCarlosToTechnicalInterviewWithMouse,
  dragCarlosToManagerInterview,
  dragJohnToInitialScreening,
  countCandidateCards,
  cancelCandidateDrag,
};
