import { describe, expect, it } from 'vitest';
import { recipes, searchRecipes } from './git-memo.service';

describe('Git memo', () => {
  it('matches all search terms across headings, explanations and syntax', () => {
    expect(searchRecipes('  INSPECT   --staged  ').map(item => item.command)).toEqual(['git diff --staged']);
    expect(searchRecipes('stash without removing')[0].command).toBe('git stash apply');
    expect(searchRecipes('unrelated')).toEqual([]);
  });

  it('exposes each command once when cleared', () => {
    expect(searchRecipes(' ')).toEqual(recipes);
    expect(new Set(recipes.map(item => item.command)).size).toBe(recipes.length);
  });

  it('keeps warnings with history-changing commands even in filtered results', () => {
    for (const item of [...searchRecipes('reset'), ...searchRecipes('--amend')]) {
      expect(item.warning).toBeTruthy();
    }
  });
});
