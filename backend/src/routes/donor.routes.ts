import { Router } from 'express';
import authentication from '../authentication/authentication.js';
import { getDonorById, getDonors } from '../controllers/donor.controller.js';

const donorRouter = Router();

donorRouter.use(authentication);
donorRouter.get('/', getDonors);
donorRouter.get('/:id', getDonorById);

export default donorRouter;
