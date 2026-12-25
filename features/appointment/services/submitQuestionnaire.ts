import "server-only";
import { getBookingSettings, getQuestions } from "@/features/appointment/services/bookingConfig";
import { createMeetLink } from "@/features/appointment/services/meetLink";
import { getBookedSlot, saveAnswers } from "@/features/appointment/services/questionnaireDb";
import type { QuestionnaireInput } from "@/features/appointment/types/questionnaire";
import { checkQuestionnaire } from "@/features/appointment/utils/questionnaire";
import { UserError } from "@/utils/actionResult";
import { isUuid } from "@/utils/validate";

// Checks the answers, makes the Meet link and saves both. If the link cannot be made nothing is
// saved, so the customer can submit again. `firstSubmit` is true once per appointment: only then
// are the Meet link messages sent.
export async function submitQuestionnaire(appointmentId: string, input: QuestionnaireInput): Promise<{ meetLink: string; firstSubmit: boolean }> {
  const slot = isUuid(appointmentId) ? await getBookedSlot(appointmentId) : null;
  if (!slot) throw new UserError("We could not find this booking.");
  if (slot.answered && slot.meetLink) return { meetLink: slot.meetLink, firstSubmit: false };

  const checked = checkQuestionnaire(input, await getQuestions());
  if (!checked.ok) throw new UserError(checked.error);
  const profile = checked.data;

  // The admin may have made the Meet link already: keep it.
  const { meetingMinutes } = await getBookingSettings();
  const meetLink = slot.meetLink || await createMeetLink({
    appointmentId, name: profile.name, service: slot.service, date: slot.date, time: slot.time, minutes: meetingMinutes,
  }).catch((error) => {
    console.error("Meet link failed", error);
    throw new UserError("We could not create your Google Meet link. Please submit again in a moment.");
  });
  const firstSubmit = await saveAnswers(appointmentId, { ...profile, meetLink });
  if (firstSubmit) return { meetLink, firstSubmit };
  const saved = await getBookedSlot(appointmentId);
  return { meetLink: saved?.meetLink || meetLink, firstSubmit };
}
