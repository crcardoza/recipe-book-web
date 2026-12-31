// Capture only the initial interface. Dynamic views translate their own labels,
// keeping visitor input, URLs and saved data out of the dictionary.
(() => {
  const translations = {
    "Portfolio": "Portafolio",
    "200 g pasta\n1 lemon\n2 tbsp olive oil": "200 g de pasta\n1 limón\n2 cucharadas de aceite de oliva",
    "Bring a pot of water to a boil.\nCook the pasta until tender.": "Hierve agua en una olla.\nCuece la pasta hasta que esté tierna.",
    "A personal recipe organizer with favorites, search, and portable backups.": "Un recetario personal con favoritos, búsquedas y copias de seguridad.",
    "Gather · Your recipe book": "Gather · Tu recetario",
    "Skip to recipes": "Ir a las recetas",
    "Gather home": "Inicio de Gather",
    "GOOD FOOD, KEPT CLOSE.": "TUS RECETAS, SIEMPRE A MANO.",
    "View source": "Ver código",
    "YOUR PERSONAL KITCHEN COMPANION": "TU AYUDA EN LA COCINA",
    "A little inspiration.": "Un poco de inspiración.",
    "A lot of": "Mucho",
    "good food.": "sabor.",
    "Save the recipes you love. Find your next favorite.": "Guarda tus recetas preferidas y descubre nuevos sabores.",
    "A small place for everything worth making again.": "Un espacio para los platos que quieres volver a preparar.",
    "Add a recipe": "Agregar receta",
    "made to be shared": "para compartir",
    "your kind of cooking": "cocina a tu gusto",
    "COLLECT. COOK. REPEAT.": "GUARDA. COCINA. REPITE.",
    "Your recipe collection": "Tu recetario",
    "Export backup ↓": "Exportar copia ↓",
    "Import backup ↑": "Importar copia ↑",
    "Restore demo": "Restaurar demo",
    "Search recipe names or ingredients": "Buscar recetas por nombre o ingrediente",
    "Search recipes or ingredients…": "Buscar recetas o ingredientes…",
    "Filter category": "Filtrar por categoría",
    "All categories": "Todas las categorías",
    "♡ Favorites": "♡ Favoritas",
    "Something delicious starts here.": "Algo delicioso empieza aquí.",
    "Add your first recipe or try another search.": "Agrega tu primera receta o prueba otra búsqueda.",
    "Clear filters": "Quitar filtros",
    "Selected recipe": "Receta seleccionada",
    "Made for the recipes you come back to.": "Para las recetas que siempre vuelves a preparar.",
    "Saved in this browser · Export a backup to keep a copy.": "Guardado en este navegador · Exporta una copia de seguridad.",
    "MAKE IT YOURS": "DALE TU TOQUE",
    "Close recipe editor": "Cerrar editor de recetas",
    "Recipe name": "Nombre de la receta",
    "Something worth making again": "Algo que quieras volver a preparar",
    "Category": "Categoría",
    "Minutes": "Minutos",
    "Servings": "Porciones",
    "Ingredients": "Ingredientes",
    "One ingredient per line": "Un ingrediente por línea",
    "Method": "Preparación",
    "One step per line": "Un paso por línea",
    "Cancel": "Cancelar",
    "Save recipe": "Guardar receta",
    "Breakfast": "Desayuno",
    "Lunch": "Almuerzo",
    "Dinner": "Cena",
    "Dessert": "Postre",
    "Snack": "Merienda",
    "Open": "Abrir",
    "serving": "porción",
    "servings": "porciones",
    "Unfavorite": "Quitar de favoritas",
    "Favorite": "Agregar a favoritas",
    "ingredients": "ingredientes",
    "minutes": "minutos",
    "A PLACE FOR YOUR FAVORITES": "UN LUGAR PARA TUS FAVORITAS",
    "Pick something delicious.": "Elige algo delicioso.",
    "Select a recipe to see the ingredients and method. Your next good meal starts with one small idea.": "Selecciona una receta para ver los ingredientes y cómo prepararla.",
    "♥ FAVORITE": "♥ FAVORITA",
    "RECIPE NOTES": "DETALLES",
    "Edit recipe": "Editar receta",
    "Delete": "Eliminar",
    "Let’s make it": "Preparación",
    "No recipes match these filters. Try another ingredient or clear the filters.": "No hay recetas con estos filtros. Prueba otro ingrediente o quita los filtros.",
    "Your collection is empty. Add a recipe or import a backup to start cooking.": "Tu colección está vacía. Agrega una receta o importa una copia.",
    "♥ Favorites": "♥ Favoritas",
    "Edit your recipe": "Editar receta",
    "Removed from favorites.": "Se quitó de favoritas.",
    "Added to favorites.": "Se agregó a favoritas.",
    "Recipe deleted.": "Receta eliminada.",
    "Recipe updated. Ready to make it again?": "Receta actualizada. ¿La preparamos de nuevo?",
    "Recipe saved. Something good is on the menu.": "Receta guardada. ¡Buen provecho!",
    "Backup exported. Keep the JSON file somewhere safe.": "Copia exportada. Guarda el archivo JSON en un lugar seguro.",
    "Choose a backup smaller than 2 MB.": "Elige una copia de menos de 2 MB.",
    "Replace this browser’s collection with four demo recipes? Export a backup first to keep your recipes.": "¿Reemplazar tu colección por cuatro recetas de ejemplo? Exporta primero una copia para conservar tus recetas.",
    "Demo collection restored.": "Se restauraron las recetas de ejemplo.",
    "Your changes could not be saved. Browser storage may be unavailable or full. Export a backup before changing storage settings.": "No se pudieron guardar los cambios. El almacenamiento puede estar lleno o desactivado. Exporta una copia antes de cambiar la configuración.",
    "The saved book could not be read. Import a valid backup or choose Restore demo to replace it explicitly.": "No se pudo leer el recetario. Importa una copia válida o selecciona «Restaurar demo» para reemplazarlo.",
    "The saved collection could not be read. Your existing storage has been left untouched. Import a valid backup or choose Restore demo to replace it. If browser storage is disabled, enable it first.": "No se pudo leer la colección. Tus datos siguen intactos. Habilita el almacenamiento del navegador, importa una copia válida o selecciona «Restaurar demo» para reemplazar la colección.",
    "Choose a valid JSON backup file.": "Elige un archivo de copia JSON válido.",
    "This backup version is not supported.": "Esta versión de la copia no es compatible.",
    "A book cannot contain duplicate recipe IDs.": "La colección contiene identificadores repetidos.",
    "Choose one of the available categories.": "Elige una categoría de la lista.",
    "Title must contain 1–120 characters.": "El nombre debe tener de 1 a 120 caracteres.",
    "Ingredients need 1–100 lines of up to 500 characters each.": "Agrega entre 1 y 100 ingredientes, con hasta 500 caracteres por línea.",
    "Steps need 1–100 lines of up to 2000 characters each.": "Agrega entre 1 y 100 pasos, con hasta 2000 caracteres por línea.",
    "Your book can hold up to 500 recipes. Export a backup before starting another book.": "El límite es de 500 recetas. Exporta una copia antes de empezar otro recetario."
  };
  const hosted = /(^|\.)carlosrcardoza\.uk$/.test(location.hostname);

  function preference() {
    try {
      const value = hosted ? document.cookie.match(/(?:^|; *)cc_lang=(en|es)(?:;|$)/)?.[1]
        : localStorage.getItem('cc_lang');
      return value === 'es' ? 'es' : 'en';
    } catch { return 'en'; }
  }

  function remember(language) {
    try {
      if (hosted) document.cookie = 'cc_lang=' + language + '; Domain=carlosrcardoza.uk; Path=/; Max-Age=31536000; Secure; SameSite=Lax';
      else localStorage.setItem('cc_lang', language);
    } catch { /* Still switch the current page when storage is blocked. */ }
  }

  let language = preference();
  const bindings = [];
  const t = key => language === 'es' && Object.hasOwn(translations, key) ? translations[key] : key;
  function bind(root) {
    const tree = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = tree.nextNode(); node; node = tree.nextNode()) {
      const original = node.data;
      const key = original.trim();
      if (!Object.hasOwn(translations, key)) continue;
      const target = node;
      bindings.push(() => { target.data = original.replace(key, () => t(key)); });
    }
    for (const el of root.querySelectorAll('[aria-label], [placeholder], [title], meta[name=description]')) {
      for (const attr of ['aria-label', 'placeholder', 'title', 'content']) {
        const key = el.getAttribute(attr);
        if (key && Object.hasOwn(translations, key)) bindings.push(() => el.setAttribute(attr, t(key)));
      }
    }
  }

  const switches = document.querySelectorAll('.lang-toggle');
  function render() {
    document.documentElement.lang = language;
    bindings.forEach(update => update());
    switches.forEach(button => {
      button.lang = language === 'es' ? 'en' : 'es';
      button.querySelector('span').textContent = language === 'es' ? 'English' : 'Español';
    });
    window.dispatchEvent(new Event('languagechangeapp'));
  }
  bind(document);
  window.i18n = { t, get es() { return language === 'es'; }, get locale() { return language + '-US'; } };
  switches.forEach(button => button.addEventListener('click', () => {
    language = language === 'es' ? 'en' : 'es';
    remember(language);
    render();
  }));
  function sync() {
    const next = preference();
    if (next !== language) { language = next; render(); }
  }
  window.addEventListener('pageshow', sync);
  window.addEventListener('focus', sync);
  render();
})();
