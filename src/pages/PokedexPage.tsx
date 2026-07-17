import { FilterPanel } from "@/components/pokemon/FilterPanel";
import PokemonGrid from "@/components/pokemon/PokemonGrid";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { SearchBar, type SearchBarRef } from "@/components/ui/SearchBar";
import { useDebounce } from "@/hooks/useDebounce";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { GENERATIONS, PAGE_SIZE } from "@/lib/constants";
import { extractIdFromUrl, getStatValue } from "@/lib/utils";
import {
  useGetAllPokemonNamesQuery,
  useGetPokemonBatchQuery,
  useGetPokemonByTypesQuery,
} from "@/services/pokemonApis";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectSettings,
  setPaginationMode,
  setSortBy,
  setViewMode,
} from "@/store/settingsSlice";
import type { PokedexFilters, Pokemon } from "@/types/pokemon";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";

const defaultFilters: PokedexFilters = {
  search: "",
  types: [],
  generation: null,
  habitat: null,
  color: null,
  shape: null,
  legendary: null,
  mythical: null,
  baby: null,
  minWeight: null,
  maxWeight: null,
  minHeight: null,
  maxHeight: null,
};

type CatalogEntry = { id: number; name: string };
const EMPTY_POKEMON: Pokemon[] = [];

