export const toolOptions = {
  category: ['research', 'language', 'math', 'science', 'programming', 'maps', 'design', 'productivity', 'accessibility', 'ai'],
  audience: ['general', 'students', 'teachers'],
  languages: ['ar', 'en'],
  cost: ['free', 'mixed', 'paid', 'unknown'],
  account: ['none', 'optional', 'required', 'unknown'],
  delivery: ['web', 'download', 'browser'],
} as const;
export type ToolFilter = keyof typeof toolOptions;