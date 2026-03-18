import apiClient from './client';

export interface CalendarEventItem {
    id: number;
    eventName: string;
    description: string;
    eventDate: string;
    eventTime: string | null;
    location?: string;
    access_type?: string;
    category?: string;
    creator_name: string;
    is_own_event: boolean;
}

export const calendarEventAPI = {
    getByMonth: async (year: number, month: number): Promise<{ highlighted_dates: string[], events: CalendarEventItem[] }> => {
        const response = await apiClient.get('/events1/month', {
            params: { year, month }
        });
        // ✅ Fix: response is { success: true, data: { highlighted_dates, events } }
        return response.data.data || response.data;
    },

    getByDate: async (date: string): Promise<CalendarEventItem[]> => {
        const response = await apiClient.get('/events1/date', {
            params: { date }
        });
        // ✅ Fix: handle both array and wrapped response
        return response.data.data || response.data;
    }
};