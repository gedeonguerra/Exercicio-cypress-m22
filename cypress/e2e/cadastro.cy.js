// cypress/e2e/cadastro.cy.js
// Suite 1: Fluxo de criação de conta — utilizando Page Objects

import RegisterPage from '../pages/RegisterPage'
import LoginPage from '../pages/LoginPage'

// Gera e-mail único para evitar conflito de usuário já cadastrado
const timestamp = Date.now()
const uniqueEmail = `testuser_${timestamp}@teste.com`
const validPassword = 'Senha@12345'

describe('Fluxo de Criação de Conta', () => {

  describe('Registro de novo usuário', () => {

    it('Deve exibir o formulário de registro corretamente', () => {
      RegisterPage.navigate()
      RegisterPage.emailInput.should('be.visible')
      RegisterPage.passwordInput.should('be.visible')
      RegisterPage.registerButton.should('be.visible')
    })

    it('Deve exibir erro ao tentar registrar sem preencher os campos', () => {
      RegisterPage.navigate()
      RegisterPage.submit()
      cy.get('.woocommerce-error').should('be.visible')
    })

    it('Deve exibir erro ao tentar registrar com e-mail inválido', () => {
      RegisterPage.navigate()
      RegisterPage.fillEmail('emailinvalido')
      RegisterPage.fillPassword(validPassword)
      RegisterPage.submit()
      RegisterPage.emailInput.then(($el) => {
        expect($el[0].validationMessage).to.not.be.empty
      })
    })

    it('Deve criar uma conta com dados válidos e redirecionar para a dashboard', () => {
      RegisterPage.navigate()
      RegisterPage.register(uniqueEmail, validPassword)
      // Após cadastro com sucesso, WooCommerce redireciona para minha-conta
      cy.url().should('include', '/minha-conta')
      RegisterPage.dashboardGreeting.should('be.visible')
    })

    it('Deve exibir erro ao tentar registrar com e-mail já cadastrado', () => {
      // Tenta cadastrar o mesmo e-mail novamente
      RegisterPage.navigate()
      RegisterPage.register(uniqueEmail, validPassword)
      RegisterPage.errorMessage.should('be.visible')
    })

  })

  describe('Login de usuário existente', () => {

    it('Deve exibir o formulário de login corretamente', () => {
      LoginPage.navigate()
      LoginPage.usernameInput.should('be.visible')
      LoginPage.passwordInput.should('be.visible')
      LoginPage.loginButton.should('be.visible')
    })

    it('Deve exibir erro ao tentar logar com credenciais inválidas', () => {
      LoginPage.navigate()
      LoginPage.login('usuario_inexistente@teste.com', 'senhaerrada')
      LoginPage.errorMessage.should('be.visible')
    })

    it('Deve logar com sucesso com credenciais válidas', () => {
      LoginPage.navigate()
      LoginPage.login(uniqueEmail, validPassword)
      cy.url().should('include', '/minha-conta')
      LoginPage.myAccountTitle.should('be.visible')
    })

    it('Deve fazer logout com sucesso', () => {
      // Login primeiro
      LoginPage.navigate()
      LoginPage.login(uniqueEmail, validPassword)
      cy.url().should('include', '/minha-conta')
      // Logout
      LoginPage.logoutLink.click()
      cy.url().should('include', '/minha-conta')
      LoginPage.loginButton.should('be.visible')
    })

  })

})
