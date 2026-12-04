import { Router } from 'express';
import authentication from '../authentication/authentication.js';
import {
  deleteAllNotifications,
  deleteNotification,
  getNotifications,
  getUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} from '../controllers/notification.controller.js';

const notificationRouter = Router();

notificationRouter.get('/', authentication, getNotifications);
notificationRouter.get('/unread-count', authentication, getUnreadCount);
notificationRouter.patch('/read-all', authentication, markAllNotificationsRead);
notificationRouter.patch('/:id/read', authentication, markNotificationRead);
notificationRouter.delete('/:id', authentication, deleteNotification);
notificationRouter.delete('/', authentication, deleteAllNotifications);

export default notificationRouter;
