import { createApi, fetchBaseQuery, retry } from '@reduxjs/toolkit/query/react'
import type {
  AbilityInfo,
  EvolutionChain,
  NamedResource,
  Pokemon,
  PokemonEncounter,
  PokemonListResponse,
  PokemonSpecies,
  TypeInfo,
} from '@/types/pokemon'
import { POKEAPI_BASE } from '@/lib/constants'

export const pokemonApi = createApi({
  reducerPath: 'pokemonApi',
  // PokeAPI is a public service and can occasionally return a transient error.
  // Retrying a couple of times makes the UI much more resilient without masking
  // permanent errors such as an invalid Pokémon id.
  baseQuery: retry(fetchBaseQuery({ baseUrl: POKEAPI_BASE }), { maxRetries: 2 }),
  tagTypes: ['Pokemon', 'Species', 'Evolution', 'Type', 'Generation', 'Ability'],
  endpoints: (builder) => ({
    getAllPokemonNames: builder.query<PokemonListResponse, void>({
      // Species gives us one canonical entry per Pokémon, avoiding alternate
      // forms in name searches and the primary Pokédex list.
      query: () => 'pokemon-species?limit=2000&offset=0',
      providesTags: ['Species'],
      keepUnusedDataFor: 60 * 60,
    }),

    getPokemon: builder.query<Pokemon, string | number>({
      query: (idOrName) => `pokemon/${encodeURIComponent(String(idOrName).trim().toLowerCase())}`,
      providesTags: (_r, _e, id) => [{ type: 'Pokemon', id }],
    }),

    getPokemonBatch: builder.query<Pokemon[], number[]>({
      async queryFn(ids, _api, _extra, baseQuery) {
        const uniqueIds = [...new Set(ids)].filter((id) => Number.isInteger(id) && id > 0)
        if (uniqueIds.length === 0) return { data: [] }

        // A few pages (for example Statistics) request many Pokémon at once.
        // Small batches prevent a burst of 100+ public API requests and reduce
        // rate-limit failures on slower connections.
        const data: Pokemon[] = []
        let firstError: unknown
        const batchSize = 12

        for (let index = 0; index < uniqueIds.length; index += batchSize) {
          const results = await Promise.all(
            uniqueIds.slice(index, index + batchSize).map((id) => baseQuery(`pokemon/${id}`)),
          )

          results.forEach((result) => {
            if (result.data) data.push(result.data as Pokemon)
            if (result.error && !firstError) firstError = result.error
          })
        }

        if (data.length === 0 && firstError) {
          return { error: firstError as never }
        }

        return { data }
      },
      providesTags: (result) =>
        result ? result.map((p) => ({ type: 'Pokemon' as const, id: p.id })) : ['Pokemon'],
    }),

    getPokemonSpecies: builder.query<PokemonSpecies, string | number>({
      query: (idOrName) => `pokemon-species/${idOrName}`,
      providesTags: (_r, _e, id) => [{ type: 'Species', id }],
    }),

    getEvolutionChain: builder.query<EvolutionChain, number>({
      query: (id) => `evolution-chain/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Evolution', id }],
    }),

    getType: builder.query<TypeInfo, string>({
      query: (type) => `type/${type}`,
      providesTags: (_r, _e, type) => [{ type: 'Type', id: type }],
    }),

    getTypeBatch: builder.query<TypeInfo[], string[]>({
      async queryFn(types, _api, _extra, baseQuery) {
        const uniqueTypes = [...new Set(types)].filter(Boolean).sort()
        if (uniqueTypes.length === 0) return { data: [] }

        const results = await Promise.all(
          uniqueTypes.map((type) => baseQuery(`type/${encodeURIComponent(type)}`)),
        )
        const data = results.flatMap((result) => (result.data ? [result.data as TypeInfo] : []))
        const firstError = results.find((result) => result.error)?.error

        if (data.length === 0 && firstError) return { error: firstError as never }
        return { data }
      },
      providesTags: (result) =>
        result ? result.map((type) => ({ type: 'Type' as const, id: type.name })) : ['Type'],
      keepUnusedDataFor: 60 * 30,
    }),

    getAbilityBatch: builder.query<AbilityInfo[], string[]>({
      async queryFn(abilityNames, _api, _extra, baseQuery) {
        const uniqueNames = [...new Set(abilityNames)].filter(Boolean).sort()
        if (uniqueNames.length === 0) return { data: [] }

        const results = await Promise.all(
          uniqueNames.map((name) => baseQuery(`ability/${encodeURIComponent(name)}`)),
        )
        const data = results.flatMap((result) => (result.data ? [result.data as AbilityInfo] : []))
        const firstError = results.find((result) => result.error)?.error

        if (data.length === 0 && firstError) return { error: firstError as never }
        return { data }
      },
      providesTags: (result) =>
        result
          ? result.map((ability) => ({ type: 'Ability' as const, id: ability.name }))
          : ['Ability'],
      keepUnusedDataFor: 60 * 60,
    }),

    getPokemonByTypes: builder.query<NamedResource[], string[]>({
      async queryFn(types, _api, _extra, baseQuery) {
        const uniqueTypes = [...new Set(types)].sort()
        if (uniqueTypes.length === 0) return { data: [] }

        const results = await Promise.all(
          uniqueTypes.map((type) => baseQuery(`type/${encodeURIComponent(type)}`)),
        )
        const failedRequest = results.find((result) => result.error)
        if (failedRequest?.error) return { error: failedRequest.error as never }

        const typeLists = results.map((result) => (result.data as TypeInfo).pokemon)
        const idsPresentInEveryType = typeLists.reduce<Set<number> | null>(
          (matchingIds, entries) => {
            const ids = new Set(
              entries.map((entry) => Number(entry.pokemon.url.split('/').filter(Boolean).pop())),
            )
            if (!matchingIds) return ids
            return new Set([...matchingIds].filter((id) => ids.has(id)))
          },
          null,
        )

        const matchingIds = idsPresentInEveryType ?? new Set<number>()
        const canonicalEntries = typeLists[0]
          .filter((entry) =>
            matchingIds.has(Number(entry.pokemon.url.split('/').filter(Boolean).pop())),
          )
          .map((entry) => entry.pokemon)

        return { data: canonicalEntries }
      },
      providesTags: ['Type'],
      keepUnusedDataFor: 60 * 30,
    }),

    getPokemonEncounters: builder.query<PokemonEncounter[], number>({
      query: (id) => `pokemon/${id}/encounters`,
    }),
  }),
})

export const {
  useGetAllPokemonNamesQuery,
  useGetPokemonQuery,
  useGetPokemonBatchQuery,
  useGetPokemonByTypesQuery,
  useGetPokemonSpeciesQuery,
  useGetEvolutionChainQuery,
  useGetTypeQuery,
  useGetTypeBatchQuery,
  useGetAbilityBatchQuery,
  useGetPokemonEncountersQuery,
  useLazyGetPokemonQuery,
} = pokemonApi
