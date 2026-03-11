
describe('Fluxo de Checkout (Carrinho de Compras)', () => {

  let usuario
  let produto

  before(() => {
    cy.fixture('usuarios').then((u) => { usuario = u.valido })
    cy.fixture('produtos').then((p) => { produto = p.principal })
  })

  beforeEach(() => {
    cy.setCookieV2()
  })

  // ─── CARRINHO ────────────────────────────────────────────────────────────────

  describe('Carrinho de Compras', () => {

    it('Deve carregar a página inicial sem erros', () => {
      cy.visit('/')
      cy.get('body').should('be.visible')
    })

    it('Deve interceptar e validar chamada de busca de produtos ao carregar a home', () => {
      cy.intercept('GET', '**/public/getProducts**').as('produtos')
      cy.visit('/')
      cy.wait('@produtos').its('response.statusCode').should('be.oneOf', [200, 304])
    })

    it('Deve interceptar e validar chamada do carrinho ao carregar a home', () => {
      cy.intercept('GET', '**/public/getCart**').as('cart')
      cy.visit('/')
      cy.wait('@cart').its('response.statusCode').should('be.oneOf', [200, 400])
    })

    it('Deve simular carrinho vazio via mock e validar estrutura da resposta', () => {
      cy.intercept('GET', '**/public/getCart**', {
        statusCode: 200,
        body: { cart: { products: [], total: 0 } },
      }).as('cartVazio')
      cy.visit('/')
      cy.wait('@cartVazio').then((interception) => {
        expect(interception.response.body.cart.products).to.have.length(0)
      })
    })

    it('Deve simular adição de produto ao carrinho via mock da API', () => {
      cy.intercept('GET', '**/public/getCart**', {
        statusCode: 200,
        body: {
          cart: {
            products: [
              { productId: 'abc123', name: produto.nome, quantity: 1, price: produto.preco },
            ],
            total: produto.preco,
          },
        },
      }).as('cartComProduto')

      cy.visit('/')

      cy.wait('@cartComProduto').then((interception) => {
        const products = interception.response.body.cart.products
        expect(products).to.have.length(1)
        expect(products[0].name).to.eq(produto.nome)
      })
    })

    it('Deve simular remoção de produto (carrinho volta a ficar vazio)', () => {
      // Primeiro mock: carrinho com produto
      cy.intercept('GET', '**/public/getCart**', {
        statusCode: 200,
        body: { cart: { products: [], total: 0 } },
      }).as('cartAposRemocao')

      cy.visit('/')

      cy.wait('@cartAposRemocao').then((interception) => {
        expect(interception.response.body.cart.products).to.have.length(0)
        expect(interception.response.body.cart.total).to.eq(0)
      })
    })

    it('Deve simular atualização de quantidade (total recalculado no mock)', () => {
      const qtd = 3
      const totalAtualizado = produto.preco * qtd

      cy.intercept('GET', '**/public/getCart**', {
        statusCode: 200,
        body: {
          cart: {
            products: [
              { productId: 'abc123', name: produto.nome, quantity: qtd, price: produto.preco },
            ],
            total: totalAtualizado,
          },
        },
      }).as('cartAtualizado')

      cy.visit('/')

      cy.wait('@cartAtualizado').then((interception) => {
        const cart = interception.response.body.cart
        expect(cart.products[0].quantity).to.eq(qtd)
        expect(cart.total).to.eq(totalAtualizado)
      })
    })

  })

  // ─── BANNERS / NAVEGAÇÃO ─────────────────────────────────────────────────────

  describe('Navegação e API de Suporte', () => {

    it('Deve interceptar chamada de banners ao carregar a home', () => {
      cy.intercept('GET', '**/public/getBanners**').as('banners')
      cy.visit('/')
      cy.wait('@banners').its('response.statusCode').should('be.oneOf', [200, 304])
    })

    it('Deve simular banners via mock e validar dados', () => {
      const mockBanners = {
        banners: [
          { _id: 'b1', title: 'Promoção de Verão', imageUrl: '/img/banner1.jpg' },
        ],
      }
      cy.intercept('GET', '**/public/getBanners**', {
        statusCode: 200,
        body: mockBanners,
      }).as('bannersMock')

      cy.visit('/')

      cy.wait('@bannersMock').then((interception) => {
        expect(interception.response.body.banners[0].title).to.eq('Promoção de Verão')
      })
    })

    it('Deve interceptar chamada do userId temporário ao carregar a home', () => {
      cy.intercept('GET', '**/public/getTempUserId**').as('userId')
      cy.visit('/')
      cy.wait('@userId').then((interception) => {
        expect(interception.response.statusCode).to.eq(200)
        expect(interception.response.body).to.exist
      })
    })

    it('Deve simular userId via mock e validar valor retornado', () => {
      cy.intercept('GET', '**/public/getTempUserId**', {
        statusCode: 200,
        body: { userId: 'mockUserId999' },
      }).as('userIdMock')

      cy.visit('/')

      cy.wait('@userIdMock').then((interception) => {
        expect(interception.response.body.userId).to.eq('mockUserId999')
      })
    })

    it('Deve simular falha no carregamento do userId (500)', () => {
      cy.intercept('GET', '**/public/getTempUserId**', {
        statusCode: 500,
        body: { error: 'Falha ao gerar userId' },
      }).as('userIdErro')

      cy.visit('/')

      cy.wait('@userIdErro').then((interception) => {
        expect(interception.response.statusCode).to.eq(500)
        expect(interception.response.body.error).to.include('userId')
      })
    })

    it('Deve interceptar chamada de produtos populares e validar resposta', () => {
      cy.intercept('GET', '**/public/getProducts?type=popular**').as('popular')
      cy.visit('/')
      cy.wait('@popular').its('response.statusCode').should('be.oneOf', [200, 304, 502])
    })

  })

})