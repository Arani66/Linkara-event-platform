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

    // Get a single sponsorship by ID
    getById: async (id: number) => {
        const response = await apiClient.get(`/sponsorships/${id}`);
        return response.data;
    },

    // Create sponsorship with files
    createWithFiles: async (formData: FormData): Promise<any> => {
        const response = await apiClient.post('/sponsorships', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // Legacy create (without files)
    create: async (eventData: any) => {
        const response = await apiClient.post('/sponsorships', eventData);
        return response.data;
    },

    // ADDED: Update sponsorship with files!
    updateWithFiles: async (id: number, formData: FormData): Promise<any> => {
        const response = await apiClient.put(`/sponsorships/${id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // ADDED: Delete sponsorship!
    delete: async (id: number) => {
        const response = await apiClient.delete(`/sponsorships/${id}`);
        return response.data;
    }
};