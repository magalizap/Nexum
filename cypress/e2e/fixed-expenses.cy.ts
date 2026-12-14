const seguro = { category: 'INSURANCE', amount: 45000, payment_date: '2026-12-10', period: '2026-12' };

describe('Fixed expenses', () => {
  it('the form only asks for category, amount and payment date (defect 4)', () => {
    cy.setup();
    cy.visit('/expenses');
    cy.get('form').first().find('select, input').should('have.length', 3);
    cy.get('form').first().should('not.contain', 'Nombre');
  });

  it('creates a fixed expense and adds it to the period total', () => {
    cy.setup().as('db');
    cy.visit('/expenses');
    cy.contains('label', 'Categoría').find('select').select('Préstamo hipotecario');
    cy.money('Monto').type('250000');
    cy.contains('label', 'Fecha de pago').find('input').type('2026-12-15');
    cy.contains('button', 'Guardar').click();
    cy.contains('Gasto fijo guardado.');
    cy.contains('tbody tr', 'Préstamo hipotecario').should('contain', '250.000,00');
    cy.contains('p', 'Total del período').should('contain', '250.000,00');
    cy.backend().then((db) => expect(db.tables.fixed_expenses[0]).not.to.have.property('name'));
  });

  it('validates amount and date with specific messages', () => {
    cy.setup();
    cy.visit('/expenses');
    cy.contains('button', 'Guardar').click();
    cy.contains('El monto es obligatorio.');
    cy.contains('La fecha de pago es obligatoria.');
  });

  it('deletes a fixed expense with confirmation (defect 1)', () => {
    cy.setup({ fixed_expenses: [seguro] }).as('db');
    cy.visit('/expenses');
    cy.contains('tbody tr', 'Seguro').contains('button', 'Eliminar').click();
    cy.contains('button', 'Sí, eliminar').click();
    cy.contains('Gasto fijo eliminado.');
    cy.contains('Sin gastos fijos.');
    cy.backend().then((db) => expect(db.tables.fixed_expenses).to.have.length(0));
  });
});
