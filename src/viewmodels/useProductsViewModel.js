import { useCallback, useEffect, useState } from "react"

const FAVORITES_STORAGE_KEY = "undertale-energy-favorites"

function createInitialFavorites(products) {
  const initialFavorites = Object.fromEntries(
    products.map((product) => [
      product.id,
      { liked: false, count: product.initialLikes },
    ]),
  )

  try {
    const storedFavorites = JSON.parse(
      localStorage.getItem(FAVORITES_STORAGE_KEY),
    )

    if (!storedFavorites || typeof storedFavorites !== "object") {
      return initialFavorites
    }

    return Object.fromEntries(
      products.map((product) => {
        const storedFavorite = storedFavorites[product.id]
        const isValid =
          typeof storedFavorite?.liked === "boolean" &&
          Number.isInteger(storedFavorite?.count) &&
          storedFavorite.count >= 0

        return [
          product.id,
          isValid ? storedFavorite : initialFavorites[product.id],
        ]
      }),
    )
  } catch {
    return initialFavorites
  }
}

export default function useProductsViewModel(products) {
  const [favorites, setFavorites] = useState(() =>
    createInitialFavorites(products),
  )

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites))
    } catch {
      // The interaction still works when storage is unavailable.
    }
  }, [favorites])

  const scrollToSection = useCallback((sectionId) => {
    document
      .getElementById(sectionId)
      ?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [])

  const toggleFavorite = useCallback((productId) => {
    setFavorites((currentFavorites) => {
      const current = currentFavorites[productId]
      if (!current) return currentFavorites

      return {
        ...currentFavorites,
        [productId]: {
          liked: !current.liked,
          count: current.count + (current.liked ? -1 : 1),
        },
      }
    })
  }, [])

  return { favorites, scrollToSection, toggleFavorite }
}
