export {}

declare global {
  interface Window {
    MXVITheme?: {
      get(): { preference: string; theme: string }
      options: Readonly<Record<string, string>>
      init(scope: ParentNode): void
      set(preference: string): void
    }
  }
}
