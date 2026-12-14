import test from 'node:test';
import assert from 'node:assert/strict';
import { createRecipeStore, STORAGE_KEY } from '../src/storage.js';
import { createDemoRecipes } from '../src/seed.js';

function memoryStorage() {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

test('a missing book is distinguishable from an intentionally empty saved book', () => {
  const store = createRecipeStore(memoryStorage());
  assert.deepEqual(store.load(), { recipes: [], initialized: false });
  store.save([]);
  assert.deepEqual(store.load(), { recipes: [], initialized: true });
});

test('saved recipes survive a new storage adapter instance', () => {
  const storage = memoryStorage();
  const recipes = createDemoRecipes();
  createRecipeStore(storage).save(recipes);
  assert.deepEqual(createRecipeStore(storage).load(), { recipes, initialized: true });
});

test('corrupted storage is reported and never overwritten while loading', () => {
  const storage = memoryStorage();
  storage.setItem(STORAGE_KEY, '{corrupt');
  assert.throws(() => createRecipeStore(storage).load());
  assert.equal(storage.getItem(STORAGE_KEY), '{corrupt');
});

test('unavailable storage and quota errors propagate to the user interface', () => {
  const storage = { getItem() { throw new Error('Access denied'); }, setItem() { throw new Error('Quota exceeded'); } };
  const store = createRecipeStore(storage);
  assert.throws(() => store.load(), /Access denied/);
  assert.throws(() => store.save([]), /Quota exceeded/);
});
