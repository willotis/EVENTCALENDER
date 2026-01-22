import { useState, useMemo } from 'react';
import { setHours, setMinutes, parseISO } from 'date-fns';
import { Header } from '@/components/layout/Header';
import { CalendarHeader } from '@/components/calendar/CalendarHeader';
import { MonthView } from '@/components/calendar/MonthView';
import { WeekView } from '@/components/calendar/WeekView';
import { DayView } from '@/components/calendar/DayView';
import { EventModal } from '@/components/calendar/EventModal';
import { UpcomingEvents } from '@/components/calendar/UpcomingEvents';
import { CategoryFilter } from '@/components/calendar/CategoryFilter';
import { useAuth } from '@/hooks/useAuth';
import { useEvents } from '@/hooks/useEvents';
import { CalendarEvent, CalendarView, EventCategory, CreateEventData } from '@/types/event';
import { Loader2 } from 'lucide-react';

export default function Calendar() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { events, isLoading, createEvent, updateEvent, deleteEvent } = useEvents();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<CalendarView>('month');
  const [selectedCategories, setSelectedCategories] = useState<EventCategory[]>([
    'academic', 'sports', 'clubs', 'cultural', 'campus_services', 'other'
  ]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [defaultDate, setDefaultDate] = useState<Date | undefined>();
  const [defaultHour, setDefaultHour] = useState<number | undefined>();

  const filteredEvents = useMemo(() => {
    return events.filter((event) => selectedCategories.includes(event.category));
  }, [events, selectedCategories]);

  const handleEventClick = (event: CalendarEvent) => {
    if (isAdmin) {
      setSelectedEvent(event);
      setDefaultDate(undefined);
      setDefaultHour(undefined);
      setIsModalOpen(true);
    }
  };

  const handleDateClick = (date: Date) => {
    if (isAdmin) {
      setSelectedEvent(null);
      setDefaultDate(date);
      setDefaultHour(9);
      setIsModalOpen(true);
    }
  };

  const handleTimeSlotClick = (date: Date, hour: number) => {
    if (isAdmin) {
      setSelectedEvent(null);
      setDefaultDate(date);
      setDefaultHour(hour);
      setIsModalOpen(true);
    }
  };

  const handleAddEvent = () => {
    setSelectedEvent(null);
    setDefaultDate(new Date());
    setDefaultHour(9);
    setIsModalOpen(true);
  };

  const handleSaveEvent = (eventData: CreateEventData) => {
    if (selectedEvent) {
      updateEvent.mutate({ id: selectedEvent.id, ...eventData });
    } else {
      createEvent.mutate(eventData);
    }
  };

  const handleDeleteEvent = () => {
    if (selectedEvent) {
      deleteEvent.mutate(selectedEvent.id);
    }
  };

  const handleEventDrop = (eventId: string, newDate: Date, hour?: number) => {
    const event = events.find((e) => e.id === eventId);
    if (!event || !isAdmin) return;

    const originalStart = parseISO(event.start_time);
    const originalEnd = parseISO(event.end_time);
    const duration = originalEnd.getTime() - originalStart.getTime();

    let newStart: Date;
    if (hour !== undefined) {
      newStart = setMinutes(setHours(newDate, hour), 0);
    } else {
      newStart = setMinutes(
        setHours(newDate, originalStart.getHours()),
        originalStart.getMinutes()
      );
    }

    const newEnd = new Date(newStart.getTime() + duration);

    updateEvent.mutate({
      id: eventId,
      start_time: newStart.toISOString(),
      end_time: newEnd.toISOString(),
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-6">
        {!user && (
          <div className="mb-6 p-4 rounded-lg bg-muted text-center">
            <p className="text-muted-foreground">
              Sign in to view all campus events and stay updated!
            </p>
          </div>
        )}

        <CalendarHeader
          currentDate={currentDate}
          view={view}
          onDateChange={setCurrentDate}
          onViewChange={setView}
          onAddEvent={handleAddEvent}
          canAddEvent={isAdmin}
        />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-4 order-2 lg:order-1">
            <CategoryFilter
              selectedCategories={selectedCategories}
              onCategoryChange={setSelectedCategories}
            />
            <UpcomingEvents
              events={filteredEvents}
              onEventClick={handleEventClick}
            />
          </div>

          {/* Calendar */}
          <div className="lg:col-span-3 order-1 lg:order-2">
            {isLoading ? (
              <div className="flex items-center justify-center h-96">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <>
                {view === 'month' && (
                  <MonthView
                    currentDate={currentDate}
                    events={filteredEvents}
                    onEventClick={handleEventClick}
                    onDateClick={handleDateClick}
                    onEventDrop={handleEventDrop}
                  />
                )}
                {view === 'week' && (
                  <WeekView
                    currentDate={currentDate}
                    events={filteredEvents}
                    onEventClick={handleEventClick}
                    onTimeSlotClick={handleTimeSlotClick}
                    onEventDrop={handleEventDrop}
                  />
                )}
                {view === 'day' && (
                  <DayView
                    currentDate={currentDate}
                    events={filteredEvents}
                    onEventClick={handleEventClick}
                    onTimeSlotClick={handleTimeSlotClick}
                    onEventDrop={handleEventDrop}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {isAdmin && (
        <EventModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveEvent}
          onDelete={selectedEvent ? handleDeleteEvent : undefined}
          event={selectedEvent}
          defaultDate={defaultDate}
          defaultHour={defaultHour}
        />
      )}
    </div>
  );
}
