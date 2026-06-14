const notificationsService = require('./notifications.service');

/**
 * GET /api/v1/notifications
 * Dapatkan daftar notifikasi dan jumlah unread.
 */
function getNotifications(req, res, next) {
  try {
    const notifications = notificationsService.getNotifications();
    const unreadCount = notificationsService.getUnreadCount();
    const isMonitorEnabled = notificationsService.isMonitorEnabled();

    res.json({
      success: true,
      message: 'OK',
      data: {
        notifications,
        unreadCount,
        isMonitorEnabled,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/v1/notifications/:id/read
 * Tandai satu notifikasi sudah dibaca.
 */
function markAsRead(req, res, next) {
  try {
    const { id } = req.params;
    notificationsService.markAsRead(id);

    res.json({
      success: true,
      message: 'Notifikasi ditandai sudah dibaca',
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/notifications/read-all
 * Tandai semua notifikasi sudah dibaca.
 */
function markAllAsRead(req, res, next) {
  try {
    notificationsService.markAllAsRead();

    res.json({
      success: true,
      message: 'Semua notifikasi ditandai sudah dibaca',
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/v1/notifications
 * Hapus semua notifikasi.
 */
function clearAll(req, res, next) {
  try {
    notificationsService.clearAll();

    res.json({
      success: true,
      message: 'Semua notifikasi dihapus',
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/notifications/settings
 */
function getSettings(req, res, next) {
  try {
    const isMonitorEnabled = notificationsService.isMonitorEnabled();
    res.json({ success: true, data: { isMonitorEnabled } });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/notifications/settings/toggle
 */
function toggleMonitor(req, res, next) {
  try {
    const { enabled } = req.body;
    const result = notificationsService.toggleMonitor(enabled);
    res.json({
      success: true,
      message: `PM2 Monitor ${result ? 'diaktifkan' : 'dinonaktifkan'}`,
      data: { isMonitorEnabled: result },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  clearAll,
  getSettings,
  toggleMonitor,
};
