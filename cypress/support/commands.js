
// ─── Cookie obrigatório para a versão v2 da API ──────────────────────────────
Cypress.Commands.add('setCookieV2', () => {
  cy.setCookie('ebacStoreVersion', 'v2')
})

// ─── Pegar userId temporário da aplicação ────────────────────────────────────
Cypress.Commands.add('getTempUserId', () => {
  return cy.request('GET', '/public/getTempUserId').then((res) => {
    return res.body.userId ?? res.body._id ?? res.body
  })
})

// ─── Preencher formulário de checkout (WooCommerce) ──────────────────────────
Cypress.Commands.add('preencherCheckout', (dados) => {
  cy.setCookieV2()
  cy.visit('/checkout/')
  cy.get('#billing_first_name').clear().type(dados.firstName)
  cy.get('#billing_last_name').clear().type(dados.lastName)
  cy.get('#billing_address_1').clear().type(dados.address)
  cy.get('#billing_city').clear().type(dados.city)
  cy.get('#billing_postcode').clear().type(dados.postcode)
  cy.get('#billing_phone').clear().type(dados.phone)
  cy.get('#billing_email').clear().type(dados.email)
})