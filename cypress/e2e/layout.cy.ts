/** Spacing between headings and content (UX 1). */
const gapBetween = (a: string, b: string) =>
  cy.get(a).first().then(($a) => cy.get(b).first().then(($b) => $b[0].getBoundingClientRect().top - $a[0].getBoundingClientRect().bottom));

describe('Heading spacing', () => {
  beforeEach(() => cy.setup());

  for (const [route, heading] of [['/income', 'Ingresos'], ['/expenses', 'Gastos fijos'], ['/subscriptions', 'Suscripciones'], ['/budget', 'Presupuesto']]) {
    it(`${heading}: the heading is not stuck to the form`, () => {
      cy.visit(route);
      cy.contains('h1', heading);
      gapBetween('h1', 'form').should('be.at.least', 16);
    });
  }

  it('Income: the "Historial" subheading has room above and below', () => {
    cy.visit('/income');
    cy.contains('h2', 'Historial').then(($h) => {
      const prev = $h[0].previousElementSibling!.getBoundingClientRect();
      const next = $h[0].nextElementSibling!.getBoundingClientRect();
      const r = $h[0].getBoundingClientRect();
      expect(r.top - prev.bottom, 'above').to.be.at.least(24);
      expect(next.top - r.bottom, 'below').to.be.at.least(12);
    });
  });

  it('Budget: the period selector is not stuck to the heading', () => {
    cy.visit('/budget');
    gapBetween('h1', 'app-period-selector').should('be.at.least', 16);
  });
});
