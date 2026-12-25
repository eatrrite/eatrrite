// The HTTP methods used in this file
const REQUEST_TYPE = {
  GET: "get",
  POST: "post",
  PUT: "put",
  PATCH: "patch",
  DELETE: "delete",
};

// Backend base URL comes from client/.env (see .env.example).
const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// Addresses that need an id get it in the service: `${url}/${id}`.
export const API_URL = {
  // Site copy from Cosmic
  GET_PAGE: { url: `${BASE}/content/pages`, type: REQUEST_TYPE.GET },
  GET_COLLECTION: { url: `${BASE}/content/collections`, type: REQUEST_TYPE.GET },
  GET_POSTS: { url: `${BASE}/content/posts`, type: REQUEST_TYPE.GET },

  // Booking form and confirmation page. The questionnaire is at /bookings/:id/questionnaire
  GET_BOOKING_CONFIG: { url: `${BASE}/bookings/config`, type: REQUEST_TYPE.GET },
  GET_SLOTS: { url: `${BASE}/bookings/slots`, type: REQUEST_TYPE.GET },
  START_BOOKING: { url: `${BASE}/bookings`, type: REQUEST_TYPE.POST },
  RELEASE_HOLD: { url: `${BASE}/bookings/release`, type: REQUEST_TYPE.POST },
  VERIFY_PAYMENT: { url: `${BASE}/payments/verify`, type: REQUEST_TYPE.POST },
  GET_BOOKING: { url: `${BASE}/bookings`, type: REQUEST_TYPE.GET },
  SUBMIT_QUESTIONNAIRE: { url: `${BASE}/bookings`, type: REQUEST_TYPE.POST },

  // Contact form
  SEND_ENQUIRY: { url: `${BASE}/enquiries`, type: REQUEST_TYPE.POST },

  // Sign-in
  LOGIN: { url: `${BASE}/auth/login`, type: REQUEST_TYPE.POST },
  SIGNUP: { url: `${BASE}/auth/signup`, type: REQUEST_TYPE.POST },
  FORGOT_PASSWORD: { url: `${BASE}/auth/forgot-password`, type: REQUEST_TYPE.POST },
  RESET_PASSWORD: { url: `${BASE}/auth/reset-password`, type: REQUEST_TYPE.POST },
  LOGOUT: { url: `${BASE}/auth/logout`, type: REQUEST_TYPE.POST },
  SEND_MY_RESET_LINK: { url: `${BASE}/auth/my-reset-link`, type: REQUEST_TYPE.POST },

  // Profile and dashboard
  GET_PROFILE: { url: `${BASE}/profile`, type: REQUEST_TYPE.GET },
  UPDATE_PROFILE: { url: `${BASE}/profile`, type: REQUEST_TYPE.PUT },
  GET_RECENT_LEADS: { url: `${BASE}/dashboard/recent-leads`, type: REQUEST_TYPE.GET },
  GET_COUNTS: { url: `${BASE}/dashboard/counts`, type: REQUEST_TYPE.GET },

  // Leads
  GET_LEADS: { url: `${BASE}/leads`, type: REQUEST_TYPE.GET },
  CREATE_LEAD: { url: `${BASE}/leads`, type: REQUEST_TYPE.POST },
  UPDATE_LEAD: { url: `${BASE}/leads`, type: REQUEST_TYPE.PUT },
  DELETE_LEADS: { url: `${BASE}/leads`, type: REQUEST_TYPE.DELETE },

  // Appointments. Payment, Meet link and questionnaire are at /appointments/:id/…
  GET_APPOINTMENTS: { url: `${BASE}/appointments`, type: REQUEST_TYPE.GET },
  CREATE_APPOINTMENT: { url: `${BASE}/appointments`, type: REQUEST_TYPE.POST },
  UPDATE_APPOINTMENT: { url: `${BASE}/appointments`, type: REQUEST_TYPE.PUT },
  DELETE_APPOINTMENTS: { url: `${BASE}/appointments`, type: REQUEST_TYPE.DELETE },
  COMPLETE_APPOINTMENTS: { url: `${BASE}/appointments/complete`, type: REQUEST_TYPE.PATCH },
  UPDATE_PAYMENT: { url: `${BASE}/appointments`, type: REQUEST_TYPE.PATCH },
  CREATE_MEET_LINK: { url: `${BASE}/appointments`, type: REQUEST_TYPE.POST },
  GET_QUESTIONNAIRE: { url: `${BASE}/appointments`, type: REQUEST_TYPE.GET },
  UPDATE_QUESTIONNAIRE: { url: `${BASE}/appointments`, type: REQUEST_TYPE.PUT },

  // Schedule
  UPDATE_SCHEDULE: { url: `${BASE}/schedule`, type: REQUEST_TYPE.PUT },
  GET_HIDDEN_SLOTS: { url: `${BASE}/schedule/hidden-slots`, type: REQUEST_TYPE.GET },
  UPDATE_HIDDEN_SLOT: { url: `${BASE}/schedule/hidden-slots`, type: REQUEST_TYPE.PUT },

  // To-dos. The tick is at /todos/:id/done
  GET_TODOS: { url: `${BASE}/todos`, type: REQUEST_TYPE.GET },
  CREATE_TODO: { url: `${BASE}/todos`, type: REQUEST_TYPE.POST },
  UPDATE_TODO: { url: `${BASE}/todos`, type: REQUEST_TYPE.PUT },
  UPDATE_TODO_DONE: { url: `${BASE}/todos`, type: REQUEST_TYPE.PATCH },
  DELETE_TODO: { url: `${BASE}/todos`, type: REQUEST_TYPE.DELETE },
};
