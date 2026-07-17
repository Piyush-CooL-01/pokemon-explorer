import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { cn, capitalize } from "@/lib/utils";
import type { EvolutionChainLink } from "@/types/pokemon";
import PokemonImage from "@/components/shared/PokemonImage";
import { ROUTES } from "@/app/routes";

interface EvolutionChainProps {
  chain: EvolutionChainLink;
}

function flattenChain(
  link: EvolutionChainLink,
): { name: string; id: number }[] {
  const result: { name: string; id: number }[] = [];
  const walk = (node: EvolutionChainLink) => {
    const id = Number(node.species.url.split("/").filter(Boolean).pop());
    result.push({ name: node.species.name, id });
    node.evolves_to.forEach(walk);
  };
  walk(link);
  return result;
}

export function EvolutionChainDisplay({ chain }: EvolutionChainProps) {
  const evolutions = flattenChain(chain);

  if (evolutions.length <= 1) {
    return (
      <p className="text-sm text-muted-foreground">
        This Pokémon does not evolve.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      {evolutions.map((evo, index) => (
        <div key={evo.id} className="flex items-center gap-4">
          <Link
            to={ROUTES.POKEMON_DETAIL_PAGE(evo.id)}
            className="group flex flex-col items-center"
          >
            <PokemonImage
              id={evo.id}
              name={evo.name}
              className="h-24 w-24 transition-transform group-hover:scale-110"
            />
            <span
              className={cn(
                "mt-2 font-semibold capitalize",
              )}
            >
              {capitalize(evo.name)}
            </span>
          </Link>
          {index < evolutions.length - 1 && (
            <ChevronDown className="h-5 w-5 -rotate-90 text-muted-foreground" />
          )}
        </div>
      ))}
    </div>
  );
}
