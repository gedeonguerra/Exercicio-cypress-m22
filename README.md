# Exercicio Cypress M22

> Projeto de estudo/exercício de curso — mantido como registro de aprendizado.

Exercício de automação de testes E2E com Cypress, cobrindo fluxos de cadastro, login e checkout usando o padrão Page Object.

## Stack

- [Cypress](https://www.cypress.io/)
- cypress-mochawesome-reporter (geração de relatórios)

## Estrutura

```
cypress/
├── e2e/
│   ├── cadastro.cy.js
│   └── checkout.cy.js
├── pages/
│   ├── LoginPage.js
│   └── RegisterPage.js
└── support/
```

## Como rodar

```bash
npm install
npx cypress open
```