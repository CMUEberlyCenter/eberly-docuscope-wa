/** Optional language settings used in service requests. */
interface LanguageSettingsRequest {
  user_lang?: string;
  target_lang?: string;
}

interface LtikRequest {
  ltik?: string;
}

/** Notes to prose request. */
export interface NotesRequest extends LanguageSettingsRequest, LtikRequest {
  notes: string;
}

export type ExpectationRequest = {
  /** Index of the expectation in the writing task. */
  index: number;
  /** The user's document. */
  document?: string;
  /** The id of the writing task. */
  writing_task?: string;
  /** Optional LTI key for authentication. */
  ltik?: string;
};
