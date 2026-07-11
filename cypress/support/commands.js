/**
 * Cancel an active keyboard drag without dropping (Escape key).
 */
Cypress.Commands.add('cancelKanbanDrag', { prevSubject: 'element' }, (subject) => {
  cy.wrap(subject)
    .focus()
    .type(' ', { force: true })
    .wait(100)
    .type('{esc}', { force: true });
});

/**
 * Keyboard drag — positive = right, negative = left.
 */
Cypress.Commands.add('dragKanbanCardByKeyboard', { prevSubject: 'element' }, (subject, arrowPresses = 1) => {
  const count = Math.abs(arrowPresses);
  const arrowKey = arrowPresses >= 0 ? '{rightarrow}' : '{leftarrow}';
  const keys = arrowKey.repeat(count);

  cy.wrap(subject)
    .focus()
    .type(' ', { force: true })
    .wait(100)
    .type(keys, { force: true })
    .wait(100)
    .type(' ', { force: true });
});

/**
 * Mouse drag via cypress-real-events (OS-level pointer) — preferred for react-beautiful-dnd.
 * Pattern: down → wiggle → wait (rbd 150ms activation) → move to target → up.
 */
Cypress.Commands.add('dragKanbanCardWithRealMouse', { prevSubject: 'element' }, (subject, targetSelector) => {
  cy.wrap(subject)
    .scrollIntoView()
    .realMouseDown({ button: 'left', position: 'center', scrollBehavior: 'center' })
    .realMouseMove(10, 0, { position: 'center' })
    .wait(200);

  cy.get(targetSelector)
    .first()
    .scrollIntoView()
    .realMouseMove(0, 0, { position: 'center', scrollBehavior: 'center' })
    .realMouseUp({ position: 'center', scrollBehavior: 'center' });
});

/**
 * Mouse drag via incremental synthetic events — fallback when real-events unavailable.
 */
Cypress.Commands.add('dragKanbanCardWithMouse', { prevSubject: 'element' }, (subject, targetSelector) => {
  const BUTTON_INDEX = 0;
  const SLOPPY_CLICK_THRESHOLD = 10;
  const MOVE_STEPS = 20;

  cy.wrap(subject).scrollIntoView();
  cy.get(targetSelector).first().scrollIntoView();

  cy.get(targetSelector)
    .first()
    .find('.card-body')
    .then(($dropZone) => {
      const drop = $dropZone[0].getBoundingClientRect();
      const drag = subject[0].getBoundingClientRect();
      const dragX = drag.x + drag.width / 2;
      const dragY = drag.y + drag.height / 2;
      const dropX = drop.x + drop.width / 2;
      const dropY = drop.y + drop.height / 2;

      const fireMouseMove = (clientX, clientY) => {
        cy.get('body').trigger('mousemove', {
          button: BUTTON_INDEX,
          clientX,
          clientY,
          force: true,
        });
      };

      cy.wrap(subject)
        .trigger('mousedown', { button: BUTTON_INDEX, clientX: dragX, clientY: dragY, force: true })
        .wait(150);

      fireMouseMove(dragX + SLOPPY_CLICK_THRESHOLD, dragY);
      cy.wait(200);

      cy.wrap(Cypress._.range(1, MOVE_STEPS + 1)).each((step) => {
        const ratio = step / MOVE_STEPS;
        const x = dragX + (dropX - dragX) * ratio;
        const y = dragY + (dropY - dragY) * ratio;
        fireMouseMove(x, y);
      });

      cy.get('body').trigger('mouseup', {
        button: BUTTON_INDEX,
        clientX: dropX,
        clientY: dropY,
        force: true,
      });
    });
});

/**
 * Mouse drag via @4tw/cypress-drag-drop plugin (HTML5 DnD).
 */
Cypress.Commands.add('dragKanbanCardWithPlugin', { prevSubject: 'element' }, (subject, targetSelector) => {
  cy.wrap(subject).drag(targetSelector, { force: true });
});
