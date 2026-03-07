class RegisterPage {
  get emailInput() { return cy.get('#reg_email') }
  get passwordInput() { return cy.get('#reg_password') }
  get registerButton() { return cy.get('[name="register"]') }
  get errorMessage() { return cy.get('.woocommerce-error li') }
  get dashboardGreeting() { return cy.get('.woocommerce-MyAccount-content p').first() }

  navigate() { cy.visit('/minha-conta/') }
  fillEmail(email) { this.emailInput.clear().type(email) }
  fillPassword(password) { this.passwordInput.clear().type(password) }
  submit() { this.registerButton.click() }
  register(email, password) { this.fillEmail(email); this.fillPassword(password); this.submit() }
}
export default new RegisterPage()