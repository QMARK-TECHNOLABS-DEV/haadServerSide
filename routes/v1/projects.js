const { projectCtrl } = require("../../controllers/ProjectController");

const projectRouter = require("express").Router();

projectRouter.post('/task', projectCtrl.addTask)
projectRouter.put('/task/:id', projectCtrl.editTask)
projectRouter.get('/task', projectCtrl.getAllTasks)
projectRouter.get('/task/:id', projectCtrl.getATask)
projectRouter.delete('/task/:id', projectCtrl.deleteTask)


projectRouter.post('/material/requests', projectCtrl.createMaterialRequest)
projectRouter.put('/material/requests/:id', projectCtrl.updateMaterialRequest)
projectRouter.get('/material/requests', projectCtrl.getManyMaterialRequests)
projectRouter.get('/material/requests/:id', projectCtrl.getAMaterialRequest)
projectRouter.delete('/material/requests/:id', projectCtrl.deleteAMaterialRequest)

projectRouter.post('/material/purchased', projectCtrl.createPurchasedMaterial)
projectRouter.put('/material/purchased/:id', projectCtrl.updatePurchasedMaterial)
projectRouter.get('/material/purchased', projectCtrl.getManyPurchasedMaterials)
projectRouter.get('/material/purchased/:id', projectCtrl.getAPurchasedMaterial)
projectRouter.delete('/material/purchased/:id', projectCtrl.deleteAPurchasedMaterial)

projectRouter.post('/material/received', projectCtrl.createReceivedMaterial)
projectRouter.put('/material/received/:id', projectCtrl.updateReceivedMaterial)
projectRouter.get('/material/received', projectCtrl.getManyReceivedMaterials)
projectRouter.get('/material/received/:id', projectCtrl.getAReceivedMaterial)
projectRouter.delete('/material/received/:id', projectCtrl.deleteAReceivedMaterial)

projectRouter.post('/material/used', projectCtrl.createUsedMaterial)
projectRouter.put('/material/used/:id', projectCtrl.updateUsedMaterial)
projectRouter.get('/material/used', projectCtrl.getManyUsedMaterials)
projectRouter.get('/material/used/:id', projectCtrl.getAUsedMaterial)
projectRouter.delete('/material/used/:id', projectCtrl.deleteAUsedMaterial)

projectRouter.post('/folder', projectCtrl.createFolder)
projectRouter.put('/folder/:id', projectCtrl.updateFilesInFolder)
projectRouter.patch('/folder/:id', projectCtrl.renameFolder)
projectRouter.get('/folder/:project', projectCtrl.getManyFolders)
projectRouter.get('/folder/:id', projectCtrl.getAFolder)
projectRouter.delete('/folder/:id', projectCtrl.deleteAFolder)

projectRouter.post('/worker', projectCtrl.createWorker)
projectRouter.put('/worker', projectCtrl.removeWorkForceFromWorker)
projectRouter.get('/worker/:project', projectCtrl.listWorkersByProject )


projectRouter.post('/attendance', projectCtrl.createAttendance)
projectRouter.put('/attendance/:id', projectCtrl.updateAttendance)
projectRouter.get('/attendance', projectCtrl.getManyAttendances)
projectRouter.get('/attendance/:id', projectCtrl.getAttendance)
projectRouter.delete('/attendance/:id', projectCtrl.deleteAttendance)

projectRouter.post('', projectCtrl.createProject)
projectRouter.put('/:id', projectCtrl.updateProject)
projectRouter.get('', projectCtrl.getManyProjects)
projectRouter.get('/:id', projectCtrl.getAProject)
projectRouter.delete('/:id', projectCtrl.deleteAProject)


module.exports = {projectRouter}  