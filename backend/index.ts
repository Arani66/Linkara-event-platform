// src/index.ts
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';

import authRoutes from './routes/auth';
import communityRoutes from './routes/community';
import proposalRoutes from './routes/proposal';
import joinRequestRoutes from './routes/joinRequest';
import meetingRoutes from './routes/meeting';
import sponsorRoutes from './routes/sponsor';
import notificationRoutes from './routes/notification';
import adminRoutes from './routes/admin';
import sponsorshipRoutes from './routes/sponsorships';
import postsRoute from "./routes/posts1";
import eventsRoute from "./routes/events1";
import sponsorshipListingRoutes from './routes/sponsorshipListing';
import communityAdminRoutes from './routes/communityAdmin';
import aiRoutes from './routes/ai';
import volunteerProfileRoutes from './routes/volunteerProfile';

dotenv.config();
const app = express();

// ✅ CORS Configuration - Allow all origins for development
app.use(cors({
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/communities', communityRoutes);
app.use('/api/proposals', proposalRoutes);
app.use('/api/join-requests', joinRequestRoutes);
app.use("/api/posts1", postsRoute);
app.use("/api/events1", eventsRoute);
app.use('/api/meetings', meetingRoutes);
app.use('/api/sponsors', sponsorRoutes);
app.use('/api/sponsor', sponsorRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/sponsorships', sponsorshipRoutes);
app.use('/api/sponsorship-listings', sponsorshipListingRoutes);
app.use('/api/community-admin', communityAdminRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/volunteer-profile', volunteerProfileRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

const port = 5001; 
app.listen(port, () => {
  console.log(` Backend server running on port ${port}`);
  console.log(` API available at http://localhost:${port}/api`);
});

export default app;