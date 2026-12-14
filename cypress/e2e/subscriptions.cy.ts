const netflix = { id: 'sub-netflix', name: 'Netflix', frequency: 'MONTHLY', renewal_date: '2026-11-15', start_period: '2026-11', end_period: null };
const gym = { id: 'sub-gym', name: 'Gimnasio', frequency: 'MONTHLY', renewal_date: '2026-11-03', start_period: '2026-11', end_period: '2026-12' };
const dominio = { id: 'sub-dom', name: 'Dominio', frequency: 'ANNUAL', renewal_date: '2026-11-15', start_period: '2026-11', end_period: null };
const prices = [
  { subscription_id: 'sub-netflix', effective_period: '2026-11', amount: 30000 },
  { subscription_id: 'sub-gym', effective_period: '2026-11', amount: 10000 },
  { subscription_id: 'sub-dom', effective_period: '2026-11', amount: 120000 },
];
const activas = () => cy.contains('h2', 'Activas en el período').nextAll('table').first();

describe('Subscriptions', () => {
  describe('charge date per period (defect 6)', () => {
    beforeEach(() => { cy.setup({ subscriptions: [netflix, dominio], subscription_prices: prices }); cy.visit('/subscriptions'); });

    it('in December 2026 a monthly one charges on 15/12, it does not stay in November', () => {
      activas().contains('tr', 'Netflix').should('contain', '15/12/2026').and('not.contain', '15/11/2026');
    });

    it('moving on to 2027 advances the date with the period', () => {
      cy.get('[aria-label="Mes siguiente"]').click();
      activas().contains('tr', 'Netflix').should('contain', '15/01/2027');
      cy.get('[aria-label="Mes siguiente"]').click();
      activas().contains('tr', 'Netflix').should('contain', '15/02/2027');
    });

    it('an annual one shows its next renewal', () => {
      activas().contains('tr', 'Dominio').should('contain', '15/11/2027');
    });
  });

  describe('deactivating (defect 5)', () => {
    it('an already deactivated subscription does not offer "Dar de baja" and shows until when it is charged', () => {
      cy.setup({ subscriptions: [netflix, gym], subscription_prices: prices });
      cy.visit('/subscriptions');
      activas().contains('tr', 'Gimnasio').should('contain', 'Se cobra hasta 2026-12').within(() => {
        cy.contains('button', 'Dar de baja').should('not.exist');
      });
      activas().contains('tr', 'Netflix').contains('button', 'Dar de baja');
    });

    it('after deactivating, the action disappears from that row', () => {
      cy.setup({ subscriptions: [netflix], subscription_prices: prices }).as('db');
      cy.visit('/subscriptions');
      activas().contains('tr', 'Netflix').contains('button', 'Dar de baja').click();
      activas().contains('tr', 'Netflix').should('contain', 'Se cobra hasta 2026-12');
      activas().contains('button', 'Dar de baja').should('not.exist');
      cy.backend().then((db) => expect(db.tables.subscriptions[0].end_period).to.eq('2026-12'));
    });

    it('it is excluded from later periods and can be reactivated', () => {
      cy.setup({ subscriptions: [netflix], subscription_prices: prices });
      cy.visit('/subscriptions');
      activas().contains('button', 'Dar de baja').click();
      cy.get('[aria-label="Mes siguiente"]').click();
      cy.contains('Sin suscripciones activas en este período.');
      cy.contains('h2', 'Historial de suscripciones').nextAll('table').first().contains('button', 'Reactivar').click();
      activas().contains('tr', 'Netflix').contains('button', 'Dar de baja');
    });
  });

  it('creates a subscription with its first price', () => {
    cy.setup().as('db');
    cy.visit('/subscriptions');
    cy.contains('label', 'Nombre').find('input').type('Spotify');
    cy.money('Monto').type('8500');
    cy.contains('label', 'Fecha de renovación').find('input').type('2026-12-20');
    cy.contains('label', 'Cobra desde').find('input').type('2026-12');
    cy.contains('button', 'Agregar suscripción').click();
    cy.contains('Suscripción creada.');
    activas().contains('tr', 'Spotify').should('contain', '8.500,00').and('contain', '20/12/2026');
    cy.backend().then((db) => expect(db.tables.subscription_prices).to.have.length(1));
  });

  it('validates the fields with specific messages', () => {
    cy.setup();
    cy.visit('/subscriptions');
    cy.contains('button', 'Agregar suscripción').click();
    cy.contains('El nombre es obligatorio.');
    cy.contains('El monto es obligatorio.');
    cy.contains('La fecha de renovación es obligatoria.');
  });
});
