import { useMemo } from 'react';
import {
  format,
  parseISO,
  isSameDay,
  setHours,
  setMinutes,
  getHours,
} from 'date-fns';
import { cn } from '@/lib/utils';
import { CalendarEvent } from '@/types/event';

interface DayViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
  onTimeSlotClick: (date: Date, hour: number) => void;
  onEventDrop: (eventId: string, newDate: Date, hour: number) => void;
}

export function DayView({
  currentDate,
  events,
  onEventClick,
  onTimeSlotClick,
  onEventDrop,
}: DayViewProps) {
  const hours = Array.from({ length: 24 }, (_, i) => i);

  const dayEvents = useMemo(() => {
    return events.filter((event) => {
      const eventDate = parseISO(event.start_time);
      return isSameDay(eventDate, currentDate);
    });
  }, [events, currentDate]);

  const getEventsForHour = (hour: number) => {
    return dayEvents.filter((event) => {
      const eventDate = parseISO(event.start_time);
      return getHours(eventDate) === hour;
    });
  };

  const handleDragStart = (e: React.DragEvent, event: CalendarEvent) => {
    e.dataTransfer.setData('eventId', event.id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, hour: number) => {
    e.preventDefault();
    const eventId = e.dataTransfer.getData('eventId');
    if (eventId) {
      onEventDrop(eventId, currentDate, hour);
    }
  };

  return (
    <div className="border border-border rounded-lg overflow-hidden bg-card">
      {/* Header */}
      <div className="bg-muted p-4 border-b border-border text-center">
        <div className="text-lg font-semibold text-foreground">
          {format(currentDate, 'EEEE, MMMM d, yyyy')}
        </div>
        <div className="text-sm text-muted-foreground mt-1">
          {dayEvents.length} event{dayEvents.length !== 1 ? 's' : ''} scheduled
        </div>
      </div>

      {/* Time Grid */}
      <div className="max-h-[600px] overflow-y-auto">
        {hours.map((hour) => {
          const hourEvents = getEventsForHour(hour);
          return (
            <div
              key={hour}
              className="flex border-b border-border last:border-b-0"
            >
              <div className="w-20 p-3 text-sm text-muted-foreground border-r border-border text-right shrink-0">
                {format(setMinutes(setHours(new Date(), hour), 0), 'h:mm a')}
              </div>
              <div
                className={cn(
                  'flex-1 min-h-[60px] p-2 cursor-pointer hover:bg-accent/30 transition-colors'
                )}
                onClick={() => onTimeSlotClick(currentDate, hour)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, hour)}
              >
                <div className="space-y-1">
                  {hourEvents.map((event) => (
                    <div
                      key={event.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, event)}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEventClick(event);
                      }}
                      className="px-3 py-2 rounded cursor-pointer hover:opacity-80 transition-opacity text-white"
                      style={{ backgroundColor: event.color }}
                    >
                      <div className="font-medium">{event.title}</div>
                      <div className="text-xs opacity-90">
                        {format(parseISO(event.start_time), 'h:mm a')} -{' '}
                        {format(parseISO(event.end_time), 'h:mm a')}
                      </div>
                      {event.location && (
                        <div className="text-xs opacity-75 mt-1">📍 {event.location}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
