// The name of everything loaded in the browser. After a save, the admin calls
// queryClient.invalidateQueries() without a key: one save can change several lists (a lead's name
// is on its appointments), and only what is on screen loads again at once.
export const QUERY_KEYS = {
  // Website
  BOOKING_CONFIG: ["booking-config"],
  SLOTS: ["slots"],
  BOOKING: (id) => ["booking", id],

  // Admin
  PROFILE: ["profile"],
  COUNTS: ["counts"],
  RECENT_LEADS: ["recent-leads"],
  LEADS: ["leads"],
  APPOINTMENTS: ["appointments"],
  QUESTIONNAIRE: (appointmentId) => ["questionnaire", appointmentId],
  HIDDEN_SLOTS: ["hidden-slots"],
  TODOS: ["todos"],
};
