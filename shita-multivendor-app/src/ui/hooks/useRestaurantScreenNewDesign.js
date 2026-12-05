import { useQuery, gql } from '@apollo/client'
import { restaurant as restaurantQuery } from '../../apollo/queries'

const RESTAURANT = gql`
  ${restaurantQuery}
`

export const useRestaurantQueries = (restaurantId) => {
  const { data, loading, error } = useQuery(RESTAURANT, {
    variables: { id: restaurantId },
    skip: !restaurantId
  })

  const categories = data?.restaurant?.categories || []

  const mappedCategories = categories.map((c) => ({
    _id: c._id,
    id: c._id,
    category_name: c.title,
    title: c.title,
    url: (c.foods && c.foods.length && c.foods[0].image) || data?.restaurant?.image,
    foods: c.foods || []
  }))

  const allFoods = categories.flatMap((c) =>
    (c.foods || []).map((f) => ({ ...f, category: c._id }))
  )

  return {
    popularItems: {
      data: allFoods.slice(0, 12),
      loading,
      error,
      refetch: () => {}
    },
    categories: {
      data: mappedCategories,
      loading,
      error,
      refetch: () => {}
    }
  }
}