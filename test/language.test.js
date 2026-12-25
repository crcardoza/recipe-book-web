import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoRecipes, displayRecipe } from '../src/seed.js';

test('Spanish previews keep the stored recipe and custom edits intact', () => {
  const [original] = createDemoRecipes();
  const shown = displayRecipe(original, true);
  assert.equal(shown.title, 'Pasta con tomates asados');
  assert.equal(displayRecipe(original, false).title, 'Roasted tomato pasta');
  const edited = { ...original, title: 'My pasta', steps: ['My instructions'], favorite: false };
  const preview = displayRecipe(edited, true);
  assert.equal(preview.title, edited.title);
  assert.deepEqual(preview.steps, edited.steps);
  assert.equal(preview.favorite, false);
  assert.notDeepEqual(preview.ingredients, edited.ingredients);
  const custom = { ...edited, id: 'custom' };
  assert.deepEqual(displayRecipe(custom, true), custom);
});
