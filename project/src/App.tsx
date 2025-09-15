import React, { useState, useEffect } from 'react';
import { Search, Clock, Heart, X, ExternalLink, Play } from 'lucide-react';

interface Recipe {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  strCategory?: string;
  strArea?: string;
}

interface DetailedRecipe extends Recipe {
  strInstructions: string;
  strYoutube?: string;
  strSource?: string;
  [key: string]: string | undefined;
}

const App: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTime, setSelectedTime] = useState('all');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<DetailedRecipe | null>(null);
  const [loadingRecipe, setLoadingRecipe] = useState(false);

  const quickIngredients = [
    'chicken', 'beef', 'pork', 'fish', 'pasta', 'rice', 'potato', 'tomato',
    'onion', 'garlic', 'cheese', 'egg', 'mushroom', 'carrot', 'broccoli'
  ];

  const categories = [
    { value: 'all', label: 'All Meals' },
    { value: 'Breakfast', label: 'Breakfast' },
    { value: 'Lunch', label: 'Lunch' },
    { value: 'Dinner', label: 'Dinner' },
    { value: 'Dessert', label: 'Dessert' },
    { value: 'Snack', label: 'Snack' }
  ];

  const timeFilters = [
    { value: 'all', label: 'Any Time' },
    { value: 'quick', label: '< 30 min' },
    { value: 'medium', label: '30-60 min' },
    { value: 'long', label: '> 60 min' }
  ];

  useEffect(() => {
    const savedFavorites = localStorage.getItem('recipeFavorites');
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
  }, []);

  const searchRecipes = async (ingredient: string) => {
    if (!ingredient.trim()) return;
    
    setLoading(true);
    try {
      const response = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredient}`);
      const data = await response.json();
      setRecipes(data.meals || []);
    } catch (error) {
      console.error('Error fetching recipes:', error);
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecipeDetails = async (id: string) => {
    setLoadingRecipe(true);
    try {
      const response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
      const data = await response.json();
      if (data.meals && data.meals[0]) {
        setSelectedRecipe(data.meals[0]);
      }
    } catch (error) {
      console.error('Error fetching recipe details:', error);
    } finally {
      setLoadingRecipe(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    searchRecipes(searchTerm);
  };

  const handleQuickSearch = (ingredient: string) => {
    setSearchTerm(ingredient);
    searchRecipes(ingredient);
  };

  const toggleFavorite = (recipeId: string) => {
    const newFavorites = favorites.includes(recipeId)
      ? favorites.filter(id => id !== recipeId)
      : [...favorites, recipeId];
    
    setFavorites(newFavorites);
    localStorage.setItem('recipeFavorites', JSON.stringify(newFavorites));
  };

  const getEstimatedTime = (recipe: Recipe) => {
    const quickKeywords = ['salad', 'sandwich', 'smoothie', 'toast'];
    const mediumKeywords = ['pasta', 'stir', 'fry', 'grill'];
    
    const recipeName = recipe.strMeal.toLowerCase();
    
    if (quickKeywords.some(keyword => recipeName.includes(keyword))) {
      return '15-30 min';
    } else if (mediumKeywords.some(keyword => recipeName.includes(keyword))) {
      return '30-45 min';
    } else {
      return '45-60 min';
    }
  };

  const filteredRecipes = recipes.filter(recipe => {
    const categoryMatch = selectedCategory === 'all' || recipe.strCategory === selectedCategory;
    const timeMatch = selectedTime === 'all'; // Simplified for demo
    return categoryMatch && timeMatch;
  });

  const getIngredientsList = (recipe: DetailedRecipe) => {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = recipe[`strIngredient${i}`];
      const measure = recipe[`strMeasure${i}`];
      if (ingredient && ingredient.trim()) {
        ingredients.push(`${measure ? measure.trim() + ' ' : ''}${ingredient.trim()}`);
      }
    }
    return ingredients;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-teal-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-teal-500 rounded-xl flex items-center justify-center">
                <Search className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Recipe Finder</h1>
                <p className="text-sm text-gray-600">Find perfect recipes with your ingredients</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Welcome back, Taylor!</p>
              <p className="text-xs text-gray-500">Ready to cook something amazing?</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <form onSubmit={handleSearch} className="mb-6">
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Enter an ingredient (e.g., chicken, pasta, tomato...)"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-teal-500 text-white rounded-xl hover:from-orange-600 hover:to-teal-600 transition-all disabled:opacity-50 font-medium"
              >
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </form>

          {/* Quick Ingredients */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-700 mb-3">Quick ingredient search:</h3>
            <div className="flex flex-wrap gap-2">
              {quickIngredients.map((ingredient) => (
                <button
                  key={ingredient}
                  onClick={() => handleQuickSearch(ingredient)}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-orange-100 text-gray-700 hover:text-orange-700 rounded-lg text-sm transition-colors capitalize"
                >
                  {ingredient}
                </button>
              ))}
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Meal Type</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cooking Time</label>
              <select
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                {timeFilters.map((filter) => (
                  <option key={filter.value} value={filter.value}>
                    {filter.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
            <p className="mt-4 text-gray-600">Searching for delicious recipes...</p>
          </div>
        ) : filteredRecipes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecipes.map((recipe) => (
              <div key={recipe.idMeal} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                <div className="relative">
                  <img
                    src={recipe.strMealThumb}
                    alt={recipe.strMeal}
                    className="w-full h-48 object-cover"
                  />
                  <button
                    onClick={() => toggleFavorite(recipe.idMeal)}
                    className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow"
                  >
                    <Heart
                      className={`w-5 h-5 ${
                        favorites.includes(recipe.idMeal)
                          ? 'text-red-500 fill-current'
                          : 'text-gray-400'
                      }`}
                    />
                  </button>
                </div>
                <div className="p-6">
                  <h3 className="font-semibold text-lg text-gray-900 mb-2 line-clamp-2">
                    {recipe.strMeal}
                  </h3>
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {getEstimatedTime(recipe)}
                    </div>
                    {recipe.strCategory && (
                      <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs">
                        {recipe.strCategory}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => fetchRecipeDetails(recipe.idMeal)}
                    className="w-full py-2 bg-gradient-to-r from-orange-500 to-teal-500 text-white rounded-lg hover:from-orange-600 hover:to-teal-600 transition-all font-medium"
                  >
                    View Recipe
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : searchTerm && !loading ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No recipes found</h3>
            <p className="text-gray-600 mb-4">
              Try searching with a different ingredient or check your spelling.
            </p>
            <div className="text-sm text-gray-500">
              <p>Popular ingredients: chicken, beef, pasta, rice, tomato</p>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to find your next meal?</h3>
            <p className="text-gray-600">
              Enter an ingredient above or click on one of the quick options to get started.
            </p>
          </div>
        )}
      </div>

      {/* Recipe Detail Modal */}
      {selectedRecipe && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {loadingRecipe ? (
              <div className="p-8 text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                <p className="mt-4 text-gray-600">Loading recipe details...</p>
              </div>
            ) : (
              <>
                <div className="relative">
                  <img
                    src={selectedRecipe.strMealThumb}
                    alt={selectedRecipe.strMeal}
                    className="w-full h-64 object-cover rounded-t-2xl"
                  />
                  <button
                    onClick={() => setSelectedRecipe(null)}
                    className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-lg hover:shadow-xl transition-shadow"
                  >
                    <X className="w-5 h-5 text-gray-600" />
                  </button>
                  <button
                    onClick={() => toggleFavorite(selectedRecipe.idMeal)}
                    className="absolute top-4 left-4 p-2 bg-white rounded-full shadow-lg hover:shadow-xl transition-shadow"
                  >
                    <Heart
                      className={`w-5 h-5 ${
                        favorites.includes(selectedRecipe.idMeal)
                          ? 'text-red-500 fill-current'
                          : 'text-gray-400'
                      }`}
                    />
                  </button>
                </div>
                
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        {selectedRecipe.strMeal}
                      </h2>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        {selectedRecipe.strCategory && (
                          <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full">
                            {selectedRecipe.strCategory}
                          </span>
                        )}
                        {selectedRecipe.strArea && (
                          <span className="px-3 py-1 bg-teal-100 text-teal-700 rounded-full">
                            {selectedRecipe.strArea}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Ingredients</h3>
                      <ul className="space-y-2">
                        {getIngredientsList(selectedRecipe).map((ingredient, index) => (
                          <li key={index} className="flex items-center text-gray-700">
                            <span className="w-2 h-2 bg-orange-500 rounded-full mr-3"></span>
                            {ingredient}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Instructions</h3>
                      <div className="prose prose-sm text-gray-700">
                        {selectedRecipe.strInstructions.split('\n').map((step, index) => (
                          step.trim() && (
                            <p key={index} className="mb-2">
                              {step.trim()}
                            </p>
                          )
                        ))}
                      </div>
                    </div>
                  </div>

                  {(selectedRecipe.strYoutube || selectedRecipe.strSource) && (
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Additional Resources</h3>
                      <div className="flex space-x-4">
                        {selectedRecipe.strYoutube && (
                          <a
                            href={selectedRecipe.strYoutube}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                          >
                            <Play className="w-4 h-4 mr-2" />
                            Watch Video
                          </a>
                        )}
                        {selectedRecipe.strSource && (
                          <a
                            href={selectedRecipe.strSource}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                          >
                            <ExternalLink className="w-4 h-4 mr-2" />
                            Original Recipe
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;