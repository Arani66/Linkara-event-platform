// src/api/index.ts
export { apiClient } from './client';
export { authAPI } from './auth.api';
export { communityAPI } from './community.api';
export { joinRequestAPI } from './joinRequest.api';
export { proposalAPI } from './proposal.api';
export { eventAPI } from './event.api';
export { postAPI } from './post.api';
export { meetingAPI } from './meeting.api';
export { sponsorAPI } from './sponsor.api';
export { notificationAPI } from './notification.api';
export { uploadAPI } from './upload.api';
export { adminAPI } from './admin.api';
export { volunteerProfileAPI } from './volunteerProfile.api';

// Export types
export type * from './auth.api';
export type * from './community.api';
export type * from './joinRequest.api';
export type * from './proposal.api';
export type * from './event.api';
export type * from './post.api';
export type * from './meeting.api';
export type * from './sponsor.api';
export type * from './notification.api';
export type * from './admin.api';
export type * from './volunteerProfile.api';