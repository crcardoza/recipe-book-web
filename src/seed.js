import { createRecipe } from './core.js';

const examples = [
  {
    title: 'Roasted tomato pasta', category: 'Dinner', minutes: 30, servings: 2,
    ingredients: ['200 g pasta', '250 g cherry tomatoes', '2 tbsp olive oil', '2 garlic cloves', 'Fresh basil'],
    steps: ['Heat the oven to 200°C. Toss tomatoes and chopped garlic with olive oil in a baking dish.', 'Roast for 20 minutes, until soft. Meanwhile cook the pasta following its package instructions.', 'Mix the pasta with the roasted tomatoes and a little pasta water. Finish with fresh basil.']
  },
  {
    title: 'Berry overnight oats', category: 'Breakfast', minutes: 5, servings: 1,
    ingredients: ['50 g rolled oats', '120 ml milk or oat drink', '2 tbsp plain yogurt', 'A handful of berries', '1 tsp honey'],
    steps: ['Stir the oats, milk, yogurt and honey together in a covered jar.', 'Refrigerate overnight or for at least 6 hours.', 'Top with berries just before serving. The preparation time does not include chilling.']
  },
  {
    title: 'Crisp chickpea salad', category: 'Lunch', minutes: 15, servings: 2,
    ingredients: ['1 can chickpeas, drained', '1 cucumber', '1 tomato', 'Half a lemon', '2 tbsp olive oil', 'Fresh parsley'],
    steps: ['Rinse the chickpeas. Dice the cucumber and tomato.', 'Toss with olive oil, lemon juice and chopped parsley.', 'Season to taste and serve chilled or at room temperature.']
  },
  {
    title: 'Cinnamon apple toast', category: 'Snack', minutes: 10, servings: 1,
    ingredients: ['1 apple, sliced', '2 slices of bread', '1 tsp butter', 'A pinch of cinnamon'],
    steps: ['Cook the apple slices with butter in a small pan until tender.', 'Toast the bread.', 'Spoon the warm apple onto the toast and add cinnamon.']
  }
];

export function createDemoRecipes() {
  return examples.map((recipe, index) => ({
    ...createRecipe(recipe, { id: `demo-${index + 1}`, now: '2024-01-01T00:00:00.000Z' }),
    favorite: index === 0
  }));
}

const spanish = [
  {
    title: 'Pasta con tomates asados',
    ingredients: ['200 g de pasta', '250 g de tomates cherry', '2 cucharadas de aceite de oliva', '2 dientes de ajo', 'Albahaca fresca'],
    steps: ['Precalienta el horno a 200 °C. Mezcla los tomates, el ajo picado y el aceite de oliva en una fuente para horno.',
      'Hornea 20 minutos hasta que los tomates estén tiernos. Mientras tanto, cuece la pasta según las instrucciones del paquete.',
      'Mezcla la pasta, los tomates asados y un poco del agua de cocción. Añade albahaca fresca.']
  },
  {
    title: 'Avena fría con frutos rojos',
    ingredients: ['50 g de avena en hojuelas', '120 ml de leche o bebida de avena', '2 cucharadas de yogur natural', 'Un puñado de frutos rojos', '1 cucharadita de miel'],
    steps: ['Mezcla la avena, la leche, el yogur y la miel en un frasco y tápalo.', 'Refrigera toda la noche o al menos 6 horas.',
      'Agrega los frutos rojos justo antes de servir. El tiempo de preparación no incluye la refrigeración.']
  },
  {
    title: 'Ensalada crujiente de garbanzos',
    ingredients: ['1 lata de garbanzos escurridos', '1 pepino', '1 tomate', 'Medio limón', '2 cucharadas de aceite de oliva', 'Perejil fresco'],
    steps: ['Enjuaga los garbanzos. Corta el pepino y el tomate en cubos.', 'Mezcla con aceite de oliva, jugo de limón y perejil picado.',
      'Sazona al gusto y sirve fría o a temperatura ambiente.']
  },
  {
    title: 'Tostadas de manzana y canela',
    ingredients: ['1 manzana en rebanadas', '2 rebanadas de pan', '1 cucharadita de mantequilla', 'Una pizca de canela'],
    steps: ['Cocina las rebanadas de manzana con mantequilla en una sartén pequeña hasta que estén tiernas.', 'Tuesta el pan.',
      'Coloca la manzana caliente sobre las tostadas y espolvorea canela.']
  }
];

// Translate only unmodified sample fields. Never rewrite the saved collection.
export function displayRecipe(recipe, es) {
  if (!es) return recipe;
  const index = examples.findIndex((_, i) => recipe.id === `demo-${i + 1}`);
  if (index < 0) return recipe;
  const shown = { ...recipe };
  for (const key of ['title', 'ingredients', 'steps']) {
    if (JSON.stringify(recipe[key]) === JSON.stringify(examples[index][key])) shown[key] = spanish[index][key];
  }
  return shown;
}
