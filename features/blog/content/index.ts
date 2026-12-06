import type { Article } from "@/features/blog/types/article";
import { whyNothingWorksAfterEveryDiet } from "@/features/blog/content/why-nothing-works-after-every-diet";
import { nutritionIsNotWeightLoss } from "@/features/blog/content/nutrition-is-not-weight-loss";
import { rippleEffectOfEatingRight } from "@/features/blog/content/ripple-effect-of-eating-right";
import { loseWeightWithoutGivingUpIndianFood } from "@/features/blog/content/lose-weight-without-giving-up-indian-food";
import { whyYouBloatFiveEverydayHabits } from "@/features/blog/content/why-you-bloat-five-everyday-habits";
import { gutHealthAndEmotions } from "@/features/blog/content/gut-health-and-emotions";
import { pmosJustLoseWeightAdvice } from "@/features/blog/content/pmos-just-lose-weight-advice";
import { perimenopauseSignsWomenIgnore } from "@/features/blog/content/perimenopause-signs-women-ignore";
import { festiveSeasonEatingWithoutGuilt } from "@/features/blog/content/festive-season-eating-without-guilt";
import { firstNutritionConsultationWhatToExpect } from "@/features/blog/content/first-nutrition-consultation-what-to-expect";

// Every article, in the order of "Eat Rrite Blogs - Set 1": the first import into Cosmic
// (bun run cms:import-posts) and the copy shown if Cosmic cannot be reached.
export const ARTICLES: readonly Article[] = [
  whyNothingWorksAfterEveryDiet,
  nutritionIsNotWeightLoss,
  rippleEffectOfEatingRight,
  loseWeightWithoutGivingUpIndianFood,
  whyYouBloatFiveEverydayHabits,
  gutHealthAndEmotions,
  pmosJustLoseWeightAdvice,
  perimenopauseSignsWomenIgnore,
  festiveSeasonEatingWithoutGuilt,
  firstNutritionConsultationWhatToExpect,
];
