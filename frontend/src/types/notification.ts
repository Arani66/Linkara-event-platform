export interface JoinRequest {
  id: number;
  name: string;
  email: string;
}

export interface AppNotification {
  id: number;
  user_id: number;
  type: 'proposal' | 'meeting' | 'system' | 'join_request' | 'approval_request' | string;
  title?: string;
  message: string;
  related_id?: number;
  is_read: boolean;
  created_at: string;
}