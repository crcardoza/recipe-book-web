import { CATEGORIES, MAX_RECIPES, MAX_BACKUP_BYTES, RecipeError, createRecipe, updateRecipe, removeRecipe, toggleFavorite, filterRecipes, serializeRecipes, parseImport } from './core.js';
import { createRecipeStore } from './storage.js';
import { createDemoRecipes, displayRecipe } from './seed.js';

const { t } = window.i18n;
let lastNotice;
function translatedMessage(message) {
  if (!i18n.es || !message) return message;
  const imported = message.match(/^Imported (\d+) recipes/);
  if (imported) return `Recetas importadas: ${imported[1]}. Tu recetario está listo.`;
  return t(message) === message ? 'Revisa los datos de la receta o el archivo de copia.' : t(message);
}

const byId = id => document.getElementById(id);
const dom = {
  list: byId('recipe-list'), detail: byId('recipe-detail'), count: byId('recipe-count'), summary: byId('results-summary'),
  search: byId('search'), category: byId('category-filter'), favorites: byId('favorites-filter'),
  empty: byId('empty-state'), emptyMessage: byId('empty-message'), notice: byId('notice'),
  dialog: byId('recipe-dialog'), form: byId('recipe-form'), formError: byId('form-error'),
  editorTitle: byId('editor-title'), importFile: byId('import-book')
};
const state = { recipes: [], selectedId: null, editingId: null, favoritesOnly: false, storageBlocked: false };
const store = createRecipeStore({
  getItem: key => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value)
});

