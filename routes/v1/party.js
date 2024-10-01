const { partyCtrl } = require("../../controllers/PartyController");

const partyRouter = require("express").Router();

partyRouter.post('/identity', partyCtrl.createIdentity)
partyRouter.put('/identity/:id', partyCtrl.updateIdentity)
partyRouter.get('/identity/:id', partyCtrl.getAnIdentity)
partyRouter.delete('/identity/:id', partyCtrl.deleteAnIdentity)


partyRouter.post('/gst', partyCtrl.createGst)
partyRouter.put('/gst/:id', partyCtrl.updateGst)
partyRouter.get('/gst/:id', partyCtrl.getAGst)
partyRouter.delete('/gst/:id', partyCtrl.deleteGst)

module.exports = {partyRouter}