const seed = {
  incomes: [
    { type: 'SALARY', amount: 1000000, date: '2026-12-05', period: '2026-12' },
    { type: 'RENT', amount: 300000, date: '2026-12-06', period: '2026-12' },
  ],
  fixed_expenses: [{ category: 'INSURANCE', amount: 200000, payment_date: '2026-12-10', period: '2026-12' }],
  subscriptions: [{ id: 's1', name: 'Netflix', frequency: 'MONTHLY', renewal_date: '2026-11-15', start_period: '2026-11', end_period: null }],
  subscription_prices: [{ subscription_id: 's1', effective_period: '2026-11', amount: 30000 }],
  budgets: [{ period: '2026-12', monthly_spending_budget: 300000, investment_allocation: 150000 }],
};
const tile = (title: string) => cy.contains('.tile', title);

describe('Dashboard (7.1-7.7)', () => {
  it('consolidates totals, the tithe (salary only) and the remaining balance', () => {
    cy.setup(seed);
    cy.visit('/dashboard');
    tile('Ingresos').should('contain', '1.300.000,00');
    tile('Gastos fijos').should('contain', '200.000,00');
    tile('Suscripciones').should('contain', '30.000,00');
    tile('Diezmo').should('contain', '100.000,00');
    tile('Presupuesto mensual').should('contain', '300.000,00');
    tile('Inversión').should('contain', '150.000,00');
    tile('Balance restante').should('contain', '520.000,00');
  });

  it('a month with no data shows everything at zero', () => {
    cy.setup(seed);
    cy.visit('/dashboard');
    cy.get('[aria-label="Mes siguiente"]').click();
    tile('Ingresos').should('contain', '0,00');
    tile('Balance restante').should('contain', '0,00');
  });

  it('draws the income vs. expenses chart', () => {
    cy.setup(seed);
    cy.visit('/dashboard');
    cy.get('app-trend-chart svg rect.bar-in').should('have.length.at.least', 1);
  });

  it('card values stay centered and inside their card, even with large amounts (UX 2)', () => {
    cy.setup({ incomes: [{ type: 'SALARY', amount: 123456789.5, date: '2026-12-05', period: '2026-12' }] });
    cy.visit('/dashboard');
    cy.get('.tile').each(($t) => {
      expect(getComputedStyle($t[0]).textAlign).to.eq('center');
      const card = $t[0].getBoundingClientRect();
      const value = $t.find('.value')[0].getBoundingClientRect();
      expect(value.left, 'valor dentro de la tarjeta (izq.)').to.be.at.least(card.left);
      expect(value.right, 'valor dentro de la tarjeta (der.)').to.be.at.most(card.right);
      expect(Math.abs(value.left + value.width / 2 - (card.left + card.width / 2)), 'centrado').to.be.lessThan(3);
    });
  });
});
