import { InfoChip } from "./InfoChip";
import { Ruler, Sparkles, Weight } from "lucide-react";
import { TypeBadges } from "../TypeBadge";
import { capitalize, formatHeight, formatPokemonId, formatWeight } from "@/lib/utils";
import type { Pokemon, PokemonSpecies } from "@/types/pokemon";
import { useMemo } from "react";
import { GENERATIONS } from "@/lib/constants";
import PokemonImage from "@/components/shared/PokemonImage";
import { motion } from "motion/react";

interface Props {
  pokemon: Pokemon;
  species?: PokemonSpecies;
}

function PokemonBasicInfoHeader({ pokemon, species }: Props) {
  const genus =
    species?.genera.find((entry) => entry.language.name === "en")?.genus ?? "";

  const generation = useMemo(
    () =>
      GENERATIONS.find(
        (g) => pokemon && pokemon.id >= g.range[0] && pokemon.id <= g.range[1],
      ),
    [pokemon],
  );

  const genderRatio =
    species && species.gender_rate >= 0
      ? {
          female: (species.gender_rate / 8) * 100,
          male: ((8 - species.gender_rate) / 8) * 100,
        }
      : null;

  const flavorText = useMemo(() => {
    if (!species) return "";
    const entries = species.flavor_text_entries.filter(
      (entry) => entry.language.name === "en",
    );
    return entries[entries.length - 1]?.flavor_text.replace(/\f/g, " ") ?? "";
  }, [species]);

  return (
     <div className="grid gap-8 lg:grid-cols-2">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-linear-to-b from-primary/5 to-transparent p-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <PokemonImage
              id={pokemon.id}
              name={pokemon.name}
              className="h-64 w-64 drop-shadow-2xl"
            />
          </motion.div>
        </div>

        
    <div className="space-y-4">
      <div>
        <span className="text-sm font-mono text-muted-foreground">
          {formatPokemonId(pokemon.id)}
        </span>
        <h1 className="text-4xl font-bold capitalize">
          {capitalize(pokemon.name)}
        </h1>
        {genus && <p className="text-muted-foreground">{genus}</p>}
      </div>

      <TypeBadges types={pokemon.types.map((t) => t.type.name)} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <InfoChip
          icon={Ruler}
          label="Height"
          value={formatHeight(pokemon.height)}
        />
        <InfoChip
          icon={Weight}
          label="Weight"
          value={formatWeight(pokemon.weight)}
        />
        {generation && (
          <InfoChip
            icon={Sparkles}
            label="Generation"
            value={generation.name}
          />
        )}
        {species?.habitat && (
          <InfoChip label="Habitat" value={capitalize(species.habitat.name)} />
        )}

        {genderRatio && (
          <InfoChip
            label="Gender"
            value={`♂ ${genderRatio.male.toFixed(0)}% / ♀ ${genderRatio.female.toFixed(0)}%`}
          />
        )}
      </div>

      {flavorText && (
        <p className="rounded-lg border border-border bg-card p-4 text-sm italic text-muted-foreground">
          "{flavorText}"
        </p>
      )}
    </div>
      </div>
      
  );
}

export default PokemonBasicInfoHeader;
