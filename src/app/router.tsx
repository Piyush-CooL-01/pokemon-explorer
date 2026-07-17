import { createBrowserRouter } from "react-router-dom";
import { ROUTE_PATHS, ROUTES } from "./routes";
import MainLayout from "@/components/layouts/MainLayout";
import RouteError from "@/components/shared/RouteError";
import { lazy } from "react";

const HomePage = lazy(() => import("@/pages/HomePage"));
const PokedexPage = lazy(() => import("@/pages/PokedexPage"));
const PokemonDetailPage = lazy(() => import("@/pages/PokemonDetailPage"));
const FavoritesPage = lazy(() => import("@/pages/FavoritesPage"));
const ComparePage = lazy(() => import("@/pages/ComparePage"));
const RandomPage = lazy(() => import("@/pages/RandomPage"));
const TeamBuilderPage = lazy(() => import("@/pages/TeamBuilderPage"));

const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

export const router = createBrowserRouter([
  {
    path: ROUTES.HOME,
    element: <MainLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage /> },
      { path: ROUTE_PATHS.POKEDEXPAGE, element: <PokedexPage /> },
      { path: ROUTE_PATHS.POKEMON_DETAIL_PAGE, element: <PokemonDetailPage /> },
      { path: ROUTE_PATHS.FAVORITES, element: <FavoritesPage /> },
      { path: ROUTE_PATHS.COMPARE, element: <ComparePage /> },
      { path: ROUTE_PATHS.RANDOM, element: <RandomPage /> },
      { path: ROUTE_PATHS.TEAM, element: <TeamBuilderPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
