import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET!;

type TokenPayload = {
  userId: string;
  role: string;
};

export function signToken(payload: TokenPayload) {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '1d',
  });
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, JWT_SECRET) as TokenPayload;
}
