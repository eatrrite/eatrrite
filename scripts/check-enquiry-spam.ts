import { isPromotionalMessage } from "@/features/contact/utils/isPromotionalMessage";

// Checks the contact form's sales-pitch filter. Run with `bun run check:enquiry`. Sends nothing.
// When a new pitch gets through, add its text to PITCHES first, then a phrase that catches it.

const PITCHES = [
  "Hi,\n\nWhat if there were another way to advertise your website without traditional SEO?\n\nThat's what our keyword-based technology offers.\n\nDiscover a different approach to online promotion. Get in touch today!",
  "We can bring your site to the first page of Google.",
  "I noticed your website's ranking is low. Can we talk?",
  "We offer affordable SEO and web design packages.",
  "Our digital marketing agency helps clinics like yours.",
  "Get more traffic to your website in 30 days.",
  "Want to grow your online business? Reply now.",
  "I would like to publish a guest post on your blog.",
  "We sell high-authority backlinks.",
  "Brands like yours get noticed with smart ads and SEO. Interested?",
  "Struggling with low traffic? The right keywords change everything.",
  "Better visibility and more leads, guaranteed. Let's talk.",
  "Marketing made simple: search engine results without the wait.",
  "Get weight loss clients with SEO, ads, keywords and steady leads.",
];

const GENUINE = [
  "",
  "I want to lose 10 kg after pregnancy. Please call after 6 PM.",
  "I work in digital marketing and sit all day. I have gained weight.",
  "I saw your website on Google and want help with PMOS.",
  "I run an SEO agency and my sugar levels are high. Can you help?",
  "Found you through your Instagram promotion. What does your program include?",
  "Do you offer plans for my business team? We are 20 people in an IT company.",
  "I provide care for my mother, who has diabetes. Is your diet plan online?",
  "I own a store and have no time to cook. How do I rank which foods matter?",
  "I work in marketing. Please call me about your program.",
  "I saw your advertisement. Please share the details.",
  "My job is SEO, ads and marketing, and the stress made me gain weight.",
  "I am stuck in traffic till 8 PM, please call after that.",
  "Can you boost my energy and gut health? Your website looks good.",
];

const missed = PITCHES.filter((message) => !isPromotionalMessage(message));
const wronglyBlocked = GENUINE.filter((message) => isPromotionalMessage(message));

missed.forEach((message) => console.error(`FAIL: pitch got through: ${message}`));
wronglyBlocked.forEach((message) => console.error(`FAIL: genuine enquiry blocked: ${message}`));

if (missed.length > 0 || wronglyBlocked.length > 0) process.exit(1);
console.log(`Enquiry filter OK: ${PITCHES.length} pitches blocked, ${GENUINE.length} genuine enquiries allowed.`);
