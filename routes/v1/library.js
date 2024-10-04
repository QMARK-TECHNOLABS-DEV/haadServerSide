const { libCtrl } = require("../../controllers/LibraryController");

const libRouter = require("express").Router();

libRouter.post('/cost-code', libCtrl.createCostCode)
libRouter.put('/cost-code/:id', libCtrl.updateCostCode)
libRouter.get('/cost-code', libCtrl.getAllCostCodes)
libRouter.get('/cost-code/:id', libCtrl.getACostCode)
libRouter.delete('/cost-code/:id', libCtrl.deleteACostCode)


libRouter.post('/materials', libCtrl.createMaterial)
libRouter.put('/materials/:id', libCtrl.updateMaterial)
libRouter.get('/materials', libCtrl.getAllMaterials)
libRouter.get('/materials/:id', libCtrl.getAMaterial)
libRouter.delete('/materials/:id', libCtrl.deleteAMaterial)

module.exports = { libRouter }