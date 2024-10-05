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

libRouter.post('/workforce', libCtrl.createWorkForce)
libRouter.put('/workforce/:id', libCtrl.updateWorkForce)
libRouter.get('/workforce', libCtrl.getManyWorkForces)
libRouter.get('/workforce/:id', libCtrl.getAWorkForce)
libRouter.delete('/workforce/:id', libCtrl.deleteAWorkForce)

libRouter.post('/deduction-items', libCtrl.createDeductionItem)
libRouter.put('/deduction-items/:id', libCtrl.updateDeductionItem)
libRouter.get('/deduction-items', libCtrl.getManyDeductionItems)
libRouter.get('/deduction-items/:id', libCtrl.getADeductionItem)
libRouter.delete('/deduction-items/:id', libCtrl.deleteADeductionItem)

module.exports = { libRouter }