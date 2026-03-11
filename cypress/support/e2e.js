
import './commands'
import 'cypress-mochawesome-reporter/register'

// Ignora exceções lançadas pelo código da aplicação (não do teste)
Cypress.on('uncaught:exception', (err, runnable) => {
  return false
})