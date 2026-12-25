// Every page address of the site, in one place. API addresses: constants/API.js.
// Old addresses and their 301s: constants/routes/redirects.js. This file imports nothing, so
// next.config.js can load it through redirects.js.

// Public pages.
export const ROUTES = {
  home: "/",
  about: "/about",
  doctors: "/about/doctors",
  programs: "/programs",
  pricing: "/pricing",
  blog: "/blog",
  contact: "/contact",
  book: "/book",
  media: "/media",
  privacy: "/privacy-policy",
  appointmentConfirmed: "/appointment-confirmed",
  cohort: "/cohort",
};

// Admin pages. `root` opens the dashboard. The sign-in pages are open to everyone; every other
// admin page needs an admin session (AdminGuard).
export const ADMIN_ROUTES = {
  root: "/admin",
  login: "/admin/login",
  signup: "/admin/signup",
  forgotPassword: "/admin/forgot-password",
  resetPassword: "/admin/reset-password",
  dashboard: "/admin/dashboard",
  schedule: "/admin/schedule",
  leads: "/admin/leads",
  appointments: "/admin/appointments",
  calendar: "/admin/calendar",
  account: "/admin/account",
};

// Addresses that need a slug or id.
export const programPath = (slug) => `${ROUTES.programs}/${slug}`;

export const blogPath = (slug) => `${ROUTES.blog}/${slug}`;

export const confirmedPath = (appointmentId) =>
  `${ROUTES.appointmentConfirmed}?appointmentId=${appointmentId}`;

// One appointment's details in the admin. Linked from the team's booking email and WhatsApp
// message (the WhatsApp button holds the same address, ending in the id).
export const adminAppointmentPath = (appointmentId) => `${ADMIN_ROUTES.appointments}?id=${appointmentId}`;

// One lead's details in the admin.
export const adminLeadPath = (leadId) => `${ADMIN_ROUTES.leads}?id=${leadId}`;

export const NAV_LINKS = [
  { label: "Home", href: ROUTES.home },
  {
    label: "About",
    href: ROUTES.about,
    children: [
      { label: "Founder's Story", href: ROUTES.about },
      { label: "Doctors on Board", href: ROUTES.doctors },
    ],
  },
  { label: "Programs", href: ROUTES.programs },
  { label: "Pricing", href: ROUTES.pricing },
  { label: "Blog", href: ROUTES.blog },
  { label: "Contact", href: ROUTES.contact },
];

// Site footer links.
export const FOOTER_LINKS = [
  { label: "Home", href: ROUTES.home },
  { label: "About Us", href: ROUTES.about },
  { label: "Programs", href: ROUTES.programs },
  { label: "Pricing", href: ROUTES.pricing },
  { label: "Blog", href: ROUTES.blog },
  { label: "Appointment", href: ROUTES.book },
  { label: "Contact", href: ROUTES.contact },
];
