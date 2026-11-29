import type { JwtPayload } from 'jsonwebtoken';
import type { Role } from './permission.types.js';

export interface AuthPayload extends JwtPayload {
  userId: string;
  sessionId: string;
  role: Role;
}
