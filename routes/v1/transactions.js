const { txnCtrl } = require('../../controllers/TransactionController');

const txnRouter = require('express').Router();

txnRouter.post('/payment-in', txnCtrl.createPaymentIn)
txnRouter.put('/payment-in/:id', txnCtrl.updatePaymentIn)
txnRouter.get('/payment-in', txnCtrl.getManyPaymentIn)
txnRouter.get('/payment-in/:id', txnCtrl.getAPaymentIn)
txnRouter.delete('/payment-in/:id', txnCtrl.deleteAPaymentIn)


txnRouter.post('/payment-out', txnCtrl.createPaymentOut)
txnRouter.put('/payment-out/:id', txnCtrl.updatePaymentOut)
txnRouter.get('/payment-out', txnCtrl.getManyPaymentOut)
txnRouter.get('/payment-out/:id', txnCtrl.getAPaymentOut)
txnRouter.delete('/payment-out/:id', txnCtrl.deleteAPaymentOut)


txnRouter.post('/invoice', txnCtrl.createInvoice)
txnRouter.put('/invoice/:id', txnCtrl.updateInvoice)
txnRouter.get('/invoice', txnCtrl.getManyInvoice)
txnRouter.get('/invoice/:id', txnCtrl.getInvoice)
txnRouter.delete('/invoice/:id', txnCtrl.deleteInvoice)

txnRouter.post('/other-expenses', txnCtrl.createOtherExpense)
txnRouter.put('/other-expenses/:id', txnCtrl.updateOtherExpense)
txnRouter.get('/other-expenses', txnCtrl.getManyOtherExpense)
txnRouter.get('/other-expenses/:id', txnCtrl.getOtherExpense)
txnRouter.delete('/other-expenses/:id', txnCtrl.deleteOtherExpense)

txnRouter.post('/material-returns', txnCtrl.createMaterialReturn)
txnRouter.put('/material-returns/:id', txnCtrl.updateMaterialReturn)
txnRouter.get('/material-returns', txnCtrl.getManyMaterialReturn)
txnRouter.get('/material-returns/:id', txnCtrl.getMaterialReturn)
txnRouter.delete('/material-returns/:id', txnCtrl.deleteMaterialReturn)

txnRouter.post('/material-transfers', txnCtrl.createMaterialTransfer)
txnRouter.put('/material-transfers/:id', txnCtrl.updateMaterialTransfer)
txnRouter.get('/material-transfers', txnCtrl.getManyMaterialTransfer)
txnRouter.get('/material-transfers/:id', txnCtrl.getMaterialTransfer)
txnRouter.delete('/material-transfers/:id', txnCtrl.deleteMaterialTransfer)

txnRouter.post('/party-to-party', txnCtrl.createPartyToParty)
txnRouter.put('/party-to-party/:id', txnCtrl.updatePartyToParty)
txnRouter.get('/party-to-party', txnCtrl.getManyPartyToParty)
txnRouter.get('/party-to-party/:id', txnCtrl.getPartyToParty)
txnRouter.delete('/party-to-party/:id', txnCtrl.deletePartyToParty)

txnRouter.post('/debit-notes', txnCtrl.createDebitNote)
txnRouter.put('/debit-notes/:id', txnCtrl.updateDebitNote)
txnRouter.get('/debit-notes', txnCtrl.getManyDebitNote)
txnRouter.get('/debit-notes/:id', txnCtrl.getDebitNote)
txnRouter.delete('/debit-notes/:id', txnCtrl.deleteDebitNote)

txnRouter.post('/i-received', txnCtrl.createIReceived)
txnRouter.put('/i-received/:id', txnCtrl.updateIReceived)
txnRouter.get('/i-received', txnCtrl.getManyIReceived)
txnRouter.get('/i-received/:id', txnCtrl.getIReceived)
txnRouter.delete('/i-received/:id', txnCtrl.deleteIReceived)

txnRouter.post('/party-payment', txnCtrl.createPartyPayment)
txnRouter.put('/party-payment/:id', txnCtrl.updatePartyPayment)
txnRouter.get('/party-payment', txnCtrl.getManyPartyPayment)
txnRouter.get('/party-payment/:id', txnCtrl.getPartyPayment)
txnRouter.delete('/party-payment/:id', txnCtrl.deletePartyPayment)

txnRouter.post('/site-expense', txnCtrl.createSiteExpense)
txnRouter.put('/site-expense/:id', txnCtrl.updateSiteExpense)
txnRouter.get('/site-expense', txnCtrl.getManySiteExpense)
txnRouter.get('/site-expense/:id', txnCtrl.getSiteExpense)
txnRouter.delete('/site-expense/:id', txnCtrl.deleteSiteExpense)

txnRouter.get('/:project', txnCtrl.fetchAllTransactions)

module.exports = {txnRouter}