import { useEffect, useRef } from 'react'

export function useInfiniteScroll(callback: () => void, enabled: boolean) {
  const observerRef = useRef<IntersectionObserver | null>(null)
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!enabled) {
      observerRef.current?.disconnect()
      return
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) callback()
      },
      { threshold: 0.1 },
    )

    const sentinel = sentinelRef.current
    if (sentinel) observerRef.current.observe(sentinel)

    return () => {
      observerRef.current?.disconnect()
    }
  }, [callback, enabled])

  return sentinelRef
}
