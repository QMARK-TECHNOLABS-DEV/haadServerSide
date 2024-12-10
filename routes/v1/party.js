const { partyCtrl } = require("../../controllers/PartyController");

const partyRouter = require("express").Router();

partyRouter.post('/identity', partyCtrl.createIdentity)
partyRouter.put('/identity/:id', partyCtrl.updateIdentity)
partyRouter.get('/identity', partyCtrl.getAllIdentitys)
partyRouter.get('/identity/:id', partyCtrl.getAnIdentity)
partyRouter.delete('/identity/:id', partyCtrl.deleteAnIdentity)


partyRouter.post('/gst', partyCtrl.createGst)
partyRouter.put('/gst/:id', partyCtrl.updateGst)
partyRouter.get('/gst', partyCtrl.getAllGsts)
partyRouter.get('/gst/:id', partyCtrl.getAGst)
partyRouter.delete('/gst/:id', partyCtrl.deleteGst)


partyRouter.post('', partyCtrl.createParty)
partyRouter.put('/:id', partyCtrl.updateParty)
partyRouter.get('', partyCtrl.getAllPartys)
partyRouter.get('/:id', partyCtrl.getAParty)
partyRouter.delete('/:id', partyCtrl.deleteParty)

module.exports = {partyRouter}