// "Asha Rao" gives "Asha", for greetings in emails and WhatsApp messages. Empty stays empty.
export function firstName(name) {
  return name.trim().split(/\s+/)[0];
}
