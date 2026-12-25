// Website pages that emails link to. The addresses must match client/src/constants/routes
export const BOOK_PATH = "/book";

export const confirmedPath = (appointmentId) => `/appointment-confirmed?appointmentId=${appointmentId}`;

export const adminAppointmentPath = (appointmentId) => `/admin/appointments?id=${appointmentId}`;
