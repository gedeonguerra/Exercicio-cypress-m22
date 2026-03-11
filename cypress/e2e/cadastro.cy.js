
import RegisterPage from '../pages/RegisterPage'
import LoginPage from '../pages/LoginPage'

// E-mail único gerado dinamicamente para evitar conflito
const uniqueEmail = `testuser_${Date.now()}@teste.com`

describe('Fluxo de Criação de Conta', () => {

  // Carrega os dados de usuário do fixture de forma dinâmica
  let usuario
  before(() => {
    cy.fixture('usuarios').then((dados) => {
      usuario = dados.valido
    })
  })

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
      cy.fixture('usuarios').then(({ invalido }) => {
        RegisterPage.navigate()
        RegisterPage.fillEmail(invalido.email)
        RegisterPage.fillPassword(invalido.password)
        RegisterPage.submit()
        RegisterPage.emailInput.then(($el) => {
          expect($el[0].validationMessage).to.not.be.empty
        })
      })
    })

    it('Deve criar uma conta com dados válidos e redirecionar para a dashboard', () => {
      RegisterPage.navigate()
      RegisterPage.register(uniqueEmail, usuario.password)
      cy.url().should('include', '/minha-conta')
      RegisterPage.dashboardGreeting.should('be.visible')
    })

    it('Deve exibir erro ao tentar registrar com e-mail já cadastrado', () => {
      RegisterPage.navigate()
      RegisterPage.register(uniqueEmail, usuario.password)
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
      cy.fixture('usuarios').then(({ inexistente }) => {
        LoginPage.navigate()
        LoginPage.login(inexistente.email, inexistente.password)
        LoginPage.errorMessage.should('be.visible')
      })
    })

    it('Deve logar com sucesso com credenciais válidas', () => {
      LoginPage.navigate()
      LoginPage.login(uniqueEmail, usuario.password)
      cy.url().should('include', '/minha-conta')
      LoginPage.myAccountTitle.should('be.visible')
    })

    it('Deve fazer logout com sucesso', () => {
      LoginPage.navigate()
      LoginPage.login(uniqueEmail, usuario.password)
      cy.url().should('include', '/minha-conta')
      LoginPage.logoutLink.click()
      cy.url().should('include', '/minha-conta')
      LoginPage.loginButton.should('be.visible')
    })

  })

})