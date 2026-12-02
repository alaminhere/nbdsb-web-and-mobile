import { Router } from 'express';
import {
  createDonation,
  deleteMyDonation,
  getDonationById,
  getDonations,
  getMyDonations,
  updateMyDonation,
} from '../controllers/donation.controller.js';
import authentication from '../authentication/authentication.js';

const donationRouter = Router();
donationRouter.use(authentication);
donationRouter.get('/', getDonations);
donationRouter.get('/me', getMyDonations);
donationRouter.get('/:id', getDonationById);
donationRouter.post('/', createDonation);
donationRouter.patch('/:id', updateMyDonation);
donationRouter.delete('/:id', deleteMyDonation);
export default donationRouter;
