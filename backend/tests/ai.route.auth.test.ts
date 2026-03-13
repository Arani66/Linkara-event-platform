import request from 'supertest';
import app from '../app';

describe('POST /api/ai/chat authentication', () => {
  it('returns 401 when Authorization header is missing', async () => {
    const response = await request(app).post('/api/ai/chat').send({
      message: 'Hello',
      history: [],
    });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: 'No token provided' });
  });
});
