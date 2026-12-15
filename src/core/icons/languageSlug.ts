/** Icon name for a GitHub Linguist language name: `C++` → `cpp`, `C#` → `csharp`, `Objective-C` → `objective-c`. */
export const languageSlug = (name: string): string =>
  name
    .toLowerCase()
    .replace(/\+\+/g, 'pp')
    .replace(/\+/g, 'plus')
    .replace(/#/g, 'sharp')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
