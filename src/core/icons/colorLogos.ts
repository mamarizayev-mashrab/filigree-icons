/**
 * Two-color brand logos from Devicon (MIT, vendored in `vendor/devicon/`), keyed by icon name.
 * They replace the one-color glyph of these icons; clones and custom colors still use the one-color form.
 * Only flat logos in exactly two brand colors are used (no gradients, no grey or black parts),
 * so they sit in the same flat, Material-like style as the one-color icons.
 */
export const colorLogos: Record<string, string> = {
  'adobe-xd': 'xd-original',
  'after-effects': 'aftereffects-original',
  apl: 'apl-original',
  blender: 'blender-original',
  cairo: 'cairo-original',
  capacitor: 'capacitor-original',
  eslint: 'eslint-original',
  f: 'fsharp-original',
  fish: 'fish-original',
  fsharp: 'fsharp-original',
  'github-actions': 'githubactions-original',
  hcl: 'terraform-original',
  illustrator: 'illustrator-original',
  java: 'java-original',
  karma: 'karma-original',
  netlify: 'netlify-original',
  nim: 'nim-original',
  nix: 'nixos-original',
  'nix-flake': 'nixos-original',
  numpy: 'numpy-original',
  packer: 'packer-original',
  photoshop: 'photoshop-original',
  scala: 'scala-original',
  tauri: 'tauri-original',
  terraform: 'terraform-original',
  'terraform-template': 'terraform-original',
  v: 'vlang-original',
  vagrant: 'vagrant-original',
  vitest: 'vitest-original',
  vue: 'vuejs-original',
  'vue-config': 'vuejs-original',
  // Our own two-tone cut of the Simple Icons (CC0) Python logo: the two snakes in two colors
  python: 'python-twotone',
  webpack: 'webpack-original',
};
