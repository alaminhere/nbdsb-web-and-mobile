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
import {
  adminDeleteBloodRequest,
  adminGetBloodRequests,
  adminUpdateBloodRequest,
  adminUpdateBloodRequestStatus,
} from '../controllers/adminBloodRequest.controller.js';
import {
  adminDeleteDonation,
  adminGetDonations,
  adminUpdateDonation,
} from '../controllers/adminDonation.controller.js';
import {
  adminCreateCampaign,
  adminDeleteCampaign,
  adminUpdateCampaign,
} from '../controllers/adminCampaign.controller.js';

const adminRouter = Router();

adminRouter.use(authentication);

/*-----------------------------------------*
 * admin user
 *-----------------------------------------*/

adminRouter.get('/users', authorization('users', 'view'), adminGetUsers);
adminRouter.get('/users/:id', authorization('users', 'view'), adminGetUserById);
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

/*-----------------------------------------*
 * admin blood request
 *-----------------------------------------*/

adminRouter.get(
  '/blood-requests',
  authorization('bloodRequests', 'view'),
  adminGetBloodRequests,
);

adminRouter.patch(
  '/blood-requests/:id',
  authorization('bloodRequests', 'edit'),
  adminUpdateBloodRequest,
);
adminRouter.patch(
  '/blood-requests/:id/status',
  authorization('bloodRequests', 'approval'),
  adminUpdateBloodRequestStatus,
);
adminRouter.delete(
  '/blood-requests/:id',
  authorization('bloodRequests', 'delete'),
  adminDeleteBloodRequest,
);

/*-----------------------------------------*
 * admin donation
 *-----------------------------------------*/

adminRouter.get(
  '/donations',
  authorization('donations', 'view'),
  adminGetDonations,
);

adminRouter.patch(
  '/donations/:id',
  authorization('donations', 'edit'),
  adminUpdateDonation,
);
adminRouter.delete(
  '/donations/:id',
  authorization('donations', 'delete'),
  adminDeleteDonation,
);

/*-----------------------------------------*
 * admin campaign
 *-----------------------------------------*/

adminRouter.post(
  '/campaigns',
  authorization('campaigns', 'create'),
  adminCreateCampaign,
);
adminRouter.patch(
  '/campaigns/:id',
  authorization('campaigns', 'edit'),
  adminUpdateCampaign,
);
adminRouter.delete(
  '/campaigns/:id',
  authorization('campaigns', 'delete'),
  adminDeleteCampaign,
);

export default adminRouter;
