import React, { useState } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { format, startOfWeek, endOfWeek, parseISO, isValid } from 'date-fns';
import { useCalendarStore } from '../store/useCalendarStore';
import { ZoomSelector } from './ZoomSelector';
import { YearView } from './YearView';
import { MonthView } from './MonthView';
import { WeekView } from './WeekView';
import { DayView } from './DayView';
import { BacklogSidebar } from './BacklogSidebar';
import { EventModal, EventFormValues } from './EventModal';
import { Event, BacklogLevel } from '../types';
import { WEEK_OPTIONS } from '../lib/dates';
import { backlogEvents, inheritedBacklogEvents } from '../lib/eventQueries';

const SIDEBAR_DROP_PATTERN = /^sidebar-(year|month|week|day)$/;
const CELL_DROP_PATTERN = /^cell-(day|week|month)-(\d{4}-\d{2}-\d{2})$/;

type ModalState =
  | { mode: 'create'; level: BacklogLevel }
  | { mode: 'edit'; event: Event }
  | null;

export const CalendarView: React.FC = () => {
  const events = useCalendarStore((state) => state.events);
  const viewType = useCalendarStore((state) => state.viewType);
  const selectedDate = useCalendarStore((state) => state.selectedDate);
  const addEvent = useCalendarStore((state) => state.addEvent);
  const updateEvent = useCalendarStore((state) => state.updateEvent);
  const deleteEvent = useCalendarStore((state) => state.deleteEvent);
  const assignEventToDay = useCalendarStore((state) => state.assignEventToDay);
  const moveEventToBacklog = useCalendarStore((state) => state.moveEventToBacklog);
  const setViewType = useCalendarStore((state) => state.setViewType);
  const setSelectedDate = useCalendarStore((state) => state.setSelectedDate);
  const navigatePrevious = useCalendarStore((state) => state.navigatePrevious);
  const navigateNext = useCalendarStore((state) => state.navigateNext);

  const [modal, setModal] = useState<ModalState>(null);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const eventId = result.draggableId;
    const destinationId = result.destination.droppableId;

    const sidebarMatch = destinationId.match(SIDEBAR_DROP_PATTERN);
    if (sidebarMatch) {
      // Sidebar drop: move to the current level's backlog, anchored to the viewed period
      moveEventToBacklog(eventId, sidebarMatch[1] as BacklogLevel, selectedDate);
      return;
    }

    const cellMatch = destinationId.match(CELL_DROP_PATTERN);
    if (!cellMatch) return;

    // parseISO parses date-only strings in local time (new Date() would use UTC)
    const target = parseISO(cellMatch[2]);
    if (!isValid(target)) return;

    if (cellMatch[1] === 'day') {
      assignEventToDay(eventId, target);
    } else {
      moveEventToBacklog(eventId, cellMatch[1] as BacklogLevel, target);
    }
  };

  const handleDeleteEvent = (event: Event) => {
    if (window.confirm(`Delete "${event.title}"?`)) {
      deleteEvent(event.id);
    }
  };

  const handleModalSave = (values: EventFormValues) => {
    if (!modal) return;
    if (modal.mode === 'create') {
      addEvent({
        title: values.title,
        description: values.description,
        level: modal.level,
        date: selectedDate,
      });
    } else {
      updateEvent(modal.event.id, values);
    }
    setModal(null);
  };

  const handleModalDelete = () => {
    if (modal?.mode !== 'edit') return;
    if (window.confirm(`Delete "${modal.event.title}"?`)) {
      deleteEvent(modal.event.id);
      setModal(null);
    }
  };

  const openEditModal = (event: Event) => setModal({ mode: 'edit', event });

  const sidebarEvents = backlogEvents(events, viewType, selectedDate);
  const sidebarInheritedEvents = inheritedBacklogEvents(events, viewType, selectedDate);

  const getViewTitle = () => {
    switch (viewType) {
      case 'year':
        return format(selectedDate, 'yyyy');
      case 'month':
        return format(selectedDate, 'MMMM yyyy');
      case 'week': {
        const weekStart = startOfWeek(selectedDate, WEEK_OPTIONS);
        const weekEnd = endOfWeek(selectedDate, WEEK_OPTIONS);
        return `${format(weekStart, 'MMM d')} - ${format(weekEnd, 'MMM d, yyyy')}`;
      }
      case 'day':
        return format(selectedDate, 'EEEE, MMMM d, yyyy');
    }
  };

  const renderCalendarView = () => {
    switch (viewType) {
      case 'year':
        return (
          <YearView
            currentDate={selectedDate}
            onDateClick={setSelectedDate}
            onEditEvent={openEditModal}
          />
        );
      case 'month':
        return (
          <MonthView
            currentDate={selectedDate}
            onDateClick={setSelectedDate}
            onEditEvent={openEditModal}
          />
        );
      case 'week':
        return (
          <WeekView
            currentDate={selectedDate}
            onDateClick={setSelectedDate}
            onEditEvent={openEditModal}
          />
        );
      case 'day':
        return <DayView currentDate={selectedDate} onEditEvent={openEditModal} />;
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 w-full overflow-x-hidden">
        {/* Sticky Navigation Header */}
        <div className="sticky top-0 z-50 bg-gradient-to-br from-purple-900/95 via-blue-900/95 to-indigo-900/95 backdrop-blur-md border-b border-white/10 p-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
              {/* Left: Navigation and View Title */}
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <button
                    onClick={navigatePrevious}
                    className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-white"
                    title="Previous"
                    aria-label="Previous period"
                  >
                    ←
                  </button>
                  <button
                    onClick={() => setSelectedDate(new Date())}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-white"
                  >
                    Today
                  </button>
                  <button
                    onClick={navigateNext}
                    className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-white"
                    title="Next"
                    aria-label="Next period"
                  >
                    →
                  </button>
                </div>
                <h1 className="text-2xl font-bold text-white">{getViewTitle()}</h1>
              </div>

              {/* Right: Zoom Selector */}
              <ZoomSelector viewType={viewType} onViewChange={setViewType} />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="px-6 py-6 w-full overflow-hidden">
          <div className="flex gap-6 w-full max-w-none">
            {/* Calendar View */}
            <div className="flex-1 min-w-0">{renderCalendarView()}</div>

            {/* Sticky Backlog Sidebar */}
            <div className="flex-shrink-0 mr-0">
              <div className="sticky top-24">
                <BacklogSidebar
                  level={viewType}
                  title={`${viewType[0].toUpperCase()}${viewType.slice(1)} Backlog`}
                  events={sidebarEvents}
                  inheritedEvents={sidebarInheritedEvents}
                  onAddEvent={(level) => setModal({ mode: 'create', level })}
                  onEditEvent={openEditModal}
                  onDeleteEvent={handleDeleteEvent}
                />
              </div>
            </div>
          </div>
        </div>

        {modal && (
          <EventModal
            heading={
              modal.mode === 'create'
                ? `New ${modal.level} backlog item`
                : 'Edit event'
            }
            event={modal.mode === 'edit' ? modal.event : undefined}
            onSave={handleModalSave}
            onDelete={modal.mode === 'edit' ? handleModalDelete : undefined}
            onClose={() => setModal(null)}
          />
        )}
      </div>
    </DragDropContext>
  );
};
