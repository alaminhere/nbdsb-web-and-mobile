import { Router } from 'express';
import {
  createBloodRequest,
  deleteMyBloodRequest,
  getBloodRequestById,
  getBloodRequests,
  getMyBloodRequests,
  updateMyBloodRequest,
} from '../controllers/bloodRequest.controller.js';
import authentication from '../authentication/authentication.js';

const bloodRequestRouter = Router();
bloodRequestRouter.get('/', authentication, getBloodRequests);
bloodRequestRouter.get('/me', authentication, getMyBloodRequests);
bloodRequestRouter.get('/:id', authentication, getBloodRequestById);
bloodRequestRouter.post('/', authentication, createBloodRequest);
bloodRequestRouter.patch('/:id', authentication, updateMyBloodRequest);
bloodRequestRouter.delete('/:id', authentication, deleteMyBloodRequest);
export default bloodRequestRouter;
