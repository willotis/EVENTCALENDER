export type EventCategory = 'academic' | 'sports' | 'clubs' | 'cultural' | 'campus_services' | 'other';

export interface CalendarEvent {
  id: string;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string;
  category: EventCategory;
  color: string;
  location: string | null;
  is_all_day: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateEventData {
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  category: EventCategory;
  color: string;
  location?: string;
  is_all_day: boolean;
}

export interface UpdateEventData extends Partial<CreateEventData> {
  id: string;
}

export type CalendarView = 'month' | 'week' | 'day';

export const CATEGORY_COLORS: Record<EventCategory, string> = {
  academic: '#8B5CF6',
  sports: '#10B981',
  clubs: '#F59E0B',
  cultural: '#EC4899',
  campus_services: '#3B82F6',
  other: '#6B7280',
};

export const CATEGORY_LABELS: Record<EventCategory, string> = {
  academic: 'Academic',
  sports: 'Sports',
  clubs: 'Clubs',
  cultural: 'Cultural',
  campus_services: 'Campus Services',
  other: 'Other',
};
