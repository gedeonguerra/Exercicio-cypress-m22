// cypress/e2e/checkout.cy.js
// Suite 2: Fluxo de Checkout (carrinho de compras) — utilizando App Actions

const PRODUTO_URL = '/product/eos-v-neck-hoodie/'
const PRODUTO_NOME = 'Eos V-Neck Hoodie'

const dadosCliente = {
  firstName: 'João',
  lastName: 'Silva',
  address: 'Rua das Flores, 123',
  city: 'São Paulo',
  state: 'SP',
  postcode: '01310-100',
  phone: '11999990000',
  email: 'joao.silva@teste.com',
}

describe('Fluxo de Checkout (Carrinho de Compras)', () => {

  beforeEach(() => {
    // Garante que o carrinho começa limpo antes de cada teste
    cy.limparCarrinho()
  })

  describe('Carrinho de Compras', () => {

    it('Deve exibir o carrinho vazio quando nenhum produto foi adicionado', () => {
      cy.visit('/carrinho/')
      cy.get('.cart-empty, .woocommerce-info').should('be.visible')
    })

    it('Deve adicionar um produto ao carrinho com sucesso', () => {
      cy.adicionarAoCarrinho(PRODUTO_URL)
      cy.verificarItemNoCarrinho(PRODUTO_NOME)
    })

    it('Deve exibir o subtotal corretamente após adicionar um produto', () => {
      cy.adicionarAoCarrinho(PRODUTO_URL)
      cy.visit('/carrinho/')
      cy.get('.cart-subtotal .woocommerce-Price-amount').should('be.visible')
      cy.get('.cart-subtotal .woocommerce-Price-amount').invoke('text').should('not.be.empty')
    })

    it('Deve remover um produto do carrinho', () => {
      cy.adicionarAoCarrinho(PRODUTO_URL)
      cy.visit('/carrinho/')
      cy.get('.remove').first().click({ force: true })
      cy.get('.cart-empty, .woocommerce-info').should('be.visible')
    })

    it('Deve atualizar a quantidade de um produto no carrinho', () => {
      cy.adicionarAoCarrinho(PRODUTO_URL)
      cy.visit('/carrinho/')
      cy.get('.qty').clear().type('2')
      cy.get('[name="update_cart"]').click()
      cy.get('.cart-subtotal').should('be.visible')
    })

  })

  describe('Página de Checkout', () => {

    beforeEach(() => {
      // Adiciona produto antes de cada teste de checkout
      cy.adicionarAoCarrinho(PRODUTO_URL)
    })

    it('Deve acessar a página de checkout a partir do carrinho', () => {
      cy.visit('/carrinho/')
      cy.get('.checkout-button').click()
      cy.url().should('include', '/checkout')
      cy.get('#billing_first_name').should('be.visible')
    })

    it('Deve exibir os campos obrigatórios no formulário de checkout', () => {
      cy.visit('/checkout/')
      cy.get('#billing_first_name').should('be.visible')
      cy.get('#billing_last_name').should('be.visible')
      cy.get('#billing_address_1').should('be.visible')
      cy.get('#billing_city').should('be.visible')
      cy.get('#billing_postcode').should('be.visible')
      cy.get('#billing_phone').should('be.visible')
      cy.get('#billing_email').should('be.visible')
    })

    it('Deve exibir erro ao tentar finalizar compra sem preencher os campos obrigatórios', () => {
      cy.visit('/checkout/')
      cy.get('#place_order').click()
      cy.get('.woocommerce-error, .woocommerce-invalid').should('be.visible')
    })

    it('Deve preencher corretamente o formulário de checkout usando App Action', () => {
      cy.preencherCheckout(dadosCliente)
      cy.get('#billing_first_name').should('have.value', dadosCliente.firstName)
      cy.get('#billing_last_name').should('have.value', dadosCliente.lastName)
      cy.get('#billing_email').should('have.value', dadosCliente.email)
    })

    it('Deve exibir o resumo do pedido corretamente no checkout', () => {
      cy.preencherCheckout(dadosCliente)
      cy.get('.woocommerce-checkout-review-order').should('be.visible')
      cy.get('.order-total .woocommerce-Price-amount').should('be.visible')
      cy.get('.cart_item').should('contain', PRODUTO_NOME)
    })

    it('Deve selecionar o método de pagamento "Cheque"', () => {
      cy.preencherCheckout(dadosCliente)
      cy.get('#payment_method_cheque').check({ force: true })
      cy.get('#payment_method_cheque').should('be.checked')
    })

    it('Deve finalizar o pedido e exibir confirmação', () => {
      cy.preencherCheckout(dadosCliente)
      cy.get('#payment_method_cheque').check({ force: true })
      // Aceita os termos e condições
      cy.get('#terms').check({ force: true })
      cy.get('#place_order').click()
      cy.url().should('include', '/order-received/')
      cy.get('.woocommerce-thankyou-order-received, h2').should('be.visible')
    })

  })

})
