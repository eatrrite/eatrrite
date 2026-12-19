// Two checks for sales pitches: a whole sales phrase, or several different sales words.
// After changing a list or a limit, run `bun run check:enquiry`.

// One match is enough to block, so each pattern is a whole phrase, never a lone word.
const SALES_PHRASES = [
  // "advertise your website", "grow your online business"
  /\b(advertise|promote|rank|optimi[sz]e|redesign|revamp|boost|grow|scale|market)\s+your\s+(\w+\s+)?(website|site|business|brand|company|store)\b/,
  // "traffic to your website", "SEO for your business"
  /\b(seo|traffic|visitors|leads|backlinks|rankings?|marketing|advertising)\s+(for|to|on)\s+your\s+(\w+\s+)?(website|site|business|brand|company|store)\b/,
  // "your website's ranking", "your Google rankings"
  /\byour\s+(website'?s?|site'?s?|google|search|seo)\s+(seo|traffic|rankings?|visibility)\b/,
  // "we offer SEO", "our digital marketing services"
  /\b(we|i)\s+(can\s+)?(offer|provide|sell|speciali[sz]e\s+in)\s+(\w+\s+){0,3}(seo|backlinks|web\s+design|web\s+development|marketing|advertising|lead\s+generation)\b/,
  /\bour\s+(\w+\s+){0,2}(seo|marketing|advertising|web\s+design|web\s+development|lead\s+generation)\s+(services?|agency|team|company|packages?|experts?)\b/,
  // "first page of Google", "rank #1 on Google"
  /\b(first|top)\s+page\s+(of|on)\s+google\b/,
  /\brank\s+(\S+\s+){0,3}(on|in)\s+google\b/,
  // Link sellers
  /\b(buy|sell|quality|high[\s-]authority)\s+backlinks\b/,
  /\b(sponsored|paid|guest)\s+posts?\s+(on|for)\s+your\b/,
];

// Each line is one sales word and its other forms. A pitch uses several, in any order. One alone
// never blocks: "I work in marketing" is a genuine enquiry.
const SALES_WORDS = [
  /\b(seo|search\s+engines?)\b/,
  /\b(marketing|marketers?)\b/,
  /\b(ads|advert\w*|promot\w*)\b/,
  /\btraffic\b/,
  /\b(rankings?|ranked|serp)\b/,
  /\b(backlinks?|link\s+building|guest\s+posts?)\b/,
  /\b(leads|lead\s+generation)\b/,
  /\b(visibility|online\s+presence)\b/,
  /\bkeywords?\b/,
  /\b(web|website|app)\s+(design\w*|develop\w*|redesign)\b/,
];

// A message about health is probably genuine, even from someone who works in marketing.
const HEALTH_WORDS =
  /\b(weight|kgs?|diet\w*|nutrition\w*|food|eat\w*|meals?|sugar|diabet\w*|thyroid|pmos|pcos|pcod|periods?|menopause|perimenopause|hormon\w*|gut|bloat\w*|acidity|digesti\w*|cholesterol|bp|pregnan\w*|health|stress\w*|sleep)\b/;

const SALES_WORD_LIMIT = 2;
const SALES_WORD_LIMIT_WITH_HEALTH = 4;

function hasTooManySalesWords(text: string): boolean {
  const count = SALES_WORDS.filter((word) => word.test(text)).length;
  const limit = HEALTH_WORDS.test(text) ? SALES_WORD_LIMIT_WITH_HEALTH : SALES_WORD_LIMIT;
  return count >= limit;
}

// True when the contact form's message is a sales pitch to the business, not an enquiry.
export function isPromotionalMessage(message: string): boolean {
  const plain = message.toLowerCase().replace(/[’‘]/g, "'");
  return SALES_PHRASES.some((phrase) => phrase.test(plain)) || hasTooManySalesWords(plain);
}
