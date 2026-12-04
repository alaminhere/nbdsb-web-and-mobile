import { Router } from 'express';
import authentication from '../authentication/authentication.js';
import authorization from '../authentication/authorization.js';
import {
  adminDeleteUser,
  adminGetUserById,
  adminGetUsers,
  adminGetUserSessions,
  adminUpdateUser,
} from '../controllers/adminUser.controller.js';

const adminRouter = Router();

adminRouter.use(authentication);

adminRouter.get(
  '/users',

  authorization('users', 'view'),
  adminGetUsers,
);
adminRouter.get(
  '/users/:id',

  authorization('users', 'view'),
  adminGetUserById,
);
adminRouter.get(
  '/users/:id/sessions',

  authorization('users', 'view'),
  adminGetUserSessions,
);
adminRouter.patch(
  '/users/:id',

  authorization('users', 'edit'),
  adminUpdateUser,
);
adminRouter.delete(
  '/users/:id',

  authorization('users', 'delete'),
  adminDeleteUser,
);

export default adminRouter;
