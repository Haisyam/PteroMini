const express = require('express');
const router = express.Router();
const notificationsController = require('./notifications.controller');
const auth = require('../../middlewares/auth');

router.use(auth);

router.get('/', notificationsController.getNotifications);
router.get('/settings', notificationsController.getSettings);
router.post('/settings/toggle', notificationsController.toggleMonitor);
router.patch('/:id/read', notificationsController.markAsRead);
router.post('/read-all', notificationsController.markAllAsRead);
router.delete('/', notificationsController.clearAll);

module.exports = router;
