export const SupportedLocales = ["en", "fi"] as const

export type Locale = (typeof SupportedLocales)[number]

export const DefaultLocale: Locale = "en"

export const isLocale = (value?: string | null): value is Locale =>
  !!value && (SupportedLocales as readonly string[]).includes(value)

export const Namespaces = {
  translation: "translation",
  workflowSteps: "workflowSteps",
  submissionMetadata: "submissionMetadata",
}
