const { projectCtrl } = require("../../controllers/ProjectController");

const projectRouter = require("express").Router();

projectRouter.post('/task', projectCtrl.addTask)
projectRouter.put('/task/:id', projectCtrl.editTask)
projectRouter.get('/task', projectCtrl.getAllTasks)
projectRouter.get('/task/:id', projectCtrl.getATask)
projectRouter.delete('/task/:id', projectCtrl.deleteTask)

module.exports = {projectRouter}