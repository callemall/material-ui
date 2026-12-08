import * as React from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { EventCalendar } from '@mui/x-scheduler/event-calendar';
import type { SchedulerEvent, SchedulerResource } from '@mui/x-scheduler/models';
import { EventTimelinePremium } from '@mui/x-scheduler-premium/event-timeline-premium';
import { HighlightedCode } from '@mui/internal-core-docs/HighlightedCode';
import { Frame } from '@mui/internal-core-docs/AppLayout';

const resources: SchedulerResource[] = [
  { id: 'product', title: 'Product', eventColor: 'blue' },
  { id: 'design', title: 'Design', eventColor: 'purple' },
  { id: 'company', title: 'Company', eventColor: 'teal' },
];

const initialEvents: SchedulerEvent[] = [
  {
    id: 1,
    title: 'Sprint planning',
    start: '2026-01-05T10:00:00',
    end: '2026-01-05T11:30:00',
    resource: 'product',
  },
  {
    id: 2,
    title: 'Design review',
    start: '2026-01-07T14:00:00',
    end: '2026-01-07T15:00:00',
    resource: 'design',
  },
  {
    id: 3,
    title: 'Team offsite',
    start: '2026-01-13',
    end: '2026-01-16',
    allDay: true,
    resource: 'company',
  },
  {
    id: 4,
    title: 'Customer interview',
    start: '2026-01-16T09:30:00',
    end: '2026-01-16T10:15:00',
    resource: 'product',
  },
  {
    id: 5,
    title: 'Usability testing',
    start: '2026-01-20T13:00:00',
    end: '2026-01-20T16:00:00',
    resource: 'design',
  },
  {
    id: 6,
    title: 'Release retro',
    start: '2026-01-22T11:00:00',
    end: '2026-01-22T12:00:00',
    resource: 'product',
  },
  {
    id: 7,
    title: 'All-hands',
    start: '2026-01-29T16:00:00',
    end: '2026-01-29T17:00:00',
    resource: 'company',
  },
];

const initialTimelineEvents: SchedulerEvent[] = [
  {
    id: 1,
    title: 'Discovery',
    start: '2026-01-12T09:00:00',
    end: '2026-01-14T17:00:00',
    resource: 'product',
  },
  {
    id: 2,
    title: 'Wireframes',
    start: '2026-01-13T09:00:00',
    end: '2026-01-15T17:00:00',
    resource: 'design',
  },
  {
    id: 3,
    title: 'Team offsite',
    start: '2026-01-15T09:00:00',
    end: '2026-01-16T17:00:00',
    resource: 'company',
  },
  {
    id: 4,
    title: 'Roadmap',
    start: '2026-01-15T09:00:00',
    end: '2026-01-16T17:00:00',
    resource: 'product',
  },
  {
    id: 5,
    title: 'Hiring',
    start: '2026-01-12T09:00:00',
    end: '2026-01-13T17:00:00',
    resource: 'company',
  },
];

const defaultVisibleDate = new Date(2026, 0, 12);

const resourcesCode = `resources={[
    { id: 'product', title: 'Product', eventColor: 'blue' },
    { id: 'design', title: 'Design', eventColor: 'purple' },
    { id: 'company', title: 'Company', eventColor: 'teal' },
  ]}`;

const code = {
  calendar: `
<EventCalendar
  events={events}
  onEventsChange={setEvents}
  ${resourcesCode}
  defaultView="month"
  defaultPreferences={{ showWeekends: false, isSidePanelOpen: false }}
/>`,
  timeline: `
<EventTimelinePremium
  events={events}
  onEventsChange={setEvents}
  ${resourcesCode}
  resourceColumnLabel="Team"
  defaultPreset="dayAndMonth"
  presets={['dayAndMonth']}
/>`,
};

type SchedulerComponent = keyof typeof code;

export default function XSchedulerDemo() {
  const [events, setEvents] = React.useState<SchedulerEvent[]>(initialEvents);
  const [timelineEvents, setTimelineEvents] =
    React.useState<SchedulerEvent[]>(initialTimelineEvents);
  const [component, setComponent] = React.useState<SchedulerComponent>('calendar');

  return (
    <Frame sx={{ height: '100%' }}>
      <Frame.Demo sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          <ToggleButtonGroup
            size="small"
            color="primary"
            exclusive
            value={component}
            onChange={(event, value: SchedulerComponent | null) => {
              if (value !== null) {
                setComponent(value);
              }
            }}
            aria-label="Scheduler component"
            sx={(theme) => ({
              bgcolor: '#FFF',
              '& .MuiToggleButton-root': { py: 0.25, px: 1.5, textTransform: 'none' },
              ...theme.applyDarkStyles({ bgcolor: 'primaryDark.900' }),
            })}
          >
            <ToggleButton value="calendar">Event Calendar</ToggleButton>
            <ToggleButton value="timeline">Event Timeline</ToggleButton>
          </ToggleButtonGroup>
        </Box>
        <Paper
          variant="outlined"
          sx={(theme) => ({
            height: component === 'calendar' ? 520 : 300,
            maxWidth: '100%',
            mx: 'auto',
            overflow: 'hidden',
            bgcolor: '#FFF',
            borderRadius: '8px',
            ...theme.applyDarkStyles({
              bgcolor: 'primaryDark.900',
            }),
          })}
        >
          {component === 'calendar' ? (
            <EventCalendar
              events={events}
              onEventsChange={setEvents}
              resources={resources}
              defaultView="month"
              defaultVisibleDate={defaultVisibleDate}
              defaultPreferences={{ showWeekends: false, isSidePanelOpen: false }}
            />
          ) : (
            <EventTimelinePremium
              events={timelineEvents}
              onEventsChange={setTimelineEvents}
              resources={resources}
              resourceColumnLabel="Team"
              defaultVisibleDate={defaultVisibleDate}
              defaultPreset="dayAndMonth"
              presets={['dayAndMonth']}
            />
          )}
        </Paper>
      </Frame.Demo>
      <Frame.Info data-mui-color-scheme="dark" sx={{ maxHeight: 300, overflow: 'auto' }}>
        <HighlightedCode copyButtonHidden plainStyle code={code[component]} language="jsx" />
      </Frame.Info>
    </Frame>
  );
}
