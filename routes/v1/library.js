const { libCtrl } = require("../../controllers/LibraryController");

const libRouter = require("express").Router();

libRouter.post('/cost-code', libCtrl.createCostCode)
libRouter.put('/cost-code/:id', libCtrl.updateCostCode)
libRouter.get('/cost-code', libCtrl.getAllCostCodes)
libRouter.get('/cost-code/:id', libCtrl.getACostCode)
libRouter.delete('/cost-code/:id', libCtrl.deleteACostCode)


libRouter.post('/material', libCtrl.createMaterial)
libRouter.put('/material/:id', libCtrl.updateMaterial)
libRouter.get('/material', libCtrl.getAllMaterials)
libRouter.get('/material/:id', libCtrl.getAMaterial)
libRouter.delete('/material/:id', libCtrl.deleteAMaterial)

module.exports = { libRouter }