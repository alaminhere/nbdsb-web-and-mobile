import { OAuth2Client } from 'google-auth-library';
import config from '../config/config.js';
import ApiError from './apiError.js';

const googleClient = new OAuth2Client();

const verifyGoogleToken = async (idToken: string) => {
  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: [config.google.webClientId, config.google.androidClientId].filter(
      Boolean,
    ),
  });
  const payload = ticket.getPayload();
  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    throw new ApiError(401, 'Invalid Google account');
  }

  return {
    googleId: payload.sub,
    email: payload.email.toLowerCase(),
    name: payload.name || 'Google User',
    picture: payload.picture,
  };
};
export default verifyGoogleToken;
