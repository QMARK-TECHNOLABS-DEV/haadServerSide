const { dataCtrl } = require("../../controllers/DataController");

const dataRouter = require("express").Router();

dataRouter.post('/category', dataCtrl.addCategories)
dataRouter.put('/category/:id', dataCtrl.editCategory)
dataRouter.get('/category', dataCtrl.getManyCategories)
dataRouter.get('/category/:id', dataCtrl.getCategory)
dataRouter.delete('/category/:id', dataCtrl.deleteCategory)

module.exports = {dataRouter}