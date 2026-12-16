const salary = { type: 'SALARY', amount: 1000000, date: '2026-12-05', period: '2026-12', description: 'Sueldo' };

describe('Income', () => {
  describe('amount fields (defects 2 and 3)', () => {
    beforeEach(() => { cy.setup(); cy.visit('/income'); });

    it('start empty and show the placeholder, with no 0 to delete', () => {
      cy.money('Monto').should('have.value', '').and('have.attr', 'placeholder', '0,00');
    });

    it('block letters and symbols', () => {
      cy.money('Monto').type('abc-$%x');
      cy.money('Monto').should('have.value', '');
      cy.money('Monto').type('12a3b');
      cy.money('Monto').should('have.value', '123');
    });

    it('accept a single decimal comma', () => {
      cy.money('Monto').type('1,5,5');
      cy.money('Monto').should('have.value', '1,55');
    });

    it('show the 2.490.000,00 format on blur', () => {
      cy.money('Monto').type('2490000').blur();
      cy.money('Monto').should('have.value', '2.490.000,00');
    });

    it('select the whole value on focus, to replace it without deleting', () => {
      cy.money('Monto').type('1500').blur();
      cy.money('Monto').focus().then(($i) => {
        const input = $i[0] as HTMLInputElement;
        expect(input.selectionStart).to.eq(0);
        expect(input.selectionEnd).to.eq(input.value.length);
      });
    });

    it('shows a specific message per field', () => {
      cy.contains('button', 'Guardar').click();
      cy.contains('El monto es obligatorio.');
      cy.contains('La fecha es obligatoria.');
      cy.money('Monto').type('0').blur();
      cy.contains('El monto debe ser mayor que 0.');
    });
  });

  it('creates an income and lists it with its total', () => {
    cy.setup().as('db');
    cy.visit('/income');
    cy.contains('label', 'Tipo').find('select').select('Alquiler');
    cy.money('Monto').type('300000');
    cy.contains('label', 'Fecha').find('input').type('2026-12-11');
    cy.contains('button', 'Guardar').click();
    cy.contains('Ingreso guardado.');
    cy.contains('tbody tr', 'Alquiler').should('contain', '300.000,00').and('contain', '2026-12-11');
    cy.contains('p', 'Total del período').should('contain', '300.000,00');
    cy.backend().then((db) => expect(db.tables.incomes).to.have.length(1));
  });

  it('creates an aguinaldo and lists it with its own label', () => {
    cy.setup().as('db');
    cy.visit('/income');
    cy.contains('label', 'Tipo').find('select').select('Aguinaldo');
    cy.money('Monto').type('500000');
    cy.contains('label', 'Fecha').find('input').type('2026-12-15');
    cy.contains('button', 'Guardar').click();
    cy.contains('Ingreso guardado.');
    cy.contains('tbody tr', 'Aguinaldo').should('contain', '500.000,00');
    cy.backend().then((db) => expect(db.tables.incomes[0].type).to.eq('THIRTEENTH_SALARY'));
  });

  describe('no start date', () => {
    it('the date field has no minimum and allows entering an earlier month', () => {
      cy.setup().as('db');
      cy.visit('/income');
      cy.contains('label', 'Fecha').find('input').should('not.have.attr', 'min');
      cy.money('Monto').type('2490000');
      cy.contains('label', 'Fecha').find('input').type('2026-11-11');
      cy.contains('button', 'Guardar').click();
      cy.contains('Ingreso guardado.');
      cy.backend().then((db) => expect(db.tables.incomes[0].period).to.eq('2026-11'));
    });

    it('the period selector navigates backwards with no limit', () => {
      cy.setup();
      cy.visit('/income');
      for (let i = 0; i < 14; i++) cy.get('[aria-label="Mes anterior"]').first().click();
      cy.get('input[aria-label="Período"]').first().should('have.value', '2025-10');
    });
  });

  it('edits a saved income', () => {
    cy.setup({ incomes: [salary] }).as('db');
    cy.visit('/income');
    cy.contains('tbody tr', 'Sueldo').contains('button', 'Editar').click();
    cy.money('Monto').should('have.value', '1.000.000,00');
    cy.money('Monto').type('1200000').blur();
    cy.contains('button', 'Actualizar').click();
    cy.contains('tbody tr', 'Sueldo').should('contain', '1.200.000,00');
  });

  describe('delete (defect 1)', () => {
    beforeEach(() => { cy.setup({ incomes: [salary] }).as('db'); cy.visit('/income'); });

    it('asks for confirmation and keeps the income when cancelled', () => {
      cy.contains('tbody tr', 'Sueldo').contains('button', 'Eliminar').click();
      cy.contains('¿Eliminar?');
      cy.contains('button', 'No').click();
      cy.contains('tbody tr', 'Sueldo');
      cy.backend().then((db) => expect(db.tables.incomes).to.have.length(1));
    });

    it('deletes the income when confirmed', () => {
      cy.contains('tbody tr', 'Sueldo').contains('button', 'Eliminar').click();
      cy.contains('button', 'Sí, eliminar').click();
      cy.contains('Ingreso eliminado.');
      cy.contains('Sin ingresos.');
      cy.backend().then((db) => expect(db.tables.incomes).to.have.length(0));
    });
  });

  describe('"Ver todo el historial" checkbox (UX 3)', () => {
    beforeEach(() => { cy.setup({ incomes: [salary] }); cy.visit('/income'); });

    it('the clickable area is only the checkbox and its text, not the full width', () => {
      cy.get('label.check').invoke('outerWidth').should('be.lt', 260);
    });

    it('a click far from the checkbox does not toggle it', () => {
      cy.get('label.check').then(($l) => {
        const r = $l[0].getBoundingClientRect();
        cy.get('body').click(r.right + 250, r.top + r.height / 2);
      });
      cy.get('label.check input').should('not.be.checked');
    });

    it('a click on the text toggles it', () => {
      cy.contains('label.check', 'Ver todo el historial').click();
      cy.get('label.check input').should('be.checked');
    });
  });
});
