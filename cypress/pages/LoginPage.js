class LoginPage {
  get usernameInput() { return cy.get('#username') }
  get passwordInput() { return cy.get('#password') }
  get loginButton() { return cy.get('[name="login"]') }
  get errorMessage() { return cy.get('.woocommerce-error li') }
  get myAccountTitle() { return cy.get('.woocommerce-MyAccount-content') }
  get logoutLink() { return cy.get('.woocommerce-MyAccount-navigation a[href*="logout"]') }

  navigate() { cy.visit('/minha-conta/') }
  fillUsername(username) { this.usernameInput.clear().type(username) }
  fillPassword(password) { this.passwordInput.clear().type(password) }
  submit() { this.loginButton.click() }
  login(username, password) { this.fillUsername(username); this.fillPassword(password); this.submit() }
}
export default new LoginPage()