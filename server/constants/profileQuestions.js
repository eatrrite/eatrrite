/** Profile keys asked on the public questionnaire; filled from booking/lead elsewhere. */
const PROFILE_QUESTION_KEYS = ["name", "age", "gender"];

export function isProfileQuestionKey(key) {
  return (PROFILE_QUESTION_KEYS).includes(key);
}
