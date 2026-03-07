// cypress/support/commands.js

Cypress.Commands.add('adicionarAoCarrinho', (productUrl) => {
  cy.visit(productUrl)

  // Seleciona variações pelo select oculto (mais confiável no WooCommerce)
  cy.get('select[name="attribute_size"]').select('XS', { force: true })
  cy.get('select[name="attribute_color"]').select('Blue', { force: true })

  cy.wait(500)

  cy.get('.single_add_to_cart_button').click({ force: true })

  cy.wait(1000)

  cy.visit('/carrinho/')
  cy.get('.cart_item').should('have.length.greaterThan', 0)
})

Cypress.Commands.add('limparCarrinho', () => {
  cy.visit('/carrinho/')
  cy.get('body').then(($body) => {
    if ($body.find('.remove').length > 0) {
      cy.get('.remove').each(($btn) => {
        cy.wrap($btn).click({ force: true })
        cy.wait(500)
      })
    }
  })
})

Cypress.Commands.add('verificarItemNoCarrinho', (nomeItem) => {
  cy.visit('/carrinho/')
  cy.get('.cart_item .product-name').should('contain', nomeItem)
})

Cypress.Commands.add('preencherCheckout', (dados) => {
  cy.visit('/checkout/')
  cy.get('#billing_first_name').clear().type(dados.firstName)
  cy.get('#billing_last_name').clear().type(dados.lastName)
  cy.get('#billing_address_1').clear().type(dados.address)
  cy.get('#billing_city').clear().type(dados.city)
  cy.get('#billing_postcode').clear().type(dados.postcode)
  cy.get('#billing_phone').clear().type(dados.phone)
  cy.get('#billing_email').clear().type(dados.email)

  cy.get('body').then(($body) => {
    if ($body.find('#billing_state').length > 0) {
      const $el = $body.find('#billing_state')
      if ($el.is('select')) {
        cy.get('#billing_state').select(dados.state || 'SP', { force: true })
      }
    }
  })
})