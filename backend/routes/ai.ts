import { Router, Response } from 'express';
import axios from 'axios';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

const AI_BACKEND_URL = process.env.RENDER_AI_URL || process.env.AI_BACKEND_URL || 'http://localhost:8000';

router.get('/health', async (_req, res: Response) => {
  try {
    const response = await axios.get(`${AI_BACKEND_URL}/health`, {
      timeout: 5000,
    });

    return res.json({
      success: true,
      aiBackend: response.data,
      url: AI_BACKEND_URL,
    });
  } catch (error: any) {
    console.error('AI health proxy error:', error?.message || error);
    return res.status(503).json({
      success: false,
      error: 'AI backend is unreachable',
      details: error?.message || 'Unknown error',
    });
  }
});

router.post('/chat', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const authorization = req.headers.authorization;

    const response = await axios.post(
      `${AI_BACKEND_URL}/api/chat`,
      {
        message: req.body?.message,
        history: req.body?.history || [],
      },
      {
        timeout: 45000,
        headers: {
          Authorization: authorization || '',
          'Content-Type': 'application/json',
        },
      }
    );

    return res.json(response.data);
  } catch (error: any) {
    const status = error?.response?.status || 502;
    const data = error?.response?.data;

    console.error('AI chat proxy error:', {
      status,
      message: error?.message,
      data,
    });

    return res.status(status).json({
      error: data?.detail || data?.error || 'Failed to connect to AI backend',
      upstreamStatus: status,
    });
  }
});

export default router;
