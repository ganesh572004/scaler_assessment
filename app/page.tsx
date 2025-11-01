"use client";
import React, { useEffect, useState, useRef } from "react";
// Helper to schedule a notification
function scheduleNotification(event: Event) {
  if (!event.reminderMinutesBefore) return;
  const eventTime = new Date(event.start).getTime();
  const reminderTime = eventTime - event.reminderMinutesBefore * 60 * 1000;
  const now = Date.now();
  const timeout = reminderTime - now;
  if (timeout > 0) {
    setTimeout(() => {
      if (Notification.permission === "granted") {
        new Notification(`Reminder: ${event.title}`, {
          body: `Event starts at ${new Date(event.start).toLocaleTimeString()}`,
        });
      }
    }, timeout);
  }
}
import "../style.css";

type Event = {
  id: string;
  title: string;
  description?: string;
  start: string;
  end: string;
  reminderMinutesBefore?: number | null;
};

const API_BASE = "/api/events";

export default function Page() {
  const [events, setEvents] = useState<Event[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [eventTitle, setEventTitle] = useState("");
  const [eventDesc, setEventDesc] = useState("");
  const [reminder, setReminder] = useState<string>("");
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  // Calendar state for month navigation
  const [calendarDate, setCalendarDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  // Ask for notification permission on mount
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      Notification.requestPermission();
    }
  }, []);

  // Fetch events and schedule notifications
  useEffect(() => {
    fetchEvents();
    // eslint-disable-next-line
  }, [calendarDate]);

  // Schedule notifications for visible events
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
      events.forEach(scheduleNotification);
    }
    // Only reschedule when events change
    // eslint-disable-next-line
  }, [events]);

  async function fetchEvents() {
    // Get first and last day of the visible month
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const start = firstDay.toISOString();
    // Set end to the end of the last day
    const endDate = new Date(lastDay);
    endDate.setHours(23, 59, 59, 999);
    const end = endDate.toISOString();
    const res = await fetch(`${API_BASE}?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`);
    if (res.ok) {
      setEvents(await res.json());
    }
  }

  function openAddModal(date: Date) {
    setSelectedDate(date);
    setEventTitle("");
    setEventDesc("");
    setReminder("");
    setModalMode("add");
    setModalOpen(true);
    setEditingEvent(null);
  }

  function openEditModal(event: Event) {
    setSelectedDate(new Date(event.start));
    setEventTitle(event.title);
    setEventDesc(event.description || "");
  setReminder(event.reminderMinutesBefore?.toString() || "");
    setModalMode("edit");
    setModalOpen(true);
    setEditingEvent(event);
  }

  async function handleDelete() {
    if (editingEvent) {
      await fetch(`${API_BASE}/${editingEvent.id}`, {
        method: "DELETE",
      });
      setModalOpen(false);
      setEventTitle("");
      setEventDesc("");
      setEditingEvent(null);
      await fetchEvents();
    }
  }

  async function handleSave() {
    if (!selectedDate) return;
    if (modalMode === "add") {
      await fetch(API_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: eventTitle,
          description: eventDesc,
          start: selectedDate,
          end: selectedDate,
          reminderMinutesBefore: reminder ? Number(reminder) : null,
        }),
      });
    } else if (modalMode === "edit" && editingEvent) {
      await fetch(API_BASE, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingEvent.id,
          title: eventTitle,
          description: eventDesc,
          start: editingEvent.start,
          end: editingEvent.end,
          reminderMinutesBefore: reminder ? Number(reminder) : null,
        }),
      });
    }
    setModalOpen(false);
    setEventTitle("");
    setEventDesc("");
    setReminder("");
    setEditingEvent(null);
    await fetchEvents();
  }

  function handleCancel() {
    setModalOpen(false);
  }

  // Calendar rendering logic


  function renderCalendar() {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const today = new Date();
    const days = [];
    // Add empty cells for the first day of the week
    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(<div key={"empty-" + i}></div>);
    }
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const date = new Date(year, month, day);
      const isToday =
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear();
      const dayEvents = events.filter(
        (event) => new Date(event.start).toDateString() === date.toDateString()
      );
      days.push(
        <div
          className={"day-cell" + (isToday ? " today" : "")}
          key={day}
          onClick={() => openAddModal(date)}
        >
          <strong>{day}</strong>
          {dayEvents.map((event) => (
            <div
              className="event"
              key={event.id}
              onClick={(ev) => {
                ev.stopPropagation();
                openEditModal(event);
              }}
              title={event.reminderMinutesBefore ? `Reminder: ${event.reminderMinutesBefore} min before` : undefined}
            >
              <span>{event.title}</span>
              {event.reminderMinutesBefore ? (
                <span style={{ fontSize: '0.7em', color: '#facc15', marginLeft: 6 }} title="Reminder">
                  ⏰{event.reminderMinutesBefore}m
                </span>
              ) : null}
            </div>
          ))}
        </div>
      );
    }
    return days;
  }

  function handlePrevMonth() {
    setCalendarDate((prev) => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() - 1);
      return d;
    });
  }
  function handleNextMonth() {
    setCalendarDate((prev) => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() + 1);
      return d;
    });
  }
  function handleToday() {
    const now = new Date();
    setCalendarDate(new Date(now.getFullYear(), now.getMonth(), 1));
  }

  // Month and year label
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <main style={{
      minHeight: '100vh',
      backgroundImage: 'url(/scenery.jpg)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      position: 'relative',
    }}>
      <header>
        <h1>Ganesh Calendar</h1>
      </header>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, margin: "1rem 0" }}>
        <button onClick={handlePrevMonth}>&lt;</button>
        <div style={{ fontWeight: 600, fontSize: "1.2rem" }}>
          {monthNames[calendarDate.getMonth()]} {calendarDate.getFullYear()}
        </div>
        <button onClick={handleNextMonth}>&gt;</button>
        <button onClick={handleToday} style={{ marginLeft: 16 }}>Today</button>
      </div>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: 10,
          background: 'transparent',
          color: '#6366f1',
          fontWeight: 600,
          fontSize: '1rem',
          marginBottom: 4
        }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((w) => (
            <div key={w} style={{ textAlign: 'center', letterSpacing: 1 }}>{w}</div>
          ))}
        </div>
        <div className="calendar-container">{renderCalendar()}</div>
      </div>

      {modalOpen && (
        <div className="modal">
          <div className="modal-content">
            <h2>
              {modalMode === "add"
                ? `Add Event${selectedDate ? " - " + selectedDate.toDateString() : ""}`
                : `Edit Event${selectedDate ? " - " + selectedDate.toDateString() : ""}`}
            </h2>
            <input
              type="text"
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              placeholder="Event Title"
            />
            <textarea
              value={eventDesc}
              onChange={(e) => setEventDesc(e.target.value)}
              placeholder="Description"
            />
            <div className="modal-buttons">
              <button onClick={handleCancel} id="cancelBtn">Cancel</button>
              <button onClick={handleSave} id="saveBtn">Save</button>
              {modalMode === "edit" && (
                <button onClick={handleDelete} id="deleteBtn" style={{ background: '#ef4444', color: '#fff', marginLeft: 8 }}>Delete</button>
              )}
            </div>
            <label style={{ fontSize: '0.95rem', color: '#3b82f6', fontWeight: 500, marginBottom: 4, display: 'block' }}>
              Reminder (minutes before event):
              <input
                type="number"
                min="0"
                value={reminder}
                onChange={e => setReminder(e.target.value)}
                placeholder="e.g. 10"
                style={{ width: '100%', marginTop: 4, marginBottom: 10 }}
              />
            </label>
          </div>
        </div>
      )}
    </main>
  );
}


