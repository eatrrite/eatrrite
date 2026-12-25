import about from "@/constants/about/content.json";
import credentials from "@/constants/about/credentials.json";
import cohort from "@/constants/cohort/content.json";
import contact from "@/constants/contact/content.json";
import home from "@/constants/home/content.json";
import privacy from "@/constants/legal/privacy.json";
import pricing from "@/constants/pricing/content.json";
import programsPage from "@/constants/programs/content.json";
import packages from "@/constants/programs/packages.json";
import programs from "@/constants/programs/programs.json";
import booking from "@/constants/appointment/content.json";

// Every piece of site copy that Cosmic manages. These JSON files are the shape Cosmic data is read
// back into, and the copy the site shows when Cosmic cannot be reached.

// One Cosmic object each. The key is the object type slug.
export const CMS_PAGES = {
  "home-page": home,
  "about-page": about,
  credentials,
  "programs-page": programsPage,
  "pricing-page": pricing,
  "cohort-page": cohort,
  "contact-page": contact,
  "booking-page": booking,
  "privacy-page": privacy,
};

// Many Cosmic objects each, in site order.
export const CMS_COLLECTIONS = { programs, packages };
