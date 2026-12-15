import { describe, expect, it } from 'vitest';
import { detectPacks, joinNames, packLabels } from '../src/core/detect';
import { iconPacks } from '../src/core/models';

const project = (texts: Record<string, string>, rootNames: string[] = Object.keys(texts)) => ({ texts, rootNames });
const pkg = (deps: Record<string, string>, dev: Record<string, string> = {}) =>
  JSON.stringify({ name: 'x', dependencies: deps, devDependencies: dev });

describe('project detection', () => {
  it('finds JavaScript frameworks from package.json', () => {
    expect(detectPacks(project({ 'package.json': pkg({ next: '15', react: '19', '@reduxjs/toolkit': '2' }) })).sort()).toEqual(
      ['next', 'react', 'redux'],
    );
    expect(detectPacks(project({ 'package.json': pkg({}, { '@sveltejs/kit': '2' }) }))).toEqual(['svelte']);
    expect(detectPacks(project({ 'package.json': pkg({ '@angular/core': '19', '@nestjs/core': '11' }) })).sort()).toEqual([
      'angular',
      'nest',
    ]);
  });

  it('finds frameworks from their config files', () => {
    expect(detectPacks(project({}, ['nuxt.config.ts', 'astro.config.mjs', 'README.md'])).sort()).toEqual(['astro', 'nuxt']);
    expect(detectPacks(project({ 'angular.json': '{}' }))).toEqual(['angular']);
  });

  it('finds Django, Rails, Laravel, Spring and Flutter', () => {
    expect(detectPacks(project({ 'manage.py': '' }))).toEqual(['django']);
    expect(detectPacks(project({ 'requirements.txt': 'Django==5.1\nrequests' }))).toEqual(['django']);
    expect(detectPacks(project({ 'pyproject.toml': '[tool.poetry.dependencies]\ndjango = "^5.1"' }))).toEqual(['django']);
    expect(detectPacks(project({ 'pyproject.toml': 'dependencies = [\n  "django>=5",\n]' }))).toEqual(['django']);
    expect(detectPacks(project({ Gemfile: "source 'https://rubygems.org'\ngem 'rails', '~> 8.0'" }))).toEqual(['rails']);
    expect(detectPacks(project({ 'composer.json': '{"require":{"laravel/framework":"^11"}}' }))).toEqual(['laravel']);
    expect(detectPacks(project({ 'build.gradle.kts': 'id("org.springframework.boot") version "3.4"\nspring-boot-starter-web' }))).toEqual([
      'spring',
    ]);
    expect(detectPacks(project({ 'pubspec.yaml': 'dependencies:\n  flutter:\n    sdk: flutter' }))).toEqual(['flutter']);
  });

  it('does not guess', () => {
    expect(detectPacks(project({ 'package.json': pkg({ express: '5' }) }))).toEqual([]);
    expect(detectPacks(project({ 'package.json': 'not json' }))).toEqual([]);
    expect(detectPacks(project({ Gemfile: "gem 'sinatra'" }))).toEqual([]);
    expect(detectPacks(project({ 'requirements.txt': 'flask\ndjango-environ-helper-not' }))).toEqual([]);
  });

  it('has a label for every pack and joins names naturally', () => {
    expect(Object.keys(packLabels).sort()).toEqual([...iconPacks].sort());
    expect(joinNames(['React'])).toBe('React');
    expect(joinNames(['Next.js', 'React', 'Redux'])).toBe('Next.js, React and Redux');
  });
});
