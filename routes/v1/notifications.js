const express = require('express');
const { notifyCtrl } = require('../../controllers/NotificationController');
const notifyRouter = express.Router();

notifyRouter.post('/fcmtoken', notifyCtrl.saveFCMToken);
notifyRouter.post('/send', notifyCtrl.notificationSender);
notifyRouter.post('/send-many', notifyCtrl.mutipleNotificationsSender);

notifyRouter.get('/all/:id', notifyCtrl.getUserNotifications)
notifyRouter.get('/:id', notifyCtrl.getSingleNotification)
notifyRouter.put('/status', notifyCtrl.alterReadStatus)

module.exports = { notifyRouter };