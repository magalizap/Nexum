describe('Budget (6.1-6.4)', () => {
  beforeEach(() => { cy.setup().as('db'); cy.visit('/budget'); });

  it('fields start empty with a placeholder', () => {
    cy.money('Presupuesto de gastos').should('have.value', '').and('have.attr', 'placeholder', '0,00');
    cy.money('Asignación para inversión').should('have.value', '');
  });

  it('validates with specific messages', () => {
    cy.contains('button', 'Guardar').click();
    cy.contains('El presupuesto es obligatorio.');
    cy.contains('La inversión es obligatoria.');
  });

  it('saves and records the change in the history', () => {
    cy.money('Presupuesto de gastos').type('300000');
    cy.money('Asignación para inversión').type('150000');
    cy.contains('button', 'Guardar').click();
    cy.contains('Presupuesto guardado.');
    cy.contains('tbody tr', '2026-12').should('contain', '300.000,00').and('contain', '150.000,00');
  });
});
