
# Ganesh Calendar

A high-fidelity, fullstack calendar application inspired by Google Calendar, built with Next.js, React, Prisma, and SQLite. Features include event creation, editing, deletion, reminders with browser notifications, and a beautiful scenic background.

## Features

- **Month View Calendar**: Interactive, color-enhanced UI with smooth transitions and animations.
- **Event Management**: Create, edit, and delete events with instant UI updates.
- **Reminders**: Set reminders for events; receive browser notifications before events start.
- **Scenic Background**: Customizable background image for a modern look.
- **Backend Persistence**: All events are stored in a SQLite database via Prisma ORM.
- **API Endpoints**:
  - `GET /api/events?start=ISO&end=ISO` — fetch events in a date range
  - `POST /api/events` — create event
  - `DELETE /api/events/[id]` — delete event
- **Responsive Design**: Works on desktop and mobile.
- **Custom Branding**: "Ganesh Calendar" title and theme.

## Setup & Run

1. **Install dependencies:**
  ```bash
  npm install
  ```
2. **Generate Prisma client and run migrations:**
  ```bash
  npx prisma generate
  npx prisma migrate dev --name init
  ```
  This will create `prisma/dev.db`.
3. **Start the development server:**
  ```bash
  npm run dev
  ```
4. **Open your browser:**  
  Visit [http://localhost:3000](http://localhost:3000)

## Technologies Used

- **Next.js** (App Router)
- **React** (UI library)
- **Prisma** + **SQLite** (ORM and database)
- **Tailwind CSS** (styling)
- **date-fns** (date utilities)
- **Browser Notification API** (reminders)
- **Framer Motion** (animations)

## Event Model

See `prisma/schema.prisma` for the full model. Key fields:
- `title`, `description`, `start`, `end`, `allDay`, `color`, `recurrenceRule`, `reminderMinutesBefore`

## Customization

- **Background Image:** Replace `public/scenery.jpg` with your own image for a personalized look.
- **Branding:** All UI elements use "Ganesh Calendar" branding.

## Future Enhancements

- Week/Day views with drag-and-drop
- Full recurrence support
- Shared calendars and invites
- Accessibility improvements

## License

This project is for educational and personal use.
  - https://github.com/Naman-Bhalla/
  - https://github.com/raun/

## Notes
This starter is intentionally minimal but complete enough to run. It is ready for you to expand to fully match Google Calendar's UX within the 24-hour assignment window.

