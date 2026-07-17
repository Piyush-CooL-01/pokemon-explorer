import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { TOTAL_POKEMON } from "@/lib/constants";
import { useLazyGetPokemonQuery } from "@/services/pokemonApis";
import type { Pokemon } from "@/types/pokemon";
import { Shuffle, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { motion } from "motion/react";
import PokemonImage from "@/components/shared/PokemonImage";
import {
  capitalize,
  formatHeight,
  formatPokemonId,
  formatWeight,
} from "@/lib/utils";
import { TypeBadges } from "@/components/pokemon/TypeBadge";
import { StatsPanel } from "@/components/pokemon/StateBar";
import { Link } from "react-router-dom";
import { ROUTES } from "@/app/routes";

function RandomPage() {
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchPokemon] = useLazyGetPokemonQuery();

  const rollRandom = async () => {
    setLoading(true);
    const id = Math.floor(Math.random() * TOTAL_POKEMON) + 1;
    try {
      const result = await fetchPokemon(id).unwrap();
      setPokemon(result);
    } catch {
      setPokemon(null);
      toast.error("Couldn’t load a random Pokémon. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const imageProps = {
    key: pokemon?.id,
    initial: { opacity: 0, rotate: -10, scale: 0.5 },
    animate: { opacity: 1, rotate: 0, scale: 1 },
    transition: { type: "spring" as const, stiffness: 200, damping: 15 },
  };

  return (
    <div className="flex flex-col items-center space-y-8 py-8">
      <div className="text-center">
        <div className="mb-2 flex items-center justify-center gap-2">
          <Shuffle className="h-6 w-6 text-primary" />
          <h1 className="text-3xl font-bold">Random Pokémon</h1>
        </div>
        <p className="text-muted-foreground">Discover a surprise Pokémon</p>
      </div>

      <Button
        size="lg"
        onClick={rollRandom}
        disabled={loading}
        className="gap-2"
      >
        <Sparkles className="h-5 w-5" />
        {loading ? "Rolling..." : "Roll Random Pokémon"}
      </Button>

      {loading && (
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center p-8">
            <Skeleton className="h-48 w-48 rounded-full" />
            <Skeleton className="mt-4 h-8 w-32" />
          </CardContent>
        </Card>
      )}

      {!loading && pokemon && (
        <Card className="w-full max-w-lg overflow-hidden">
          <CardContent className="flex flex-col items-center p-8">
            <motion.div {...imageProps}>
              <PokemonImage
                id={pokemon.id}
                name={pokemon.name}
                className="h-48 w-48"
              />
            </motion.div>
            <span className="mt-2 text-sm font-mono text-muted-foreground">
              {formatPokemonId(pokemon.id)}
            </span>
            <h2 className="text-2xl font-bold capitalize">
              {capitalize(pokemon.name)}
            </h2>
            <TypeBadges types={pokemon.types.map((t) => t.type.name)} />
            <div className="mt-4 flex gap-6 text-sm text-muted-foreground">
              <span>{formatHeight(pokemon.height)}</span>
              <span>{formatWeight(pokemon.weight)}</span>
            </div>
            <div className="mt-6 w-full">
              <StatsPanel stats={pokemon.stats} />
            </div>
            <Button className="mt-6" asChild>
              <Link to={ROUTES.POKEMON_DETAIL_PAGE(pokemon.id)}>
                View Details
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default RandomPage;
