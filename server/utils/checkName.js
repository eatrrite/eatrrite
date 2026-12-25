// "  Syed  FARHAN A." becomes ["syed", "farhan"]. Single letters are left out: many people share an initial
function nameWords(name) {
  return name.toLowerCase().split(/[\s.,-]+/).filter((word) => word.length > 1);
}

function countSharedWords(first, second) {
  const secondWords = nameWords(second);
  return nameWords(first).filter((word) => secondWords.includes(word)).length;
}

function isExactName(first, second) {
  return first.trim().toLowerCase() === second.trim().toLowerCase();
}

// True when the names share any word: "Farhan Ahmed" and "Syed Farhan". Family members who share a surname
// match too: the number is the same, so they are kept on one lead
export function checkName(first, second) {
  return isExactName(first, second) || countSharedWords(first, second) > 0;
}

// The lead a customer with this name belongs to, from the leads with the same mobile number, or null.
// When several match: the exact name, then the most shared words, then the oldest lead
export function findLeadByName(leads, name) {
  const exact = leads.find((lead) => isExactName(lead.name, name));
  if (exact) return exact;
  const matching = leads.filter((lead) => checkName(lead.name, name));
  const [closest] = matching.toSorted((a, b) => countSharedWords(b.name, name) - countSharedWords(a.name, name));
  return closest ?? null;
}
