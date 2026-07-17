export const ROUTE_PATHS = {
  POKEDEXPAGE: "pokedex",
  FAVORITES: "favorites",
  COMPARE: "compare",
  RANDOM: "random",
  TEAM: "team",
  POKEMON_DETAIL_PAGE: "pokemon/:id",
};

export const ROUTES = {
  HOME: "/",
  POKEDEXPAGE: "/pokedex",
  FAVORITES: "/favorites",
  COMPARE: "/compare",
  RANDOM: "/random",
  TEAM: "/team",
  POKEMON_DETAIL_PAGE: (id: number) => `/pokemon/${id}`,
};
