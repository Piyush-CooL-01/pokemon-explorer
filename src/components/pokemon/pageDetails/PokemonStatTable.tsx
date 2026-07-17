import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { StatsPanel } from "@/components/pokemon/StateBar";
import type { AbilityInfo, Pokemon, PokemonSpecies } from "@/types/pokemon";
import {
  useGetAbilityBatchQuery,
  useGetEvolutionChainQuery,
  useGetPokemonEncountersQuery,
  useGetTypeBatchQuery,
} from "@/services/pokemonApis";
import { useMemo, useState } from "react";
import { extractIdFromUrl } from "@/lib/utils";
import { EvolutionChainDisplay } from "./EvolutionChain";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { POKEMON_TYPES } from "@/lib/constants";
import { getTypeColor } from "@/lib/type-colors";

interface Props {
  pokemon: Pokemon;
  species?: PokemonSpecies;
}

function PokemonStatTable({ pokemon, species }: Props) {
  const [moveSearch, setMoveSearch] = useState("");
  const [movePage, setMovePage] = useState(1);
  const MOVES_PER_PAGE = 15;

  const evolutionChainId = species
    ? extractIdFromUrl(species.evolution_chain.url)
    : undefined;

  const pokemonTypeNames = pokemon?.types.map((type) => type.type.name) ?? [];

  const { data: typeMatchupInfo } = useGetTypeBatchQuery(pokemonTypeNames, {
    skip: !pokemon,
  });

  const { data: encounters } = useGetPokemonEncountersQuery(pokemon?.id ?? 0, {
    skip: !pokemon,
  });

  const { data: evolutionChain } = useGetEvolutionChainQuery(
    evolutionChainId!,
    {
      skip: !evolutionChainId,
    },
  );

  const abilityNames =
    pokemon?.abilities.map((ability) => ability.ability.name) ?? [];
  const { data: abilityInfo, isLoading: isAbilityLoading } =
    useGetAbilityBatchQuery(abilityNames, {
      skip: !pokemon,
    });

  const abilityInfoByName = useMemo(
    () => new Map(abilityInfo?.map((ability) => [ability.name, ability]) ?? []),
    [abilityInfo],
  );

  const offensiveStrengths = useMemo(() => {
    const strongAgainst = new Set<string>();
    typeMatchupInfo?.forEach((type) => {
      type.damage_relations.double_damage_to.forEach(({ name }) =>
        strongAgainst.add(name),
      );
    });
    return [...strongAgainst].sort();
  }, [typeMatchupInfo]);

  const filteredMoves = useMemo(() => {
    if (!pokemon) return [];
    const moveByName = new Map<
      string,
      { name: string; level: number; method: string; version: string }
    >();
    pokemon.moves.forEach((move) => {
      const bestDetail = [...move.version_group_details].sort(
        (left, right) => right.level_learned_at - left.level_learned_at,
      )[0];
      const candidate = {
        name: move.move.name,
        level: bestDetail?.level_learned_at ?? 0,
        method: bestDetail?.move_learn_method.name ?? "unknown",
        version: bestDetail?.version_group.name ?? "unknown",
      };
      const existing = moveByName.get(move.move.name);
      if (!existing || candidate.level > existing.level)
        moveByName.set(move.move.name, candidate);
    });

    let moves = [...moveByName.values()];
    if (moveSearch) {
      const query = moveSearch.toLowerCase();
      moves = moves.filter(
        (move) => move.name.includes(query) || move.method.includes(query),
      );
    }
    return moves.sort((left, right) => left.name.localeCompare(right.name));
  }, [pokemon, moveSearch]);

  const paginatedMoves = filteredMoves.slice(
    (movePage - 1) * MOVES_PER_PAGE,
    movePage * MOVES_PER_PAGE,
  );
  const totalMovePages = Math.ceil(filteredMoves.length / MOVES_PER_PAGE);

  const defensiveMatchups = useMemo(() => {
    if (
      !pokemon ||
      !typeMatchupInfo ||
      typeMatchupInfo.length !== pokemon.types.length
    ) {
      return { weaknesses: [], resistances: [], immunities: [] };
    }

    const multipliers = new Map(POKEMON_TYPES.map((type) => [type, 1]));
    typeMatchupInfo.forEach((defendingType) => {
      defendingType.damage_relations.double_damage_from.forEach(({ name }) => {
        multipliers.set(name, (multipliers.get(name) ?? 1) * 2);
      });
      defendingType.damage_relations.half_damage_from.forEach(({ name }) => {
        multipliers.set(name, (multipliers.get(name) ?? 1) * 0.5);
      });
      defendingType.damage_relations.no_damage_from.forEach(({ name }) => {
        multipliers.set(name, 0);
      });
    });

    const entries = [...multipliers.entries()].map(([type, multiplier]) => ({
      type,
      multiplier,
    }));
    return {
      weaknesses: entries.filter((entry) => entry.multiplier > 1),
      resistances: entries.filter(
        (entry) => entry.multiplier > 0 && entry.multiplier < 1,
      ),
      immunities: entries.filter((entry) => entry.multiplier === 0),
    };
  }, [pokemon, typeMatchupInfo]);

  return (
    <Tabs defaultValue="stats">
      <TabsList className="w-full justify-start overflow-x-auto">
        <TabsTrigger value="stats">Stats</TabsTrigger>
        <TabsTrigger value="abilities">Abilities</TabsTrigger>
        <TabsTrigger value="evolution">Evolution</TabsTrigger>
        <TabsTrigger value="moves">Moves</TabsTrigger>
        <TabsTrigger value="breeding">Breeding</TabsTrigger>
        <TabsTrigger value="matchups">Matchups</TabsTrigger>
      </TabsList>

      <TabsContent value="stats" className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle>Base Stats</CardTitle>
          </CardHeader>

          <CardContent>
            <StatsPanel stats={pokemon.stats} />
            <div className="mt-4 flex justify-between border-t border-border pt-4 text-sm">
              <span className="text-muted-foreground">Total</span>
              <span className="font-bold">
                {pokemon.stats.reduce((sum, s) => sum + s.base_stat, 0)}
              </span>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="abilities" className="mt-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {pokemon.abilities.map((a) => (
            <Card key={a.ability.name}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold capitalize">
                    {a.ability.name.replace(/-/g, " ")}
                  </h3>
                  {a.is_hidden && (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                      Hidden
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {isAbilityLoading
                    ? "Loading ability details…"
                    : getAbilityDescription(
                        abilityInfoByName.get(a.ability.name),
                      )}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="evolution" className="mt-6">
        <Card>
          <CardContent className="p-6">
            {evolutionChain ? (
              <EvolutionChainDisplay chain={evolutionChain.chain} />
            ) : (
              <p className="text-muted-foreground">
                No evolution data available.
              </p>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="moves" className="mt-6">
        <Card>
          <CardHeader>
            <div className=" flex items-center justify-between">
              <CardTitle>Moves ({filteredMoves.length})</CardTitle>
              <div className="w-64">
                <Input
                  placeholder="Search moves..."
                  value={moveSearch}
                  onChange={(e) => {
                    setMoveSearch(e.target.value);
                    setMovePage(1);
                  }}
                  className="max-w-xs"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="pb-2 font-medium">Move</th>
                    <th className="pb-2 font-medium">Method</th>
                    <th className="pb-2 text-right font-medium">Level</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedMoves.map((move) => (
                    <tr key={move.name} className="border-b border-border/50">
                      <td className="py-2 capitalize">
                        {move.name.replace(/-/g, " ")}
                      </td>
                      <td className="py-2 capitalize text-muted-foreground">
                        {move.method.replace(/-/g, " ")}
                      </td>
                      <td className="py-2 text-right tabular-nums">
                        {move.method === "level-up" ? move.level : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalMovePages > 1 && (
              <div className="mt-4 flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={movePage <= 1}
                  onClick={() => setMovePage((p) => p - 1)}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  {movePage} / {totalMovePages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={movePage >= totalMovePages}
                  onClick={() => setMovePage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="breeding" className="mt-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Egg Groups</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {species?.egg_groups.map((g) => (
                  <span
                    key={g.name}
                    className="rounded-full bg-secondary px-3 py-1 text-sm capitalize"
                  >
                    {g.name.replace(/-/g, " ")}
                  </span>
                )) ?? <span className="text-muted-foreground">Unknown</span>}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Breeding Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Approx. hatch steps
                </span>
                <span>
                  {species
                    ? (species.hatch_counter * 255).toLocaleString()
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Hatch cycles</span>
                <span>{species?.hatch_counter ?? "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Growth rate</span>
                <span className="capitalize">
                  {species?.growth_rate.name.replace(/-/g, " ") ?? "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Capture rate</span>
                <span>{species?.capture_rate ?? "—"}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="matchups" className="mt-6">
        <p className="mb-4 text-sm text-muted-foreground">
          Defensive multipliers account for every one of this Pokémon&apos;s
          types.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base text-red-400">
                Weaknesses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <MatchupBadges
                entries={defensiveMatchups.weaknesses}
                empty="No weaknesses"
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base text-sky-400">
                Resistances
              </CardTitle>
            </CardHeader>
            <CardContent>
              <MatchupBadges
                entries={defensiveMatchups.resistances}
                empty="No resistances"
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base text-violet-400">
                Immunities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <MatchupBadges
                entries={defensiveMatchups.immunities}
                empty="No immunities"
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base text-green-400">
                Strong against
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TypeNameBadges
                types={offensiveStrengths}
                empty="No super-effective types"
              />
            </CardContent>
          </Card>
        </div>

        {encounters && encounters.length > 0 && (
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-base">Locations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-h-48 space-y-1 overflow-y-auto text-sm">
                {encounters.slice(0, 20).map((enc, i) => (
                  <div key={i} className="capitalize text-muted-foreground">
                    {enc.location_area.name.replace(/-/g, " ")}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </TabsContent>
    </Tabs>
  );
}

export default PokemonStatTable;

function getAbilityDescription(ability: AbilityInfo | undefined) {
  if (!ability) return "No description is available for this ability.";

  const effect = ability.effect_entries.find(
    (entry) => entry.language.name === "en",
  );
  const flavor = ability.flavor_text_entries.find(
    (entry) => entry.language.name === "en",
  );

  return (
    effect?.short_effect ??
    flavor?.flavor_text ??
    "No description is available for this ability."
  );
}

function MatchupBadges({
  entries,
  empty,
}: {
  entries: { type: string; multiplier: number }[];
  empty: string;
}) {
  if (entries.length === 0)
    return <span className="text-sm text-muted-foreground">{empty}</span>;

  return (
    <div className="flex flex-wrap gap-2">
      {entries.map(({ type, multiplier }) => {
        const colors = getTypeColor(type);
        return (
          <span
            key={type}
            className={`rounded-full px-2.5 py-1 text-sm capitalize ${colors.bg} ${colors.text}`}
          >
            {type} ×{multiplier}
          </span>
        );
      })}
    </div>
  );
}

function TypeNameBadges({ types, empty }: { types: string[]; empty: string }) {
  if (types.length === 0)
    return <span className="text-sm text-muted-foreground">{empty}</span>;

  return (
    <div className="flex flex-wrap gap-2">
      {types.map((type) => {
        const colors = getTypeColor(type);
        return (
          <span
            key={type}
            className={`rounded-full px-2.5 py-1 text-sm capitalize ${colors.bg} ${colors.text}`}
          >
            {type}
          </span>
        );
      })}
    </div>
  );
}
