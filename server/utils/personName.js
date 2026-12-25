// Words people often leave out at the start of their name
const TITLES = [
  "syed", "sayed", "sayyed", "syeda", "mohammed", "mohammad", "muhammad", "mohamed", "mohd", "md",
  "shaikh", "sheikh", "shaik", "sk", "mr", "mrs", "ms", "miss", "dr", "shri", "smt", "kumari",
];

// "  Farhan   AHMED " becomes ["farhan", "ahmed"]
function nameWords(name) {
  return name.toLowerCase().split(/[\s.]+/).filter(Boolean);
}

// "Syed Farhan" becomes ["farhan"]. A name that is only titles stays as it is
function wordsWithoutTitles(name) {
  const words = nameWords(name);
  const start = words.findIndex((word) => !TITLES.includes(word));
  return start === -1 ? words : words.slice(start);
}

export function isExactName(first, second) {
  return nameWords(first).join(" ") === nameWords(second).join(" ");
}

// True for the same name, or when one is the start of the other: "Farhan" and "Farhan Ahmed".
// Titles do not count, so "Farhan" and "Syed Farhan" match too.
// "Rahul Patil" and "Asha Rahul Patil" are two people, so only the start counts
export function isSamePerson(first, second) {
  const firstWords = wordsWithoutTitles(first);
  const secondWords = wordsWithoutTitles(second);
  const length = Math.min(firstWords.length, secondWords.length);
  return length > 0 && firstWords.slice(0, length).join(" ") === secondWords.slice(0, length).join(" ");
}

// The name with more words, or the saved one when both have the same number
export function fullerName(saved, typed) {
  return nameWords(typed).length > nameWords(saved).length ? typed : saved;
}

// The lead a customer with this name belongs to, from the leads with the same mobile number, or null.
// When a half name fits several leads we cannot know which person it is, so it fits none
export function findLeadByName(leads, name) {
  const exact = leads.find((lead) => isExactName(lead.name, name));
  if (exact) return exact;
  const similar = leads.filter((lead) => isSamePerson(lead.name, name));
  return similar.length === 1 ? similar[0] : null;
}
