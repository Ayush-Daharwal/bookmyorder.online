import jwt from 'jsonwebtoken';

const DEV_FALLBACK_JWT_SECRET = 'dev_only_local_jwt_secret_change_in_production';

export const getJwtSecret = () => {
  const secret = (process.env.JWT_SECRET || '').trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable is required in production.');
  }
  return DEV_FALLBACK_JWT_SECRET;
};

export const generateToken = (id) => {
  return jwt.sign({ id }, getJwtSecret(), { expiresIn: '30d' });
};

export const verifyToken = (token) => {
  return jwt.verify(token, getJwtSecret());
};
