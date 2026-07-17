import { useState } from "react";
import { Filter, Grid3X3, List, LayoutList, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { POKEMON_TYPES, SORT_OPTIONS, GENERATIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type {
  PokedexFilters,
  PaginationMode,
  ViewMode,
  SortOption,
} from "@/types/pokemon";

interface FilterPanelProps {
  filters: PokedexFilters;
  onFiltersChange: (filters: Partial<PokedexFilters>) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  paginationMode: PaginationMode;
  onPaginationModeChange: (mode: PaginationMode) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
}

export function FilterPanel({
  filters,
  onFiltersChange,
  viewMode,
  onViewModeChange,
  paginationMode,
  onPaginationModeChange,
  sortBy,
  onSortChange,
}: FilterPanelProps) {
  const [showFilters, setShowFilters] = useState(false);

  const toggleType = (type: string) => {
    const types = filters.types.includes(type)
      ? filters.types.filter((t) => t !== type)
      : [...filters.types, type];
    onFiltersChange({ types });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant={showFilters ? "default" : "outline"}
          size="sm"
          onClick={() => setShowFilters(!showFilters)}
          className="gap-2"
        >
          <Filter className="h-4 w-4" />
          Filters
          {filters.types.length > 0 && (
            <span className="ml-1 rounded-full bg-primary-foreground/20 px-1.5 text-xs">
              {filters.types.length}
            </span>
          )}
        </Button>

        <Select
          value={sortBy}
          onValueChange={(v) => onSortChange(v as SortOption)}
        >
          <SelectTrigger className="w-45">
            <ArrowUpDown className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex rounded-lg border border-border">
          {[
            { mode: "grid" as ViewMode, icon: Grid3X3 },
            { mode: "list" as ViewMode, icon: List },
            { mode: "compact" as ViewMode, icon: LayoutList },
          ].map(({ mode, icon: Icon }) => (
            <button
              key={mode}
              onClick={() => onViewModeChange(mode)}
              className={cn(
                "p-2 transition-colors first:rounded-l-lg last:rounded-r-lg",
                viewMode === mode
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-accent",
              )}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Infinite scroll</span>
          <Switch
            checked={paginationMode === "infinite"}
            onCheckedChange={(checked) =>
              onPaginationModeChange(checked ? "infinite" : "classic")
            }
          />
        </div>
      </div>

      {showFilters && (
        <div className="rounded-xl border border-border bg-card p-4 space-y-4">
          <div>
            <p className="mb-2 text-sm font-medium">Type</p>
            <div className="flex flex-wrap gap-1.5">
              {POKEMON_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => toggleType(type)}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-xs capitalize transition-colors border",
                    filters.types.includes(type)
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border hover:bg-accent",
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="mb-2 text-sm font-medium">Generation</p>
              <Select
                value={filters.generation?.toString() ?? "all"}
                onValueChange={(v) =>
                  onFiltersChange({
                    generation: v === "all" ? null : Number(v),
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="All generations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All generations</SelectItem>
                  {GENERATIONS.map((g) => (
                    <SelectItem key={g.id} value={g.id.toString()}>
                      {g.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <p className="self-end text-xs text-muted-foreground sm:pb-2">
              Combine types to match Pokémon with every selected type.
            </p>
          </div>

          {(filters.types.length > 0 || filters.generation) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                onFiltersChange({
                  types: [],
                  generation: null,
                  habitat: null,
                  color: null,
                  shape: null,
                  legendary: null,
                  mythical: null,
                  baby: null,
                })
              }
            >
              Clear all filters
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
