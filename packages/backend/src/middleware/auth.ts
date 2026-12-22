import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

const auth = (request: Request, res: Response, next: NextFunction): void => {
  const token = request.headers.authorization;

  if (!token) {
    res.status(401).json({ error: 'No token provided' });
    return;
  }

  try {
    const bearerToken = token.split(' ', 2)[1];
    if (!bearerToken) {
      res.status(401).json({ error: 'Invalid authorization header' });
      return;
    }
    const decoded = jwt.verify(bearerToken, 'your-super-secret-key-that-should-not-be-hardcoded');

    request.user = decoded;
    next();
  } catch (error) {
    console.error('Auth error:', error);
    res.status(401).json({ error: 'Failed to authenticate token' });
  }
};

export default auth;
module.exports = auth;
