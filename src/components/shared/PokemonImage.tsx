import { cn, getPokemonImageUrl, getPokemonSpriteUrl } from "@/lib/utils";
import { useEffect, useState } from "react";

interface PokemonImageProps {
  id: number;
  name: string;
  className?: string;
}

function PokemonImage({ id, name, className }: PokemonImageProps) {
  const [src, setSrc] = useState(getPokemonImageUrl(id));

  const [fallbackUsed, setFallbackUsed] = useState(false);

  useEffect(() => {
    setSrc(getPokemonImageUrl(id));
    setFallbackUsed(false);
  }, [id]);

 return (
    <img
      src={src}
      alt={name}
      className={cn('object-contain', className)}
      loading="lazy"
      onError={() => {
        if (!fallbackUsed) {
          setFallbackUsed(true)
          setSrc(getPokemonSpriteUrl(id))
        }
      }}
    />
  )
}

export default PokemonImage;