function element(tag, className = '', text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function showNotice(message, isError = false) {
  lastNotice = [message, isError];
  dom.notice.textContent = translatedMessage(message);
  dom.notice.className = isError ? 'notice error' : 'notice';
  dom.notice.hidden = !message;
}

function describeError(error) {
  return error instanceof RecipeError ? error.message : 'Your changes could not be saved. Browser storage may be unavailable or full. Export a backup before changing storage settings.';
}

function saveBook(recipes, selectedId, message, allowRecovery = false) {
  if (state.storageBlocked && !allowRecovery) {
    throw new RecipeError('The saved book could not be read. Import a valid backup or choose Restore demo to replace it explicitly.');
  }
  store.save(recipes);
  state.recipes = recipes;
  state.selectedId = selectedId;
  state.storageBlocked = false;
  render();
  showNotice(message);
}

function runAction(action) {
  try {
    action();
  } catch (error) {
    showNotice(describeError(error), true);
  }
}

function selectRecipe(id) {
  state.selectedId = id;
  render();
  byId('detail-title')?.focus({ preventScroll: true });
  if (window.innerWidth <= 600) dom.detail.scrollIntoView({ block: 'start' });
}

function changeFavorite(id) {
  runAction(() => {
    const current = state.recipes.find(recipe => recipe.id === id);
    saveBook(toggleFavorite(state.recipes, id), id, current?.favorite ? 'Removed from favorites.' : 'Added to favorites.');
  });
}

function createCard(recipe) {
  const card = element('article', `recipe-card${recipe.id === state.selectedId ? ' selected' : ''}`);
  const art = element('div', `recipe-illustration tone-${recipe.category.toLowerCase()}`);
  art.setAttribute('aria-hidden', 'true');
  const body = element('div', 'recipe-body');
  const category = element('span', 'category-tag', t(recipe.category));
  const open = element('button', 'recipe-open');
  open.type = 'button';
  open.setAttribute('aria-label', `${t('Open')} ${recipe.title}`);
  open.setAttribute('aria-pressed', String(recipe.id === state.selectedId));
  open.append(element('h3', '', recipe.title));
  open.addEventListener('click', () => selectRecipe(recipe.id));
  const meta = element('div', 'recipe-meta');
  meta.append(element('span', '', `◷ ${recipe.minutes} min`), element('span', '', `${recipe.servings} ${recipe.servings === 1 ? t('serving') : t('servings')}`));
  const footer = element('div', 'card-footer');
  const favorite = element('button', 'card-favorite', recipe.favorite ? '♥' : '♡');
  favorite.type = 'button';
  favorite.setAttribute('aria-label', `${recipe.favorite ? t('Unfavorite') : t('Favorite')} ${recipe.title}`);
  favorite.setAttribute('aria-pressed', String(recipe.favorite));
  favorite.addEventListener('click', () => changeFavorite(recipe.id));
  footer.append(element('span', '', `${recipe.ingredients.length} ${t('ingredients')}`), favorite);
  body.append(category, open, meta, footer);
  card.append(art, body);
  return card;
}

function createDetailSection(title, lines, ordered = false) {
  const section = element('section', 'detail-section');
  const list = element(ordered ? 'ol' : 'ul');
  list.append(...lines.map(line => element('li', '', line)));
  section.append(element('h4', '', title), list);
  return section;
}

function deleteSelectedRecipe(id) {
  const recipe = state.recipes.find(item => item.id === id);
  if (!recipe || !window.confirm(i18n.es ? `¿Eliminar «${displayRecipe(recipe, true).title}» de este navegador? Exporta primero una copia si quieres conservarla.` : `Delete “${recipe.title}”? This removes it from this browser. Export a backup first if you want to keep a copy.`)) return;
  runAction(() => saveBook(removeRecipe(state.recipes, id), null, 'Recipe deleted.'));
}

function renderDetail(recipe) {
  dom.detail.replaceChildren();
  if (!recipe) {
    dom.detail.append(element('p', 'eyebrow', t('A PLACE FOR YOUR FAVORITES')), element('h3', 'detail-title', t('Pick something delicious.')), element('p', 'detail-placeholder', t('Select a recipe to see the ingredients and method. Your next good meal starts with one small idea.')));
    return;
  }
  const eyebrow = element('div', 'detail-eyebrow');
  eyebrow.append(element('span', 'category-tag', t(recipe.category)), element('span', 'category-tag', recipe.favorite ? t('♥ FAVORITE') : t('RECIPE NOTES')));
  const title = element('h3', 'detail-title', recipe.title);
  title.id = 'detail-title';
  title.tabIndex = -1;
  const meta = element('div', 'recipe-meta detail-meta');
  meta.append(element('span', '', `◷ ${recipe.minutes} ${t('minutes')}`), element('span', '', `${recipe.servings} ${recipe.servings === 1 ? t('serving') : t('servings')}`));
  const actions = element('div', 'detail-actions');
  const edit = element('button', '', t('Edit recipe'));
  edit.type = 'button';
  edit.addEventListener('click', () => openEditor(recipe));
  const remove = element('button', 'danger', t('Delete'));
  remove.type = 'button';
  remove.addEventListener('click', () => deleteSelectedRecipe(recipe.id));
  actions.append(edit, remove);
  dom.detail.append(eyebrow, title, meta, createDetailSection(t('Ingredients'), recipe.ingredients), createDetailSection(t('Let’s make it'), recipe.steps, true), actions);
}

function render() {
  const filters = { query: dom.search.value, category: dom.category.value, favoritesOnly: state.favoritesOnly };
  const visible = state.recipes.map(recipe => displayRecipe(recipe, i18n.es));
  const matches = new Set(filterRecipes(visible, filters).map(recipe => recipe.id));
  if (filters.query) {
    for (const row of filterRecipes(state.recipes.map(recipe => displayRecipe(recipe, !i18n.es)), filters)) matches.add(row.id);
  }
  const filtered = visible.filter(recipe => matches.has(recipe.id));
  if (!filtered.some(recipe => recipe.id === state.selectedId)) state.selectedId = filtered[0]?.id ?? null;
  dom.count.textContent = state.recipes.length;
  dom.summary.textContent = i18n.es ? `${filtered.length} ${filtered.length === 1 ? 'receta' : 'recetas'} para preparar` : `${filtered.length} ${filtered.length === 1 ? 'recipe' : 'recipes'} to make your own`;
  dom.list.replaceChildren(...filtered.map(createCard));
  dom.empty.hidden = filtered.length > 0;
  dom.emptyMessage.textContent = state.recipes.length ? t('No recipes match these filters. Try another ingredient or clear the filters.') : t('Your collection is empty. Add a recipe or import a backup to start cooking.');
  dom.favorites.setAttribute('aria-pressed', String(state.favoritesOnly));
  dom.favorites.textContent = state.favoritesOnly ? t('♥ Favorites') : t('♡ Favorites');
  renderDetail(filtered.find(recipe => recipe.id === state.selectedId));
}

function openEditor(recipe = null) {
  state.editorSpanish = i18n.es;
  state.editingId = recipe?.id ?? null;
  dom.form.reset();
  dom.formError.hidden = true;
  dom.formError.textContent = '';
  dom.editorTitle.textContent = recipe ? t('Edit your recipe') : t('Add a recipe');
  if (recipe) {
    for (const field of ['title', 'category', 'minutes', t('servings')]) dom.form.elements[field].value = recipe[field];
    dom.form.elements.ingredients.value = recipe.ingredients.join('\n');
    dom.form.elements.steps.value = recipe.steps.join('\n');
  }
  dom.dialog.showModal();
  dom.form.elements.title.focus();
}

function closeEditor() {
  dom.dialog.close();
  state.editingId = null;
}

function readForm() {
  return Object.fromEntries(new FormData(dom.form));
}

function submitRecipe(event) {
  event.preventDefault();
  try {
    const input = readForm();
    const editing = Boolean(state.editingId);
    let next;
    let id = state.editingId;
    if (editing) {
      const saved = state.recipes.find(recipe => recipe.id === id);
      const shown = displayRecipe(saved, state.editorSpanish);
      for (const field of ['title', 'ingredients', 'steps']) {
        const value = field === 'title' ? shown[field] : shown[field].join('\n');
        if (input[field] === value) input[field] = saved[field];
      }
      next = updateRecipe(state.recipes, id, input);
    } else {
      if (state.recipes.length >= MAX_RECIPES) throw new RecipeError(`Your book can hold up to ${MAX_RECIPES} recipes. Export a backup before starting another book.`);
      const recipe = createRecipe(input);
      id = recipe.id;
      next = [...state.recipes, recipe];
    }
    dom.search.value = '';
    dom.category.value = '';
    state.favoritesOnly = false;
    saveBook(next, id, editing ? 'Recipe updated. Ready to make it again?' : 'Recipe saved. Something good is on the menu.');
    closeEditor();
  } catch (error) {
    dom.formError.dataset.message = describeError(error);
    dom.formError.textContent = translatedMessage(dom.formError.dataset.message);
    dom.formError.hidden = false;
  }
}

function clearFilters() {
  dom.search.value = '';
  dom.category.value = '';
  state.favoritesOnly = false;
  render();
}

function exportBook() {
  runAction(() => {
    const blob = new Blob([serializeRecipes(state.recipes)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = element('a');
    link.href = url;
    link.download = `gather-recipes-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showNotice('Backup exported. Keep the JSON file somewhere safe.');
  });
}

async function importBook(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    if (file.size > MAX_BACKUP_BYTES) throw new RecipeError('Choose a backup smaller than 2 MB.');
    const recipes = parseImport(await file.text());
    if (!window.confirm(i18n.es ? `¿Reemplazar esta colección con las ${recipes.length} recetas importadas? Exporta primero una copia si quieres conservarla.` : `Replace this browser’s current collection with ${recipes.length} imported recipes? Export the current book first if you want to keep it.`)) return;
    saveBook(recipes, null, `Imported ${recipes.length} recipes. Your book is ready.`, true);
    clearFilters();
  } catch (error) {
    showNotice(describeError(error), true);
  } finally {
    event.target.value = '';
  }
}

function restoreDemo() {
  if (!window.confirm(t('Replace this browser’s collection with four demo recipes? Export a backup first to keep your recipes.'))) return;
  runAction(() => {
    saveBook(createDemoRecipes(), null, 'Demo collection restored.', true);
    clearFilters();
  });
}

function bootstrap() {
  for (const category of CATEGORIES) {
    dom.category.add(new Option(t(category), category));
    dom.form.elements.category.add(new Option(t(category), category));
  }
  try {
    const loaded = store.load();
    state.recipes = loaded.initialized ? loaded.recipes : createDemoRecipes();
    if (!loaded.initialized) store.save(state.recipes);
  } catch {
    state.storageBlocked = true;
    state.recipes = [];
    showNotice('The saved collection could not be read. Your existing storage has been left untouched. Import a valid backup or choose Restore demo to replace it. If browser storage is disabled, enable it first.', true);
  }
  byId('add-recipe').addEventListener('click', () => openEditor());
  byId('close-editor').addEventListener('click', closeEditor);
  byId('cancel-editor').addEventListener('click', closeEditor);
  dom.form.addEventListener('submit', submitRecipe);
  dom.search.addEventListener('input', render);
  dom.category.addEventListener('change', render);
  dom.favorites.addEventListener('click', () => { state.favoritesOnly = !state.favoritesOnly; render(); });
  byId('clear-filters').addEventListener('click', clearFilters);
  byId('export-book').addEventListener('click', exportBook);
  byId('import-trigger').addEventListener('click', () => dom.importFile.click());
  dom.importFile.addEventListener('change', importBook);
  byId('restore-demo').addEventListener('click', restoreDemo);
  render();
}

bootstrap();

window.addEventListener('languagechangeapp', () => {
  for (const select of [dom.category, dom.form.elements.category]) {
    for (const option of select.options) if (option.value) option.textContent = t(option.value);
  }
  if (dom.dialog.open) {
    dom.editorTitle.textContent = t(state.editingId ? 'Edit your recipe' : 'Add a recipe');
    if (!dom.formError.hidden) dom.formError.textContent = translatedMessage(dom.formError.dataset.message);
  }
  if (lastNotice) showNotice(...lastNotice);
  render();
});
