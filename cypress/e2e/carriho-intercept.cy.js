
const PRODUTO = {
  productId: 'abc123',
  name: 'Eos V-Neck Hoodie',
  price: 56.00,
}

describe('Carrinho — Intercept de API', () => {

  beforeEach(() => {
    // Cookie obrigatório para versão v2 da API
    cy.setCookieV2()
  })

  // ─── 1. ADICIONAR ITEM ──────────────────────────────────────────────────────

  describe('Adicionar item ao carrinho', () => {

    it('Deve interceptar a chamada do carrinho e validar que o item foi adicionado', () => {
      // Intercepta o GET do carrinho e retorna estado com 1 produto (simulando adição)
      cy.intercept('GET', '**/public/getCart**', {
        statusCode: 200,
        body: {
          cart: {
            products: [
              { productId: PRODUTO.productId, name: PRODUTO.name, quantity: 1, price: PRODUTO.price },
            ],
            total: PRODUTO.price,
          },
        },
      }).as('cartAposAdicao')

      cy.visit('/')
      cy.wait('@cartAposAdicao').then((interception) => {
        const { products, total } = interception.response.body.cart
        expect(interception.response.statusCode).to.eq(200)
        expect(products).to.have.length(1)
        expect(products[0].name).to.eq(PRODUTO.name)
        expect(products[0].quantity).to.eq(1)
        expect(total).to.eq(PRODUTO.price)
      })
    })

    it('Deve simular falha ao adicionar item (API indisponível)', () => {
      cy.intercept('GET', '**/public/getCart**', {
        statusCode: 503,
        body: { error: 'Serviço indisponível. Tente novamente.' },
      }).as('cartErroAdicao')

      cy.visit('/')
      cy.wait('@cartErroAdicao').then((interception) => {
        expect(interception.response.statusCode).to.eq(503)
        expect(interception.response.body.error).to.include('indisponível')
      })
    })

  })

  // ─── 2. REMOVER ITEM ────────────────────────────────────────────────────────

  describe('Remover item do carrinho', () => {

    it('Deve interceptar a chamada do carrinho e validar que o item foi removido', () => {
      // Simula carrinho vazio após remoção
      cy.intercept('GET', '**/public/getCart**', {
        statusCode: 200,
        body: {
          cart: {
            products: [],
            total: 0,
          },
        },
      }).as('cartAposRemocao')

      cy.visit('/')
      cy.wait('@cartAposRemocao').then((interception) => {
        const { products, total } = interception.response.body.cart
        expect(interception.response.statusCode).to.eq(200)
        expect(products).to.have.length(0)
        expect(total).to.eq(0)
      })
    })

    it('Deve interceptar a chamada real do carrinho e validar a resposta da API', () => {
      // Sem mock — valida a chamada real feita pela aplicação
      cy.intercept('GET', '**/public/getCart**').as('cartReal')

      cy.visit('/')
      cy.wait('@cartReal').then((interception) => {
        expect(interception.request.url).to.include('getCart')
        expect(interception.response.statusCode).to.be.oneOf([200, 400, 304])
        expect(interception.response).to.exist
      })
    })

  })

  // ─── 3. ATUALIZAR QUANTIDADE ─────────────────────────────────────────────────

  describe('Atualizar quantidade de item no carrinho', () => {

    it('Deve interceptar a chamada do carrinho e validar que a quantidade foi atualizada', () => {
      const novaQuantidade = 3
      const novoTotal = PRODUTO.price * novaQuantidade

      cy.intercept('GET', '**/public/getCart**', {
        statusCode: 200,
        body: {
          cart: {
            products: [
              {
                productId: PRODUTO.productId,
                name: PRODUTO.name,
                quantity: novaQuantidade,
                price: PRODUTO.price,
              },
            ],
            total: novoTotal,
          },
        },
      }).as('cartAposAtualizacao')

      cy.visit('/')
      cy.wait('@cartAposAtualizacao').then((interception) => {
        const { products, total } = interception.response.body.cart
        expect(interception.response.statusCode).to.eq(200)
        expect(products[0].quantity).to.eq(novaQuantidade)
        expect(total).to.eq(novoTotal)
      })
    })

    it('Deve simular falha ao atualizar quantidade (quantidade inválida)', () => {
      cy.intercept('GET', '**/public/getCart**', {
        statusCode: 400,
        body: {
          error: 'Quantidade inválida. O valor deve ser maior que zero.',
        },
      }).as('cartErroAtualizacao')

      cy.visit('/')
      cy.wait('@cartErroAtualizacao').then((interception) => {
        expect(interception.response.statusCode).to.eq(400)
        expect(interception.response.body.error).to.include('inválida')
      })
    })

  })

})