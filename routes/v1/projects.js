const { projectCtrl } = require("../../controllers/ProjectController");

const projectRouter = require("express").Router();

projectRouter.post('/task', projectCtrl.addTask)
projectRouter.put('/task/:id', projectCtrl.editTask)
projectRouter.get('/task', projectCtrl.getAllTasks)
projectRouter.get('/task/:id', projectCtrl.getATask)
projectRouter.delete('/task/:id', projectCtrl.deleteTask)


projectRouter.post('/material-requests', projectCtrl.createMaterialRequest)
projectRouter.put('/material-requests/:id', projectCtrl.updateMaterialRequest)
projectRouter.get('/material-requests', projectCtrl.getManyMaterialRequests)
projectRouter.get('/material-requests/:id', projectCtrl.getAMaterialRequest)
projectRouter.delete('/material-requests/:id', projectCtrl.deleteAMaterialRequest)

module.exports = {projectRouter}