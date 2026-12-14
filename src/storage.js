import { parseImport, serializeRecipes } from './core.js';

export const STORAGE_KEY = 'recipe-book-web:v1';

export function createRecipeStore(storage) {
  return {
    load() {
      const text = storage.getItem(STORAGE_KEY);
      return text === null ? { recipes: [], initialized: false } : { recipes: parseImport(text), initialized: true };
    },
    save(recipes) {
      storage.setItem(STORAGE_KEY, serializeRecipes(recipes));
    }
  };
}
