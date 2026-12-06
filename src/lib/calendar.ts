import { Show } from "@/types/artist";

function formatDateForCalendar(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function getGoogleCalendarUrl(show: Show, artistName: string): string {
  const start = new Date(show.dateTime);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000); // Default 2h duration

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${artistName} — ${show.title}`,
    dates: `${formatDateForCalendar(start)}/${formatDateForCalendar(end)}`,
    details: show.note
      ? `${show.note}\n\nThông tin chính thức tại website nghệ sĩ.`
      : `Đêm diễn chính thức của ${artistName}.`,
    location: `${show.venue}, ${show.city}`,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadIcsFile(show: Show, artistName: string): void {
  const start = new Date(show.dateTime);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Artist Official//Schedule//VI",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${show.id}@artist-official`,
    `DTSTAMP:${formatDateForCalendar(new Date())}`,
    `DTSTART:${formatDateForCalendar(start)}`,
    `DTEND:${formatDateForCalendar(end)}`,
    `SUMMARY:${artistName} — ${show.title}`,
    `LOCATION:${show.venue}, ${show.city}`,
    `DESCRIPTION:${(show.note || `Đêm diễn của ${artistName}`).replace(/\n/g, "\\n")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${show.id}-schedule.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
