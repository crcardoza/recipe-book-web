import test from 'node:test';
import assert from 'node:assert/strict';
import { createRecipe, updateRecipe, removeRecipe, toggleFavorite, filterRecipes, serializeRecipes, parseImport } from '../src/core.js';

const input = { title: 'Lemon pasta', category: 'Dinner', minutes: 20, servings: 2, ingredients: 'Pasta\nLemon', steps: 'Boil pasta\nAdd lemon' };
const options = { id: 'recipe-1', now: '2026-12-14T12:00:00.000Z' };

test('creates a normalized recipe without mutating the input', () => {
  const recipe = createRecipe({ ...input, title: '  Lemon pasta  ' }, options);
  assert.equal(recipe.title, 'Lemon pasta');
  assert.deepEqual(recipe.ingredients, ['Pasta', 'Lemon']);
  assert.equal(recipe.favorite, false);
  assert.equal(recipe.createdAt, options.now);
  assert.equal(input.ingredients, 'Pasta\nLemon');
});

test('rejects missing ingredients, unknown categories and invalid quantities', () => {
  for (const changes of [{ ingredients: '' }, { category: 'Unknown' }, { minutes: 0 }, { servings: 1.5 }, { minutes: Infinity }, { title: 'x'.repeat(121) }]) {
    assert.throws(() => createRecipe({ ...input, ...changes }, options));
  }
});

test('updates one recipe while preserving its identity and creation date', () => {
  const original = createRecipe(input, options);
  const updated = updateRecipe([original], original.id, { ...input, title: 'New pasta' }, '2026-12-15T12:00:00.000Z');
  assert.equal(updated[0].title, 'New pasta');
  assert.equal(updated[0].id, original.id);
  assert.equal(updated[0].createdAt, original.createdAt);
  assert.equal(updated[0].updatedAt, '2026-12-15T12:00:00.000Z');
  assert.equal(original.title, 'Lemon pasta');
});

test('reports an unknown recipe instead of silently updating or deleting', () => {
  assert.throws(() => updateRecipe([], 'missing', input, options.now), /not found/);
  assert.throws(() => removeRecipe([], 'missing'), /not found/);
  assert.throws(() => toggleFavorite([], 'missing', options.now), /not found/);
});

test('toggles favorites and removes recipes without changing the original list', () => {
  const original = [createRecipe(input, options)];
  const changed = toggleFavorite(original, 'recipe-1', options.now);
  assert.equal(changed[0].favorite, true);
  assert.equal(original[0].favorite, false);
  assert.deepEqual(removeRecipe(changed, 'recipe-1'), []);
});

test('filters by query, category and favorites together; accent and case insensitive', () => {
  const first = { ...createRecipe({ ...input, title: 'Crème pasta' }, options), favorite: true };
  const second = createRecipe({ ...input, title: 'Apple snack', category: 'Snack' }, { ...options, id: 'recipe-2' });
  assert.deepEqual(filterRecipes([second, first], { query: 'CREME', category: 'Dinner', favoritesOnly: true }), [first]);
  assert.deepEqual(filterRecipes([first, second], { query: 'lemon' }), [second, first]);
  assert.deepEqual(filterRecipes([first, second], { category: 'Breakfast' }), []);
});

test('JSON backup round trips all fields without executing HTML-like recipe text', () => {
  const recipe = createRecipe({ ...input, title: '<img src=x onerror=alert(1)>' }, options);
  assert.deepEqual(parseImport(serializeRecipes([recipe])), [recipe]);
});

test('import rejects corrupted JSON, unsupported format and duplicate IDs', () => {
  const recipe = createRecipe(input, options);
  assert.throws(() => parseImport('{bad'), /valid JSON/);
  assert.throws(() => parseImport(JSON.stringify({ version: 2, recipes: [] })), /version/);
  assert.throws(() => parseImport(JSON.stringify({ version: 1, recipes: [recipe, recipe] })), /duplicate/i);
  assert.throws(() => parseImport(JSON.stringify({ version: 1, recipes: [{ ...recipe, favorite: 'yes' }] })), /favorite/);
  assert.throws(() => parseImport(JSON.stringify({ version: 1, recipes: [{ ...recipe, createdAt: 'not-date' }] })), /date/i);
});

test('import limits recipe count and accepts an empty book', () => {
  assert.deepEqual(parseImport('{"version":1,"recipes":[]}'), []);
  assert.throws(() => parseImport(JSON.stringify({ version: 1, recipes: Array(501).fill({}) })), /500/);
});

test('backups enforce a size limit so saved books remain importable', () => {
  const huge = 'x'.repeat(2 * 1024 * 1024 + 1);
  assert.throws(() => parseImport(huge), /2 MB/);
  const largeRecipe = createRecipe({ ...input, steps: Array(100).fill('x'.repeat(2000)) }, options);
  const book = Array.from({ length: 11 }, (_, index) => ({ ...largeRecipe, id: `large-${index}` }));
  assert.throws(() => serializeRecipes(book), /2 MB/);
});

test('clock changes do not make an existing book impossible to save', () => {
  const recipe = createRecipe(input, options);
  const changed = toggleFavorite([recipe], recipe.id, '2025-01-01T00:00:00.000Z');
  assert.equal(changed[0].updatedAt, recipe.updatedAt);
  assert.deepEqual(parseImport(serializeRecipes(changed)), changed);
});
