import type { ViewMode } from "@/types/pokemon";
import PokemonCard from "./PokemonCard";
import { cn } from "@/lib/utils";
import { Skeleton } from "../ui/Skeleton";

interface PokemonGridProps {
  pokemons: { id: number; name: string; types?: string[] }[];
  viewMode?: ViewMode;
  gridSize?: "sm" | "md" | "lg";
  loading?: boolean;
  count?: number;
}

const gridClasses = {
  sm: "grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8",
  md: "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6",
  lg: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
};

function PokemonGrid({
  pokemons,
  viewMode = "grid",
  gridSize = 'md',
  loading,
  count = 12,
}: PokemonGridProps) {
  if (loading) {
    return (
      <div
        className={cn(
          "grid gap-4",
          viewMode === "list"
            ? "grid-cols-1"
            : `grid-cols-[repeat(auto-fit,minmax(170px,1fr))]`,
        )}
      >
        {Array.from({ length: count }).map((_, i) => (
          <Skeleton key={i} className={viewMode === "list" ? "h-20" : "h-48"} />
        ))}
      </div>
    );
  }

  if (pokemons.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-4xl">🔍</p>
        <h3 className="mt-4 text-lg font-semibold">No Pokémon found</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Try adjusting your search or filters
        </p>
      </div>
    );
  }

  if (viewMode === "list") {
    return (
      <div className="flex flex-col gap-2">
        {pokemons.map((p) => (
          <PokemonCard key={p.id} {...p} viewMode="list" />
        ))}
      </div>
    );
  }

  return (
    <div className={cn('grid gap-4', gridClasses[gridSize])}>
      {pokemons.map((p) => (
        <PokemonCard key={p.id} {...p} viewMode={viewMode} />
      ))}
    </div>
  );
}

export default PokemonGrid;
