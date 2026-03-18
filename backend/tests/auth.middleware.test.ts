import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

jest.mock('../db', () => ({
  __esModule: true,
  default: {
    query: jest.fn(),
  },
}));

jest.mock('jsonwebtoken', () => ({
  __esModule: true,
  default: {
    verify: jest.fn(),
  },
}));

const mockResponse = () => {
  const res = {} as Response;
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('authenticate middleware', () => {
  const queryMock = db.query as jest.Mock;
  const verifyMock = jwt.verify as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns 401 when authorization header is missing', async () => {
    const req = { headers: {} } as AuthRequest;
    const res = mockResponse();
    const next = jest.fn() as NextFunction;

    await authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'No token provided' });
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 when token verification fails', async () => {
    const req = { headers: { authorization: 'Bearer bad.token' } } as AuthRequest;
    const res = mockResponse();
    const next = jest.fn() as NextFunction;

    verifyMock.mockImplementation(() => {
      throw new Error('bad token');
    });

    await authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Invalid or expired token' });
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 when db user is not found', async () => {
    const req = { headers: { authorization: 'Bearer valid.token' } } as AuthRequest;
    const res = mockResponse();
    const next = jest.fn() as NextFunction;

    verifyMock.mockReturnValue({ userId: 99, email: 'x@test.com' });
    queryMock.mockResolvedValue({ rows: [] });

    await authenticate(req, res, next);

    expect(queryMock).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'User not found' });
    expect(next).not.toHaveBeenCalled();
  });

  it('sets req.user and calls next for valid token and user', async () => {
    const req = { headers: { authorization: 'Bearer valid.token' } } as AuthRequest;
    const res = mockResponse();
    const next = jest.fn() as NextFunction;

    verifyMock.mockReturnValue({ userId: 7, email: 'member@test.com' });
    queryMock.mockResolvedValue({
      rows: [
        {
          id: 7,
          email: 'member@test.com',
          role: 'sponsor',
          is_approved: true,
          is_admin: false,
          community_id: 12,
        },
      ],
    });

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user).toEqual({
      id: 7,
      email: 'member@test.com',
      role: 'sponsor',
      is_approved: true,
      community_id: 12,
      isAdmin: false,
    });
  });
});
