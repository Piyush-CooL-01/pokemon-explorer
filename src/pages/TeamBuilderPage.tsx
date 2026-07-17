import PokemonImage from "@/components/shared/PokemonImage";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { SearchBar } from "@/components/ui/SearchBar";
import { STAT_NAMES, STAT_ORDER } from "@/lib/constants";
import { getTypeColor } from "@/lib/type-colors";
import { cn, getStatValue } from "@/lib/utils";
import {
  useGetPokemonBatchQuery,
  useLazyGetPokemonQuery,
} from "@/services/pokemonApis";
import type { Pokemon } from "@/types/pokemon";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  clearTeam,
  removeTeamSlot,
  selectTeamSlots,
  setTeamSlot,
} from "@/store/teamBuilderSlice";
import { Plus, Users, X } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { motion } from "motion/react";

// Individual base stats top out around 150–180; a fixed reference keeps the
// average bars honest and comparable rather than always maxing one out.
const STAT_BAR_MAX = 150;

// Short labels for the four headline stats shown on each team card.
const CARD_STATS: { key: string; label: string }[] = [
  { key: "hp", label: "HP" },
  { key: "attack", label: "ATK" },
  { key: "defense", label: "DEF" },
  { key: "speed", label: "SPD" },
];

function TeamBuilderPage() {
  const dispatch = useAppDispatch();
  const slots = useAppSelector(selectTeamSlots);
  const teamIds = slots.filter((s) => s.id !== null).map((s) => s.id!);
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [fetchPokemon] = useLazyGetPokemonQuery();

  const { data: teamPokemon } = useGetPokemonBatchQuery(teamIds, {
    skip: teamIds.length === 0,
  });

  const pokemonById = useMemo(() => {
    const map = new Map<number, Pokemon>();
    teamPokemon?.forEach((p) => map.set(p.id, p));
    return map;
  }, [teamPokemon]);

  const addToTeam = async (slotIndex: number) => {
    if (!search.trim()) return;
    try {
      const result = await fetchPokemon(search.toLowerCase().trim()).unwrap();
      dispatch(
        setTeamSlot({ index: slotIndex, id: result.id, name: result.name }),
      );
      setSearch("");
      setActiveSlot(null);
    } catch {
      toast.error(
        `We couldn’t find “${search.trim()}”. Try a Pokémon name or ID.`,
      );
    }
  };

  const teamAnalysis = useMemo(() => {
    if (!teamPokemon || teamPokemon.length === 0) return null;

    const avgStats = STAT_ORDER.map((stat) => {
      const total = teamPokemon.reduce(
        (sum, p) => sum + getStatValue(p.stats, stat),
        0,
      );
      return { stat, value: Math.round(total / teamPokemon.length) };
    });

    const typeCounts: Record<string, number> = {};
    const teamTypes = new Set<string>();
    teamPokemon.forEach((p) => {
      p.types.forEach((t) => {
        typeCounts[t.type.name] = (typeCounts[t.type.name] ?? 0) + 1;
        teamTypes.add(t.type.name);
      });
    });

    const sortedTypeCounts = Object.entries(typeCounts).sort(
      (a, b) => b[1] - a[1],
    );
    const maxCount = Math.max(...sortedTypeCounts.map(([, count]) => count));

    return {
      avgStats,
      typeCounts: sortedTypeCounts,
      maxCount,
    };
  }, [teamPokemon]);

  const motionProps = {
    whileHover: { y: -4, scale: 1.02 },
    transition: { type: "spring" as const, stiffness: 400, damping: 25 },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            <h1 className="text-3xl font-bold">Team Builder</h1>
          </div>
          <p className="mt-1 text-muted-foreground">
            Build your perfect team of six
          </p>
        </div>
        {teamIds.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => dispatch(clearTeam())}
          >
            Clear Team
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {slots.map((slot, index) => {
          const details = slot.id ? pokemonById.get(slot.id) : undefined;
          const types = details?.types.map((t) => t.type.name) ?? [];

          return (
            <motion.div {...motionProps}>
              <Card
                key={index}
                role="button"
                tabIndex={0}
                aria-label={
                  slot.name
                    ? `Team slot ${index + 1}: ${slot.name}`
                    : `Add Pokémon to slot ${index + 1}`
                }
                className="group relative cursor-pointer transition-colors hover:border-primary/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                onClick={() => setActiveSlot(index)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveSlot(index);
                  }
                }}
              >
                <CardContent className="flex flex-col items-center p-3">
                  {slot.id ? (
                    <>
                      <button
                        aria-label={`Remove ${slot.name ?? "Pokémon"} from team`}
                        className="absolute right-1.5 top-1.5 rounded-full p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-accent group-hover:opacity-100 focus-visible:opacity-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          dispatch(removeTeamSlot(index));
                        }}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>

                      <PokemonImage
                        id={slot.id}
                        name={slot.name ?? ""}
                        className="h-20 w-20"
                      />
                      <p className="mt-1 text-sm font-semibold capitalize truncate w-full text-center">
                        {slot.name?.replace(/-/g, " ")}
                      </p>

                      <div className="mt-1.5 flex flex-wrap justify-center gap-1">
                        {types.map((type) => {
                          const colors = getTypeColor(type);
                          return (
                            <span
                              key={type}
                              className={cn(
                                "rounded-full px-2 py-0.5 text-[10px] font-medium capitalize",
                                colors.bg,
                                colors.text,
                              )}
                            >
                              {type}
                            </span>
                          );
                        })}
                      </div>

                      {details && (
                        <div className="mt-3 grid w-full grid-cols-2 gap-x-3 gap-y-1 border-t border-border pt-2 text-[11px]">
                          {CARD_STATS.map(({ key, label }) => (
                            <div
                              key={key}
                              className="flex items-center gap-1.5"
                            >
                              <span className="w-7 shrink-0 text-muted-foreground">
                                {label}
                              </span>
                              <span className="font-mono font-medium">
                                {getStatValue(details.stats, key)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-2 py-4 text-muted-foreground transition-colors group-hover:text-primary">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-border">
                        <Plus className="h-6 w-6" />
                      </div>
                      <span className="text-xs font-medium">Add Pokémon</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {activeSlot !== null && (
        <Card>
          <CardContent className="flex gap-2 p-4">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder={`Search Pokémon for slot ${activeSlot + 1}...`}
              className="flex-1"
            />
            <Button onClick={() => addToTeam(activeSlot)}>Add</Button>
          </CardContent>
        </Card>
      )}

      {teamAnalysis && (
        <div className="space-y-4">
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Average Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {teamAnalysis.avgStats.map(({ stat, value }) => (
                  <div key={stat} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {STAT_NAMES[stat] ?? stat}
                      </span>
                      <span className="font-mono font-medium">{value}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{
                          width: `${Math.min((value / STAT_BAR_MAX) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Type Balance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {teamAnalysis.typeCounts.map(([type, count]) => {
                  const colors = getTypeColor(type);
                  return (
                    <div key={type} className="flex items-center gap-3">
                      <span
                        className={cn(
                          "w-20 shrink-0 rounded-full px-2 py-0.5 text-center text-xs font-medium capitalize",
                          colors.bg,
                          colors.text,
                        )}
                      >
                        {type}
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{
                            width: `${(count / teamAnalysis.maxCount) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="w-4 text-right font-mono text-xs text-muted-foreground">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

export default TeamBuilderPage;
