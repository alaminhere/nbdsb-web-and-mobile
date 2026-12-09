import { Router } from 'express';
import {
  createConversation,
  deleteConversation,
  getConversations,
  getMessages,
} from '../controllers/conversations.controller.js';
import authentication from '../authentication/authentication.js';

const conversationRouter = Router();
conversationRouter.use(authentication);
conversationRouter.get('/', getConversations);
conversationRouter.post('/', createConversation);
conversationRouter.get('/:id/messages', getMessages);
conversationRouter.delete('/:id', deleteConversation);

export default conversationRouter;
