import { Router } from 'express';
import authentication from '../authentication/authentication.js';
import {
  getCampaignById,
  getCampaigns,
} from '../controllers/campaign.controller.js';

const campaignRouter = Router();

campaignRouter.use(authentication);
campaignRouter.get('/', getCampaigns);
campaignRouter.get('/:id', getCampaignById);

export default campaignRouter;
