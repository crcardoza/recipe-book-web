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
