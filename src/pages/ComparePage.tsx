import { TypeBadges } from "@/components/pokemon/TypeBadge";
import PokemonImage from "@/components/shared/PokemonImage";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { SearchBar } from "@/components/ui/SearchBar";
import { STAT_ORDER } from "@/lib/constants";
import {
  capitalize,
  cn,
  formatHeight,
  formatPokemonId,
  formatWeight,
  getStatValue,
} from "@/lib/utils";
import { useLazyGetPokemonQuery } from "@/services/pokemonApis";
import type { Pokemon } from "@/types/pokemon";
import { GitCompare } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const MAX_STAT = 255;

function ComparePage() {
  const [search1, setSearch1] = useState("");
  const [search2, setSearch2] = useState("");
  const [pokemon1, setPokemon1] = useState<Pokemon | null>(null);
  const [pokemon2, setPokemon2] = useState<Pokemon | null>(null);
  const [fetchPokemon] = useLazyGetPokemonQuery();

  const loadPokemon = async (search: string, slot: 1 | 2) => {
    if (!search.trim()) return;
    try {
      const result = await fetchPokemon(search.toLowerCase().trim()).unwrap();
      if (slot === 1) setPokemon1(result);
      else setPokemon2(result);
    } catch {
      toast.error(
        `We couldn’t find “${search.trim()}”. Try a Pokémon name or ID.`,
      );
    }
  };

  const total1 =
    (pokemon1 &&
      pokemon1.stats.reduce((sum, stat) => sum + stat.base_stat, 0)) ||
    0;

  const total2 =
    (pokemon2 &&
      pokemon2.stats.reduce((sum, stat) => sum + stat.base_stat, 0)) ||
    0;

  const heightDiff =
    pokemon1 && pokemon2 ? Math.abs(pokemon1.height - pokemon2.height) : 0;

  const weightDiff =
    pokemon1 && pokemon2 ? Math.abs(pokemon1.weight - pokemon2.weight) : 0;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <GitCompare className="h-6 w-6 text-primary" />
          <h1 className="text-3xl font-bold">Compare Pokémon</h1>
        </div>
        <p className="mt-1 text-muted-foreground">
          Side-by-side stat comparison
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <CompareSlot
          search={search1}
          onSearchChange={setSearch1}
          onLoad={() => loadPokemon(search1, 1)}
          pokemon={pokemon1}
        />
        <CompareSlot
          search={search2}
          onSearchChange={setSearch2}
          onLoad={() => loadPokemon(search2, 2)}
          pokemon={pokemon2}
        />
      </div>

      {pokemon1 && pokemon2 && (
        <Card>
          <CardHeader>
            <CardTitle>Stat Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-6 rounded-lg border bg-muted/30 p-4">
              <div className="text-center text-sm text-muted-foreground">
                Base Stat Total
              </div>

              <div className="mt-2 flex items-center justify-between">
                <div className="text-center">
                  <div
                    className={cn(
                      "text-3xl font-bold",
                      total1 > total2 && "text-green-500",
                    )}
                  >
                    {total1}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {capitalize(pokemon1.name)}
                  </div>
                </div>

                <span className="text-muted-foreground font-semibold">VS</span>

                <div className="text-center">
                  <div
                    className={cn(
                      "text-3xl font-bold",
                      total2 > total1 && "text-green-500",
                    )}
                  >
                    {total2}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {capitalize(pokemon2.name)}
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              {STAT_ORDER.map((stat) => {
                const val1 = getStatValue(pokemon1.stats, stat);
                const val2 = getStatValue(pokemon2.stats, stat);

                return (
                  <div
                    key={stat}
                    className="grid grid-cols-[40px_1fr_90px_1fr_40px] items-center gap-3"
                  >
                    {/* Left Value */}
                    <span
                      className={cn(
                        "text-right text-sm font-semibold",
                        val1 > val2 && "text-green-500",
                      )}
                    >
                      {val1}
                    </span>

                    {/* Left Bar */}
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{
                          width: `${(val1 / MAX_STAT) * 100}%`,
                        }}
                      />
                    </div>

                    {/* Stat Name */}
                    <span className="text-center text-sm font-medium capitalize">
                      {stat.replace(/special-/g, "sp. ").replace(/-/g, " ")}
                    </span>

                    {/* Right Bar */}
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-violet-500"
                        style={{
                          width: `${(val2 / MAX_STAT) * 100}%`,
                        }}
                      />
                    </div>

                    {/* Right Value */}
                    <span
                      className={cn(
                        "text-sm font-semibold",
                        val2 > val1 && "text-green-500",
                      )}
                    >
                      {val2}
                    </span>
                  </div>
                );
              })}

              <div className="grid grid-cols-2 gap-4 border-t border-border pt-4 text-sm">
                <CompareRow
                  label="Height"
                  v1={formatHeight(pokemon1.height)}
                  v2={formatHeight(pokemon2.height)}
                  winner={
                    pokemon1.height > pokemon2.height
                      ? 1
                      : pokemon2.height > pokemon1.height
                        ? 2
                        : undefined
                  }
                  difference={`Δ ${formatHeight(heightDiff)}`}
                />

                <CompareRow
                  label="Weight"
                  v1={formatWeight(pokemon1.weight)}
                  v2={formatWeight(pokemon2.weight)}
                  winner={
                    pokemon1.weight > pokemon2.weight
                      ? 1
                      : pokemon2.weight > pokemon1.weight
                        ? 2
                        : undefined
                  }
                  difference={`Δ ${formatWeight(weightDiff)}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="mb-2 text-sm font-medium">
                    {capitalize(pokemon1.name)}'s Abilities
                  </p>
                  {pokemon1.abilities.map((a) => (
                    <p
                      key={a.ability.name}
                      className="text-sm capitalize text-muted-foreground"
                    >
                      {a.ability.name.replace(/-/g, " ")}
                    </p>
                  ))}
                </div>
                <div>
                  <p className="mb-2 text-sm font-medium">
                    {capitalize(pokemon2.name)}'s Abilities
                  </p>
                  {pokemon2.abilities.map((a) => (
                    <p
                      key={a.ability.name}
                      className="text-sm capitalize text-muted-foreground"
                    >
                      {a.ability.name.replace(/-/g, " ")}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default ComparePage;

function CompareSlot({
  search,
  onSearchChange,
  onLoad,
  pokemon,
}: {
  search: string;
  onSearchChange: (v: string) => void;
  onLoad: () => void;
  pokemon: Pokemon | null;
}) {
  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div className="flex gap-2">
          <SearchBar
            value={search}
            onChange={onSearchChange}
            placeholder="Enter name or ID..."
            className="flex-1"
          />
          <Button onClick={onLoad}>Load</Button>
        </div>
        {pokemon && (
          <div className="flex flex-col items-center text-center">
            <PokemonImage
              id={pokemon.id}
              name={pokemon.name}
              className="h-32 w-32"
            />
            <p className="text-xs font-mono text-muted-foreground">
              {formatPokemonId(pokemon.id)}
            </p>
            <h3 className="text-lg font-bold capitalize">
              {capitalize(pokemon.name)}
            </h3>
            <TypeBadges
              types={pokemon.types.map((t) => t.type.name)}
              size="sm"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
function CompareRow({
  label,
  v1,
  v2,
  winner,
  difference,
}: {
  label: string;
  v1: string;
  v2: string;
  winner?: 1 | 2;
  difference?: string;
}) {
  return (
    <div className="space-y-2 ">
      <p className="text-sm text-muted-foreground font-medium">{label}</p>

      <div className="flex items-center gap-5">
        <span
          className={cn(
            "text-left ",
            winner === 1 && "text-green-500",
          )}
        >
          {v1}
        </span>

        {difference && (
          <span className="rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground">
            {difference}
          </span>
        )}

        <span
          className={cn(
            "text-right ",
            winner === 2 && "text-green-500 ",
          )}
        >
          {v2}
        </span>
      </div>
    </div>
  );
}
