/** Optional language settings used in service requests. */
interface LanguageSettingsRequest {
  /** The user language from the WTD. */
  user_lang?: string;
  /** The target language from the WTD. */
  target_lang?: string;
}

/** LTI Request interface. */
interface LtikRequest {
  /** The LTI key. */
  ltik?: string;
}

/** Notes to prose/bullets request. */
export interface NotesRequest extends LanguageSettingsRequest, LtikRequest {
  /** User selected text from the document. */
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
