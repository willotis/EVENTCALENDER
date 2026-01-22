import { useMemo } from 'react';
import { format, parseISO, isAfter, addDays } from 'date-fns';
import { CalendarEvent, CATEGORY_LABELS } from '@/types/event';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface UpcomingEventsProps {
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
}

export function UpcomingEvents({ events, onEventClick }: UpcomingEventsProps) {
  const upcomingEvents = useMemo(() => {
    const now = new Date();
    const weekFromNow = addDays(now, 7);

    return events
      .filter((event) => {
        const eventDate = parseISO(event.start_time);
        return isAfter(eventDate, now) && !isAfter(eventDate, weekFromNow);
      })
      .sort((a, b) => 
        new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
      )
      .slice(0, 5);
  }, [events]);

  if (upcomingEvents.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Upcoming Events</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            No events scheduled in the next 7 days.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Upcoming Events</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {upcomingEvents.map((event) => (
          <div
            key={event.id}
            className="flex items-start gap-3 p-3 rounded-lg cursor-pointer hover:bg-accent/50 transition-colors"
            onClick={() => onEventClick(event)}
          >
            <div
              className="w-1 h-full min-h-[40px] rounded-full shrink-0"
              style={{ backgroundColor: event.color }}
            />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{event.title}</p>
              <p className="text-xs text-muted-foreground">
                {format(parseISO(event.start_time), 'EEE, MMM d')}
                {!event.is_all_day && ` at ${format(parseISO(event.start_time), 'h:mm a')}`}
              </p>
              <Badge variant="secondary" className="mt-1 text-xs">
                {CATEGORY_LABELS[event.category]}
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
