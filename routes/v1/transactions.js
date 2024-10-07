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

module.exports = {txnRouter}