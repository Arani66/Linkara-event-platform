import apiClient from './client';

// We can move your interface here so it's globally available!
export interface Sponsorship {
    id: number;
    community_id: number;
    title: string;
    description: string;
    category: string;
    location?: string;
    budget_required: number; 
    event_date: string; 
    event_time: string;    
    deadline: string;
    contact_email: string; 
    event_reach: string;   
    pdf_url?: string;     
    image_url?: string;
    is_active?: boolean;
    visibility: "Public" | "Private";
}

export const sponsorshipAPI = {
    // Get all active sponsorships
    getAll: async () => {
        // apiClient automatically adds the localhost:5000 and your login tokens!
        const response: any = await apiClient.get('/sponsorships');
        return response.data;
    },
    create: async (eventData: any) => {
        const response = await apiClient.post('/sponsorships', eventData);
        return response.data;
    }
};