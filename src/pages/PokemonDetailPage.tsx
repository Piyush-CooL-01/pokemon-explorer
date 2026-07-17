import { ROUTES } from "@/app/routes";
import PokemonDetailSkeleton from "@/components/pokemon/PokemonDetailSkeleton";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/Button";
import { extractIdFromUrl } from "@/lib/utils";
import {
  useGetPokemonBatchQuery,
  useGetPokemonQuery,
  useGetPokemonSpeciesQuery,
  useGetTypeQuery,
} from "@/services/pokemonApis";
import { selectIsFavorite, toggleFavorite } from "@/store/favoritesSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { ArrowLeft, Heart } from "lucide-react";
import { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import PokemonBasicInfoHeader from "@/components/pokemon/pageDetails/PokemonBasicInfoHeader";
import PokemonStatTable from "@/components/pokemon/pageDetails/PokemonStatTable";
import PokemonGrid from "@/components/pokemon/PokemonGrid";
import { GENERATIONS } from "@/lib/constants";
import { addRecentlyViewed } from "@/store/recentlyViewedSlice";

function PokemonDetailPage() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const isFavorite = useAppSelector(selectIsFavorite(Number(id)));

  const {
    data: pokemon,
    isLoading: isPokemonLoading,
    isError: isPokemonError,
    refetch,
  } = useGetPokemonQuery(id ?? "", { skip: !id });
  const { data: species } = useGetPokemonSpeciesQuery(id ?? "", { skip: !id });

  const primaryType = pokemon?.types[0]?.type.name ?? "normal";
  const { data: typeInfo, isLoading: isTypeLoading } = useGetTypeQuery(
    primaryType,
    {
      skip: !pokemon,
    },
  );

  useEffect(() => {
    if (pokemon) {
      dispatch(addRecentlyViewed({ id: pokemon.id, name: pokemon.name }));
    }
  }, [pokemon, dispatch]);

  const generation = useMemo(
    () =>
      GENERATIONS.find(
        (g) => pokemon && pokemon.id >= g.range[0] && pokemon.id <= g.range[1],
      ),
    [pokemon],
  );

  const similarPokemon = useMemo(() => {
    if (!pokemon || !generation) return [];

    const [start, end] = generation.range;
    const sortByProximity = (left: number, right: number) =>
      Math.abs(left - pokemon.id) - Math.abs(right - pokemon.id);

    // Prefer recommendations that share the Pokémon's primary type and
    // generation. The type data is already cached for the matchups tab.
    const sameTypeIds =
      typeInfo?.pokemon
        .map(({ pokemon: typePokemon }) => extractIdFromUrl(typePokemon.url))
        .filter(
          (candidateId) =>
            candidateId !== pokemon.id &&
            candidateId >= start &&
            candidateId <= end,
        )
        .sort(sortByProximity) ?? [];

    const recommended = new Set(sameTypeIds);
    const sameGenerationIds = Array.from(
      { length: end - start + 1 },
      (_, index) => start + index,
    )
      .filter((candidateId) => candidateId !== pokemon.id)
      .sort(sortByProximity);

    for (const candidateId of sameGenerationIds) {
      if (recommended.size >= 5) break;
      recommended.add(candidateId);
    }

    return [...recommended].sort(sortByProximity).slice(0, 5);
  }, [pokemon, generation, typeInfo]);

  if (isPokemonLoading) return <PokemonDetailSkeleton />;
  if (isPokemonError || !pokemon)
    return <ErrorState title="Pokémon not found" onRetry={refetch} />;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <Button variant="ghost" asChild className="gap-2">
          <Link to={ROUTES.POKEDEXPAGE}>
            <ArrowLeft className="h-4 w-4" />
            Back to Pokédex
          </Link>
        </Button>
        <Button
          variant={isFavorite ? "default" : "outline"}
          size="sm"
          className="gap-2"
          onClick={() =>
            dispatch(toggleFavorite({ id: pokemon.id, name: pokemon.name }))
          }
        >
          <Heart className={isFavorite ? "fill-current" : ""} />
          {isFavorite ? "Favorited" : "Favorite"}
        </Button>
      </div>

      <PokemonBasicInfoHeader pokemon={pokemon} species={species} />
      <PokemonStatTable pokemon={pokemon} species={species} />

      {/* Similar Pokémon */}
      {(isTypeLoading || similarPokemon.length > 0) && (
        <section>
          <h2 className="mb-4 text-xl font-bold">Similar Pokémon</h2>
          {isTypeLoading ? (
            <PokemonGrid pokemons={[]} loading count={5} />
          ) : (
            <SimilarPokemon ids={similarPokemon} />
          )}
        </section>
      )}
    </div>
  );
}

export default PokemonDetailPage;

function SimilarPokemon({ ids }: { ids: number[] }) {
  const { data, isLoading } = useGetPokemonBatchQuery(ids);
  const pokemon =
    data?.map((p) => ({
      id: p.id,
      name: p.name,
      types: p.types.map((t) => t.type.name),
    })) ?? [];

  return <PokemonGrid pokemons={pokemon} loading={isLoading} />;
}
