// A person who booked on the website or was added by the admin (er_leads).

export type LeadGender = "Female" | "Male";

export type Lead = {
  id: string;
  name: string;
  phone: string;
  /** Website bookings do not ask for these. The admin can add them later. */
  age?: number;
  gender?: LeadGender;
  profession?: string;
  email?: string;
  address?: string;
  /** How many appointments go with the lead when it is deleted. */
  appointmentCount: number;
  createdAt: string;
  updatedAt: string;
};

export type LeadInput = Omit<Lead, "id" | "appointmentCount" | "createdAt" | "updatedAt">;
