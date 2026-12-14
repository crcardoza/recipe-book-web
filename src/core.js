export const CATEGORIES = Object.freeze(['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack']);
export const MAX_RECIPES = 500;
export const MAX_BACKUP_BYTES = 2 * 1024 * 1024;

export class RecipeError extends Error {
  constructor(message) {
    super(message);
    this.name = 'RecipeError';
  }
}

function requireRecord(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new RecipeError('A recipe must be an object.');
  }
}

function readText(value, label, maximum) {
  if (typeof value !== 'string') throw new RecipeError(`${label} must be text.`);
  const text = value.trim().replace(/\s+/g, ' ');
  if (!text || text.length > maximum) throw new RecipeError(`${label} must contain 1–${maximum} characters.`);
  return text;
}

function readInteger(value, label, maximum) {
  if (typeof value !== 'number' && !(typeof value === 'string' && /^\d+$/.test(value.trim()))) {
    throw new RecipeError(`${label} must be a whole number.`);
  }
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1 || number > maximum) {
    throw new RecipeError(`${label} must be a whole number between 1 and ${maximum}.`);
  }
  return number;
}

function readLines(value, label, maximumLength) {
  const lines = typeof value === 'string' ? value.split(/\r?\n/) : value;
  if (!Array.isArray(lines) || !lines.every(line => typeof line === 'string')) {
    throw new RecipeError(`${label} must be a list of text lines.`);
  }
  const cleaned = lines.map(line => line.trim()).filter(Boolean);
  if (!cleaned.length || cleaned.length > 100 || cleaned.some(line => line.length > maximumLength)) {
    throw new RecipeError(`${label} need 1–100 lines of up to ${maximumLength} characters each.`);
  }
  return cleaned;
}

function readDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) {
    throw new RecipeError('Recipe dates must be ISO timestamps.');
  }
  const date = new Date(value);
  if (Number.isNaN(date.valueOf()) || date.toISOString() !== value) throw new RecipeError('Recipe date is invalid.');
  return value;
}

export function createRecipe(input, { id = globalThis.crypto.randomUUID(), now = new Date().toISOString() } = {}) {
  requireRecord(input);
  if (typeof id !== 'string' || !/^[a-zA-Z0-9-]{1,100}$/.test(id)) throw new RecipeError('Recipe ID is invalid.');
  if (!CATEGORIES.includes(input.category)) throw new RecipeError('Choose one of the available categories.');
  const timestamp = readDate(now);
  return {
    id,
    title: readText(input.title, 'Title', 120),
    category: input.category,
    minutes: readInteger(input.minutes, 'Minutes', 1440),
    servings: readInteger(input.servings, 'Servings', 100),
    ingredients: readLines(input.ingredients, 'Ingredients', 500),
    steps: readLines(input.steps, 'Steps', 2000),
    favorite: false,
    createdAt: timestamp,
    updatedAt: timestamp
  };
}

function findRecipe(recipes, id) {
  const recipe = recipes.find(item => item.id === id);
  if (!recipe) throw new RecipeError('Recipe not found.');
  return recipe;
}

export function updateRecipe(recipes, id, input, now = new Date().toISOString()) {
  const original = findRecipe(recipes, id);
  const timestamp = readDate(now) < original.updatedAt ? original.updatedAt : now;
  const replacement = { ...createRecipe(input, { id, now: timestamp }), favorite: original.favorite, createdAt: original.createdAt };
  return recipes.map(recipe => recipe.id === id ? replacement : recipe);
}

export function removeRecipe(recipes, id) {
  findRecipe(recipes, id);
  return recipes.filter(recipe => recipe.id !== id);
}

export function toggleFavorite(recipes, id, now = new Date().toISOString()) {
  const original = findRecipe(recipes, id);
  const timestamp = readDate(now) < original.updatedAt ? original.updatedAt : now;
  return recipes.map(recipe => recipe.id === id ? { ...recipe, favorite: !recipe.favorite, updatedAt: timestamp } : recipe);
}

function foldText(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
}

export function filterRecipes(recipes, { query = '', category = '', favoritesOnly = false } = {}) {
  const search = foldText(query.trim());
  return recipes.filter(recipe => {
    const matchesText = !search || foldText([recipe.title, ...recipe.ingredients].join(' ')).includes(search);
    return matchesText && (!category || recipe.category === category) && (!favoritesOnly || recipe.favorite);
  }).sort((first, second) => first.title.localeCompare(second.title));
}

function normalizeStoredRecipe(value) {
  requireRecord(value);
  if (typeof value.favorite !== 'boolean') throw new RecipeError('Recipe favorite must be true or false.');
  const createdAt = readDate(value.createdAt);
  const updatedAt = readDate(value.updatedAt);
  if (updatedAt < createdAt) throw new RecipeError('Updated date cannot precede creation date.');
  if (typeof value.id !== 'string') throw new RecipeError('Recipe ID is required.');
  return { ...createRecipe(value, { id: value.id, now: createdAt }), favorite: value.favorite, updatedAt };
}

export function validateRecipes(value) {
  if (!Array.isArray(value) || value.length > MAX_RECIPES) throw new RecipeError(`A book may contain at most ${MAX_RECIPES} recipes.`);
  const recipes = value.map(normalizeStoredRecipe);
  if (new Set(recipes.map(recipe => recipe.id)).size !== recipes.length) throw new RecipeError('A book cannot contain duplicate recipe IDs.');
  return recipes;
}

export function serializeRecipes(recipes) {
  const text = JSON.stringify({ version: 1, recipes: validateRecipes(recipes) }, null, 2);
  checkBackupSize(text);
  return text;
}

function checkBackupSize(text) {
  if (typeof text !== 'string' || new TextEncoder().encode(text).byteLength > MAX_BACKUP_BYTES) {
    throw new RecipeError('A recipe backup must be text smaller than 2 MB.');
  }
}

export function parseImport(text) {
  checkBackupSize(text);
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new RecipeError('Choose a valid JSON backup file.');
  }
  if (!data || data.version !== 1) throw new RecipeError('This backup version is not supported.');
  return validateRecipes(data.recipes);
}
