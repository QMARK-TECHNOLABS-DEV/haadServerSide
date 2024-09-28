const { quoteCtrl } = require("../../controllers/QuotationController");

const quoteRouter = require("express").Router();

quoteRouter.post('/items', quoteCtrl.createItem)
quoteRouter.put('/items/:id', quoteCtrl.updateItem)
quoteRouter.get('/items', quoteCtrl.getAllItems)
quoteRouter.get('/items/:id', quoteCtrl.getAnItem)
quoteRouter.delete('/items/:id', quoteCtrl.deleteAnItem)

module.exports = { quoteRouter }