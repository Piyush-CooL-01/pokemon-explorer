import { ROUTES } from "@/app/routes";
import PokemonGrid from "@/components/pokemon/PokemonGrid";
import { Button } from "@/components/ui/Button";
import { useGetPokemonBatchQuery } from "@/services/pokemonApis";
import { selectFavoriteIds } from "@/store/favoritesSlice";
import { useAppSelector } from "@/store/hooks";
import { selectSettings } from "@/store/settingsSlice";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";

function FavoritesPage() {
  const favoriteIds = useAppSelector(selectFavoriteIds);
  const { gridSize } = useAppSelector(selectSettings);
  const { data, isLoading } = useGetPokemonBatchQuery(favoriteIds, {
    skip: favoriteIds.length === 0,
  });

  const pokemon =
    data?.map((p) => ({
      id: p.id,
      name: p.name,
      types: p.types.map((t) => t.type.name),
    })) ?? [];

  if (favoriteIds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Heart className="h-12 w-12 text-muted-foreground/30" />
        <h2 className="mt-4 text-xl font-bold">No favorites yet</h2>
        <p className="mt-1 text-muted-foreground">
          Tap the heart icon on any Pokémon to save it here.
        </p>
        <Button className="mt-6" asChild>
          <Link to={ROUTES.POKEDEXPAGE}>Browse Pokédex</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Favorites</h1>
        <p className="mt-1 text-muted-foreground">
          {favoriteIds.length} Pokémon saved locally
        </p>
      </div>
      <PokemonGrid pokemons={pokemon} loading={isLoading} gridSize={gridSize} />
    </div>
  );
}

export default FavoritesPage;
