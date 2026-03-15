import { Request, Response, NextFunction } from 'express';
import { requireRole, requireApproval } from '../middleware/roleCheck';
import { AuthRequest } from '../middleware/auth';

const mockResponse = () => {
  const res = {} as Response;
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('roleCheck middleware', () => {
  describe('requireRole', () => {
    it('returns 401 when req.user is missing', () => {
      const req = {} as AuthRequest;
      const res = mockResponse();
      const next = jest.fn() as NextFunction;

      requireRole('sponsor')(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ error: 'Unauthorized' });
      expect(next).not.toHaveBeenCalled();
    });

    it('returns 403 for insufficient role', () => {
      const req = {
        user: {
          id: 1,
          email: 'user@test.com',
          role: 'volunteer',
          is_approved: true,
          isAdmin: false,
        },
      } as AuthRequest;
      const res = mockResponse();
      const next = jest.fn() as NextFunction;

      requireRole('sponsor')(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ error: 'Forbidden - insufficient permissions' });
      expect(next).not.toHaveBeenCalled();
    });

    it('allows admin bypass', () => {
      const req = {
        user: {
          id: 1,
          email: 'admin@test.com',
          role: 'volunteer',
          is_approved: false,
          isAdmin: true,
        },
      } as AuthRequest;
      const res = mockResponse();
      const next = jest.fn() as NextFunction;

      requireRole('sponsor')(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });
  });

  describe('requireApproval', () => {
    it('blocks unapproved sponsor', () => {
      const req = {
        user: {
          id: 3,
          email: 'sponsor@test.com',
          role: 'sponsor',
          is_approved: false,
          isAdmin: false,
        },
      } as AuthRequest;
      const res = mockResponse();
      const next = jest.fn() as NextFunction;

      requireApproval(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Your account is pending approval',
        is_approved: false,
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('allows volunteer even when is_approved is false', () => {
      const req = {
        user: {
          id: 4,
          email: 'volunteer@test.com',
          role: 'volunteer',
          is_approved: false,
          isAdmin: false,
        },
      } as AuthRequest;
      const res = mockResponse();
      const next = jest.fn() as NextFunction;

      requireApproval(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });
  });
});
