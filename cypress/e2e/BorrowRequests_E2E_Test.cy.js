
describe('ToolShare - Borrow Requests E2E Test', () => {
  const baseUrl = 'https://comp229project-29xf.onrender.com';

  // Use future dates so the test remains valid.
  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const futureDate = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return formatDate(date);
  };

  it('should sign in, create, view and update a borrow request', () => {
    const email = 'hello@icloud.com';
    const password = 'Hello12345';

    cy.viewport(1280, 900);

    // STEP 1: Sign in
    cy.visit(`${baseUrl}/signin`);

    cy.get('input[type="email"]')
      .clear()
      .type(email);

    cy.get('input[type="password"]')
      .clear()
      .type(password, { log: false });

    cy.contains('button', 'Sign In').click();

    // Confirm authentication succeeded
    cy.contains('Sign Out').should('be.visible');

    // STEP 2: Browse available tools
    cy.contains('a', 'Browse Tools').click();

    cy.contains('h1, h2', 'Tool Library').should('be.visible');

    // STEP 3: Request an available tool
    cy.contains('button', 'Request Tool')
      .filter(':not(:disabled)')
      .first()
      .click();

    cy.contains('Request to Borrow').should('be.visible');

    // STEP 4: Select borrowing dates
    const startDate = futureDate(14);
    const endDate = futureDate(16);

    cy.get('input[type="date"]')
      .eq(0)
      .clear()
      .type(startDate);

    cy.get('input[type="date"]')
      .eq(1)
      .clear()
      .type(endDate);

    // STEP 5: Submit the request
    cy.contains('button', 'Submit Borrow Request').click();

    // STEP 6: View submitted request
    cy.contains('a', 'My Borrow Requests').click();

    cy.contains('h1, h2', 'My Borrow Requests')
      .should('be.visible');

    cy.contains(/pending/i, { timeout: 10000 }).should('be.visible');

    cy.screenshot('BorrowRequests-Created');

    // STEP 7: View request details
    cy.contains('button', 'View Details')
      .first()
      .click();

    cy.contains('Request Details')
      .should('be.visible');

    cy.screenshot('BorrowRequests-Details');

    // STEP 8: Edit borrowing dates
    cy.contains('button', 'Edit Dates')
      .first()
      .click();

    cy.contains('Update Borrowing Dates')
      .should('be.visible');

    const updatedStart = futureDate(17);
    const updatedEnd = futureDate(19);

    cy.get('input[type="date"]')
      .eq(0)
      .clear()
      .type(updatedStart);

    cy.get('input[type="date"]')
      .eq(1)
      .clear()
      .type(updatedEnd);

    cy.contains('button', 'Save Changes').click();

    // STEP 9: Verify update
    cy.contains('Borrow request updated successfully')
      .should('be.visible');

    cy.screenshot('BorrowRequests-Updated');
  });
});

