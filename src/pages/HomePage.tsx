import { ROUTES } from "@/app/routes";
import PokemonGrid from "@/components/pokemon/PokemonGrid";
import PokemonImage from "@/components/shared/PokemonImage";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { SearchBar, type SearchBarRef } from "@/components/ui/SearchBar";
import { useDebounce } from "@/hooks/useDebounce";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import {
  FEATURED_GENERATION,
  GENERATIONS,
  POKEMON_TYPES,
  TOTAL_POKEMON,
  TRENDING_POKEMON,
} from "@/lib/constants";
import { useGetPokemonBatchQuery } from "@/services/pokemonApis";
import { useAppSelector } from "@/store/hooks";
import { selectRecentlyViewed } from "@/store/recentlyViewedSlice";
import { motion } from "motion/react";
import {
  ArrowRight,
  BarChart3,
  Clock,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { createSearchParams, Link, useNavigate } from "react-router-dom";

function HomePage() {
  const searchRef = useRef<SearchBarRef>(null);
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const recentlyViewed = useAppSelector(selectRecentlyViewed);

  const { data: trendingData, isLoading: trendingLoading } =
    useGetPokemonBatchQuery(TRENDING_POKEMON);

  const recentIds = recentlyViewed.slice(0, 6).map((r) => r.id);
  const { data: recentData, isLoading: recentLoading } =
    useGetPokemonBatchQuery(recentIds, {
      skip: recentIds.length === 0,
    });

  useKeyboardShortcuts({
    onSearch: () => searchRef.current?.focus(),
  });

  const trendingPokemon = useMemo(
    () =>
      trendingData?.map((p) => ({
        id: p.id,
        name: p.name,
        types: p.types.map((t) => t.type.name),
      })) ?? [],
    [trendingData],
  );

  const recentPokemon = useMemo(
    () =>
      recentData?.map((p) => ({
        id: p.id,
        name: p.name,
        types: p.types.map((t) => t.type.name),
      })) ?? [],
    [recentData],
  );

  const featuredGen = GENERATIONS.find((g) => g.id === FEATURED_GENERATION);

  return (
    <div className="space-y-12">
      <section
        className="relative overflow-hidden rounded-2xl border border-border 
      bg-linear-to-br from-primary/10 via-background to-violet-500/10 p-8 sm:p-12"
      >
        <motion.div
          initial={{ opacity: 0.5, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <Sparkles className="h-3 w-3" />
              Modern Pokédex Experience
            </div>

            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              Discover every <span className="gradient-text">Pokémon</span>
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
              Explore {TOTAL_POKEMON}+ Pokémon with stats, evolutions, moves,
              and more. Built for speed. Designed for delight.
            </p>

            <div className="mt-6 max-w-md">
              <SearchBar
                ref={searchRef}
                value={search}
                onChange={setSearch}
                placeholder="Search by name or ID..."
                onKeyDown={(event) => {
                  if (event.key === "Enter" && search.trim()) {
                    navigate({
                      pathname: ROUTES.POKEDEXPAGE,
                      search: search
                        ? createSearchParams({ search: search }).toString()
                        : "",
                    });
                  }
                }}
              />

              {debouncedSearch && (
                <div className="mt-2">
                  <Link
                    to={{
                      pathname: ROUTES.POKEDEXPAGE,
                      search: debouncedSearch
                        ? createSearchParams({
                            search: debouncedSearch,
                          }).toString()
                        : "",
                    }}
                    className="text-sm text-primary hover:underline"
                  >
                    Search for "{debouncedSearch}" in Pokédex →
                  </Link>
                </div>
              )}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild>
                <Link to={ROUTES.POKEDEXPAGE}>
                  Browse Pokédex
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to={ROUTES.RANDOM}>Random Pokémon</Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Quick Stats */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Pokémon", value: TOTAL_POKEMON, icon: "🎮" },
          { label: "Generations", value: 9, icon: "🌍" },
          { label: "Types", value: POKEMON_TYPES.length, icon: "⚡" },
          { label: "Regions", value: 10, icon: "🗺️" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-3 p-4">
              <span className="text-2xl">{stat.icon}</span>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Trending */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold">Trending Pokémon</h2>
          </div>
          <Link
            to={ROUTES.POKEDEXPAGE}
            className="text-sm text-primary hover:underline"
          >
            View all
          </Link>
        </div>
        <PokemonGrid
          pokemons={trendingPokemon}
          loading={trendingLoading}
          gridSize="md"
        />
      </section>

      {/* Recently Viewed */}
      {recentIds.length > 0 && (
        <section>
          <div className="mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold">Recently Viewed</h2>
          </div>
          <PokemonGrid
            pokemons={recentPokemon}
            loading={recentLoading}
            gridSize="md"
          />
        </section>
      )}

      {/* Featured Generation */}
      {featuredGen && (
        <section>
          <Card className="overflow-hidden">
            <div className="flex flex-col sm:flex-row">
              <div className="flex-1 p-6 sm:p-8">
                <div className="flex items-center gap-2 text-primary">
                  <BarChart3 className="h-5 w-5" />
                  <span className="text-sm font-medium">
                    Featured Generation
                  </span>
                </div>
                <h2 className="mt-2 text-2xl font-bold">{featuredGen.name}</h2>
                <p className="mt-2 text-muted-foreground">
                  Explore the original 151 Pokémon from Kanto. Where it all
                  began.
                </p>
                <Button className="mt-4" asChild>
                  <Link to={`/pokedex?generation=${featuredGen.id}`}>
                    Explore Gen I
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="flex items-end justify-center bg-linear-to-t from-primary/20 to-transparent p-6">
                <PokemonImage id={25} name="Pikachu" className="h-32 w-32" />
              </div>
            </div>
          </Card>
        </section>
      )}
    </div>
  );
}

export default HomePage;
