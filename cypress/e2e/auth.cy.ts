describe('Authentication (1.1-1.5)', () => {
  it('without a session, a protected route redirects to login', () => {
    cy.setup({}, { loggedIn: false });
    cy.visit('/dashboard');
    cy.location('pathname').should('eq', '/login');
  });

  it('valid credentials lead to the dashboard', () => {
    cy.setup({}, { loggedIn: false });
    cy.visit('/login');
    cy.get('input[type=email]').type('tester@example.com');
    cy.get('input[type=password]').type('secreto123');
    cy.contains('button', 'Iniciar sesión').click();
    cy.location('pathname').should('eq', '/dashboard');
    cy.contains('h1', 'Dashboard');
  });

  it('invalid credentials show the error and do not sign in', () => {
    cy.setup({}, { loggedIn: false });
    cy.visit('/login');
    cy.get('input[type=email]').type('tester@example.com');
    cy.get('input[type=password]').type('incorrecta');
    cy.contains('button', 'Iniciar sesión').click();
    cy.get('[role=alert]').should('contain', 'Email o contraseña incorrectos.');
    cy.location('pathname').should('eq', '/login');
  });

  it('an empty form is not submitted and flags the fields', () => {
    cy.setup({}, { loggedIn: false });
    cy.visit('/login');
    cy.contains('button', 'Iniciar sesión').click();
    cy.contains('Ingresá un email válido.');
    cy.contains('La contraseña es obligatoria.');
  });

  it('signing out returns to login', () => {
    cy.setup();
    cy.visit('/dashboard');
    cy.contains('button', 'Cerrar sesión').click();
    cy.location('pathname').should('eq', '/login');
  });
});