function PokedexPage() {
  const searchRef = useRef<SearchBarRef>(null);
  const [searchParams] = useSearchParams();
  const dispatch = useAppDispatch();
  const { viewMode, paginationMode, sortBy, gridSize } =
    useAppSelector(selectSettings);
  const [filters, setFilters] = useState<PokedexFilters>({
    ...defaultFilters,
    search: searchParams.get("search") ?? "",
    generation: searchParams.get("generation")
      ? Number(searchParams.get("generation"))
      : null,
  });
  const [page, setPage] = useState(1);
  const [loadedInfinitePokemon, setLoadedInfinitePokemon] = useState<Pokemon[]>(
    [],
  );
  const debouncedSearch = useDebounce(filters.search);
  const typeKey = [...filters.types].sort().join(",");

  useKeyboardShortcuts({ onSearch: () => searchRef.current?.focus() });

  // The canonical species catalogue is a small request that RTK Query caches for
  // an hour. It lets partial name and ID searches work across the entire Pokédex,
  // not just the currently visible page.
  const {
    data: catalogData,
    isLoading: isCatalogLoading,
    isError: isCatalogError,
    refetch: refetchCatalog,
  } = useGetAllPokemonNamesQuery();
  const {
    data: typeMatches,
    isLoading: isTypeLoading,
    isError: isTypeError,
    refetch: refetchTypes,
  } = useGetPokemonByTypesQuery(filters.types, {
    skip: filters.types.length === 0,
  });

  const catalog = useMemo<CatalogEntry[]>(
    () =>
      catalogData?.results
        .map((pokemon) => ({
          id: extractIdFromUrl(pokemon.url),
          name: pokemon.name,
        }))
        .filter((pokemon) => pokemon.id > 0) ?? [],
    [catalogData],
  );

  const matchingTypeIds = useMemo(
    () =>
      typeMatches
        ? new Set(typeMatches.map((pokemon) => extractIdFromUrl(pokemon.url)))
        : null,
    [typeMatches],
  );

  const matchingPokemon = useMemo(() => {
    let items = catalog;

    if (matchingTypeIds) {
      items = items.filter((pokemon) => matchingTypeIds.has(pokemon.id));
    }

    if (filters.generation) {
      const generation = GENERATIONS.find(
        (item) => item.id === filters.generation,
      );
      if (generation) {
        items = items.filter(
          (pokemon) =>
            pokemon.id >= generation.range[0] &&
            pokemon.id <= generation.range[1],
        );
      }
    }

    const query = debouncedSearch.trim().toLowerCase();
    if (query) {
      const normalizedId = query.replace(/^#/, "").replace(/^0+/, "");
      items = items.filter((pokemon) => {
        const id = String(pokemon.id);
        return (
          pokemon.name.includes(query) ||
          id.includes(normalizedId) ||
          String(pokemon.id).padStart(4, "0").includes(normalizedId)
        );
      });
    }

    const [field, direction] = sortBy.split("-") as [string, "asc" | "desc"];
    if (field === "id" || field === "name") {
      items = [...items].sort((a, b) => {
        const comparison =
          field === "id" ? a.id - b.id : a.name.localeCompare(b.name);
        return direction === "desc" ? -comparison : comparison;
      });
    }

    return items;
  }, [catalog, matchingTypeIds, filters.generation, debouncedSearch, sortBy]);

  const totalPages = Math.max(1, Math.ceil(matchingPokemon.length / PAGE_SIZE));
  const currentPageEntries = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return matchingPokemon.slice(start, start + PAGE_SIZE);
  }, [matchingPokemon, page]);
  const requestedEntries = currentPageEntries;
  const requestedIds = requestedEntries.map((pokemon) => pokemon.id);
  const requestedIdsKey = requestedIds.join(",");
  const {
    data: fetchedPokemon,
    isLoading: isPokemonLoading,
    isError: isPokemonError,
    refetch: refetchPokemon,
  } = useGetPokemonBatchQuery(requestedIds, {
    skip: requestedIds.length === 0,
  });

  useEffect(() => {
    if (paginationMode !== "infinite" || !fetchedPokemon) return;

    setLoadedInfinitePokemon((previous) => {
      if (page === 1) return fetchedPokemon;
      const byId = new Map(previous.map((pokemon) => [pokemon.id, pokemon]));
      fetchedPokemon.forEach((pokemon) => byId.set(pokemon.id, pokemon));
      return [...byId.values()];
    });
  }, [fetchedPokemon, page, paginationMode, requestedIdsKey]);

  // A changed filter, search, or loading mode is a new result set. Returning to
  // page one also ensures the infinite-scroll cache cannot leak previous results.
  useEffect(() => {
    setPage(1);
    setLoadedInfinitePokemon([]);
  }, [debouncedSearch, typeKey, filters.generation, paginationMode]);

  const visibleEntries = useMemo(
    () =>
      paginationMode === "infinite"
        ? matchingPokemon.slice(0, page * PAGE_SIZE)
        : currentPageEntries,
    [paginationMode, matchingPokemon, page, currentPageEntries],
  );
  const displayedPokemonData = useMemo(
    () =>
      paginationMode === "infinite"
        ? loadedInfinitePokemon.length > 0
          ? loadedInfinitePokemon
          : (fetchedPokemon ?? EMPTY_POKEMON)
        : (fetchedPokemon ?? EMPTY_POKEMON),
    [paginationMode, loadedInfinitePokemon, fetchedPokemon],
  );

  const pokemon = useMemo(() => {
    const pokemonById = new Map(
      displayedPokemonData.map((item) => [item.id, item]),
    );
    const items = visibleEntries.flatMap((entry) => {
      const details = pokemonById.get(entry.id);
      if (!details) return [];
      return [
        {
          id: details.id,
          name: details.name,
          types: details.types.map((type) => type.type.name),
          height: details.height,
          weight: details.weight,
          hp: getStatValue(details.stats, "hp"),
          attack: getStatValue(details.stats, "attack"),
          defense: getStatValue(details.stats, "defense"),
          speed: getStatValue(details.stats, "speed"),
        },
      ];
    });

    const [field, direction] = sortBy.split("-") as [string, "asc" | "desc"];
    if (
      !["height", "weight", "hp", "attack", "defense", "speed"].includes(field)
    )
      return items;

    return [...items].sort((a, b) => {
      const comparison =
        (a[field as keyof typeof a] as number) -
        (b[field as keyof typeof b] as number);
      return direction === "desc" ? -comparison : comparison;
    });
  }, [displayedPokemonData, visibleEntries, sortBy]);

  const hasMore = page < totalPages;
  const loadMore = useCallback(() => {
    if (!isPokemonLoading && hasMore) setPage((current) => current + 1);
  }, [hasMore, isPokemonLoading]);
  const sentinelRef = useInfiniteScroll(
    loadMore,
    paginationMode === "infinite" && hasMore,
  );

  const isInitialLoad =
    isCatalogLoading || isTypeLoading || (isPokemonLoading && page === 1);
  const hasError = isCatalogError || isTypeError || isPokemonError;

  if (hasError) {
    return (
      <ErrorState
        title="Couldn’t load the Pokédex"
        message="We couldn’t reach PokéAPI. Check your connection and try again."
        onRetry={() => {
          refetchCatalog();
          if (filters.types.length > 0) refetchTypes();
          if (requestedIds.length > 0) refetchPokemon();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Pokédex</h1>
        <p className="mt-1 text-muted-foreground">
          {isCatalogLoading
            ? "Loading the complete Pokémon catalogue…"
            : `${matchingPokemon.length.toLocaleString()} Pokémon found`}
        </p>
      </div>

      <SearchBar
        ref={searchRef}
        value={filters.search}
        onChange={(value) =>
          setFilters((current) => ({ ...current, search: value }))
        }
      />

      <FilterPanel
        filters={filters}
        onFiltersChange={(partial) =>
          setFilters((current) => ({ ...current, ...partial }))
        }
        viewMode={viewMode}
        onViewModeChange={(mode) => dispatch(setViewMode(mode))}
        paginationMode={paginationMode}
        onPaginationModeChange={(mode) => dispatch(setPaginationMode(mode))}
        sortBy={sortBy}
        onSortChange={(sort) => dispatch(setSortBy(sort))}
      />

      <PokemonGrid
        pokemons={pokemon}
        viewMode={viewMode}
        gridSize={gridSize}
        loading={isInitialLoad}
      />

      {paginationMode === "classic" && matchingPokemon.length > 0 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      )}

      {paginationMode === "infinite" && (
        <div
          ref={sentinelRef}
          className="flex h-12 items-center justify-center text-sm text-muted-foreground"
        >
          {isPokemonLoading && page > 1
            ? "Loading more Pokémon…"
            : hasMore
              ? "Scroll to load more"
              : "You’ve reached the end"}
        </div>
      )}
    </div>
  );
}

export default PokedexPage;
