import {
  AI_UNAVAILABLE_MESSAGE,
  normalizeInfinitive,
  VerbSheetSchema,
  withCanonicalTenseLabels,
  type VerbSheet,
} from "@lexio/shared";
import { z } from "zod";
import { AppError } from "../errors";

const ReviewPayloadSchema = z.object({
  approved: z.boolean(),
  reviewNote: z.string().optional().default(""),
  sheet: z.unknown(),
});

/**
 * Accepts the reviewer's sheet only when it is the same verb and passes the
 * same contract as a generated sheet. The draft is not returned from here.
 */
export function applyReview(original: VerbSheet, input: unknown): VerbSheet {
  const parsed = ReviewPayloadSchema.parse(input);
  const reviewed = withCanonicalTenseLabels(VerbSheetSchema.parse(parsed.sheet));
  const infinitive = normalizeInfinitive(reviewed.infinitive);
  if (infinitive !== original.infinitive) {
    throw new AppError(
      502,
      AI_UNAVAILABLE_MESSAGE,
      "AI_REVIEW",
      `review changed the infinitive to ${infinitive}`,
    );
  }
  if (!reviewed.facts || !reviewed.studyTips) {
    throw new AppError(
      502,
      AI_UNAVAILABLE_MESSAGE,
      "AI_REVIEW",
      "review omitted learner facts or tips",
    );
  }
  const isIrregularVerb = reviewed.tenses.some((tense) => tense.rows.some((row) => row.isIrregular));
  return { ...reviewed, infinitive, isIrregularVerb };
}
