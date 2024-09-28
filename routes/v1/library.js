const { libCtrl } = require("../../controllers/LibraryController");

const libRouter = require("express").Router();

libRouter.post('/cost-code', libCtrl.createCostCode)
libRouter.put('/cost-code/:id', libCtrl.updateCostCode)
libRouter.get('/cost-code', libCtrl.getAllCostCodes)
libRouter.get('/cost-code/:id', libCtrl.getACostCode)
libRouter.delete('/cost-code/:id', libCtrl.deleteACostCode)

module.exports = { libRouter }