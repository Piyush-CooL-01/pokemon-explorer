import { ROUTES } from "@/app/routes";
import { getTypeColor } from "@/lib/type-colors";
import { capitalize, cn, formatPokemonId } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { ViewMode } from "@/types/pokemon";
import { motion } from "motion/react";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import PokemonImage from "../shared/PokemonImage";
import { selectIsFavorite, toggleFavorite } from "@/store/favoritesSlice";

interface PokemonCardProps {
  id: number;
  name: string;
  types?: string[];
  viewMode?: ViewMode;
  className?: string;
}

function PokemonCard({
  id,
  name,
  types = [],
  viewMode = "grid",
  className,
}: PokemonCardProps) {
  const dispatch = useAppDispatch();
  const isFavorite = useAppSelector(selectIsFavorite(id));

  const motionProps = {
    whileHover: { y: -4, scale: 1.02 },
    transition: { type: "spring" as const, stiffness: 400, damping: 25 },
  };

  if (viewMode === "list") {
    return (
      <motion.div {...motionProps}>
        <article
          className={cn(
            "group flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50 hover:bg-accent/50",
            className,
          )}
        >
          <Link
            to={ROUTES.POKEMON_DETAIL_PAGE(id)}
            className="flex min-w-0 flex-1 items-center gap-4"
          >
            <span className="text-sm font-mono text-muted-foreground">
              {formatPokemonId(id)}
            </span>
            <PokemonImage id={id} name={name} className="h-12 w-12" />
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-semibold capitalize">
                {name.replace(/-/g, " ")}
              </h3>
              <div className="mt-1 flex gap-1">
                {types.map((type) => {
                  const colors = getTypeColor(type);
                  return (
                    <span
                      key={type}
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs capitalize",
                        colors.bg,
                        colors.text,
                      )}
                    >
                      {type}
                    </span>
                  );
                })}
              </div>
            </div>
          </Link>
          <FavoriteButton
            isFavorite={isFavorite}
            onClick={() => {
              dispatch(toggleFavorite({ id, name }));
            }}
          />
        </article>
      </motion.div>
    );
  }

  if (viewMode === "compact") {
    return (
      <motion.div {...motionProps}>
        <Link
          to={ROUTES.POKEMON_DETAIL_PAGE(id)}
          className={cn(
            "group flex flex-col items-center rounded-lg border border-border bg-card p-2 transition-colors hover:border-primary/50",
            className,
          )}
        >
          <PokemonImage id={id} name={name} className="h-16 w-16" />
          <span className="mt-1 text-xs font-medium capitalize truncate w-full text-center">
            {name.replace(/-/g, " ")}
          </span>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div {...motionProps}>
      <article
        className={cn(
          "group relative flex flex-col items-center rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5",
          className,
        )}
      >
        <div className="absolute right-3 top-3 z-10">
          <FavoriteButton
            isFavorite={isFavorite}
            onClick={() => {
              dispatch(toggleFavorite({ id, name }));
            }}
          />
        </div>

        <Link
          to={ROUTES.POKEMON_DETAIL_PAGE(id)}
          className="flex flex-col items-center w-full"
        >
          <span className="self-start text-xs font-mono text-muted-foreground">
            {formatPokemonId(id)}
          </span>

          <PokemonImage
            id={id}
            name={name}
            className="h-28 w-28 transition-transform group-hover:scale-110"
          />

          <h3 className="mt-2 text-lg font-semibold capitalize">
            {capitalize(name)}
          </h3>

          <div className="mt-2 flex gap-1.5">
            {types.map((type) => {
              const colors = getTypeColor(type);
              return (
                <span
                  key={type}
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
                    colors.bg,
                    colors.text,
                  )}
                >
                  {type}
                </span>
              );
            })}
          </div>
        </Link>
      </article>
    </motion.div>
  );
}

function FavoriteButton({
  isFavorite,
  onClick,
}: {
  isFavorite: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-full p-1.5 transition-colors hover:bg-accent"
      aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
    >
      <Heart
        className={cn(
          "h-4 w-4 transition-colors",
          isFavorite ? "fill-red-500 text-red-500" : "text-muted-foreground",
        )}
      />
    </button>
  );
}

export default PokemonCard;
