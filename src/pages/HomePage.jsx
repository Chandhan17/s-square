import { useMemo, useState } from 'react'
import { motion as Motion } from 'framer-motion'
import PropertyCard from '../components/PropertyCard'
import PropertyFilters from '../components/PropertyFilters'
import { subscribeProperties } from '../services/propertyService'
import { useEffect } from 'react'

function parsePriceRange(priceRange) {
  if (priceRange === 'all') {
    return { min: 0, max: Number.MAX_SAFE_INTEGER }
  }

  const [min, max] = priceRange.split('-').map(Number)
  return { min, max }
}

export default function HomePage() {
  const [properties, setProperties] = useState([])
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({
    searchTerm: '',
    location: 'all',
    priceRange: 'all',
    bedrooms: 'all',
  })

  useEffect(() => {
    const unsubscribe = subscribeProperties(
      (nextProperties) => {
        setProperties(nextProperties)
        setError('')
      },
      () => setError('Unable to load properties at the moment.'),
    )

    return unsubscribe
  }, [])

  const locationOptions = useMemo(() => {
    return [...new Set(properties.map((property) => property.location).filter(Boolean))]
  }, [properties])

  const filteredProperties = useMemo(() => {
    const normalizedSearch = filters.searchTerm.trim().toLowerCase()
    const bedroomCount = filters.bedrooms === 'all' ? 0 : Number(filters.bedrooms)
    const priceBoundaries = parsePriceRange(filters.priceRange)

    return properties.filter((property) => {
      const locationMatch =
        filters.location === 'all' || property.location?.toLowerCase() === filters.location.toLowerCase()

      const searchable = `${property.title || ''} ${property.location || ''}`.toLowerCase()
      const searchMatch = normalizedSearch ? searchable.includes(normalizedSearch) : true
      const propertyPrice = Number(property.price || 0)
      const priceMatch = propertyPrice >= priceBoundaries.min && propertyPrice <= priceBoundaries.max
      const bedroomsMatch = bedroomCount ? Number(property.bedrooms || 0) >= bedroomCount : true

      return locationMatch && searchMatch && priceMatch && bedroomsMatch
    })
  }, [properties, filters])

  const featuredProperties = properties.filter((property) => property.featured)
  const recentProperties = filteredProperties.slice(0, 6)

  const handleExploreClick = () => {
    const target = document.getElementById('property-listings')

    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="pb-10">
      <section className="relative h-[90vh] min-h-[640px] w-full overflow-hidden text-white">
        <img
          src="https://images.unsplash.com/photo-1592595896551-12b371d546d5?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTZ8fHJlYWwlMjBlc3RhdGV8ZW58MHx8MHx8fDA%3D"
          alt="Luxury Property"
          className="absolute inset-0 h-full w-full scale-105 object-cover transition duration-700 hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/20" />
        <div className="relative z-10 flex h-full items-center px-6 md:px-16">
          <div className="max-w-2xl">
            <Motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="font-display text-4xl font-semibold leading-tight text-white md:text-6xl"
            >
              Find Your Dream Property
            </Motion.h1>
            <p className="mt-4 text-lg text-gray-200 md:text-xl">
              Premium residences and strategic investments in the city&apos;s most desirable neighborhoods.
            </p>
            <button
              type="button"
              onClick={handleExploreClick}
              className="mt-6 rounded-full bg-white px-6 py-3 font-medium text-black transition hover:bg-gray-200"
            >
              Explore Properties
            </button>
          </div>
        </div>
      </section>

      <div id="property-listings" className="mx-auto mt-8 flex w-full max-w-7xl flex-col gap-8 px-4 md:px-8">
        {featuredProperties.length > 0 && (
          <section>
            <h2 className="font-display text-3xl text-black">Featured Properties</h2>
            <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
              {featuredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          </section>
        )}

        <PropertyFilters
          filters={filters}
          locationOptions={locationOptions}
          onSearchChange={(value) => setFilters((prev) => ({ ...prev, searchTerm: value }))}
          onLocationChange={(value) => setFilters((prev) => ({ ...prev, location: value }))}
          onPriceRangeChange={(value) => setFilters((prev) => ({ ...prev, priceRange: value }))}
          onBedroomsChange={(value) => setFilters((prev) => ({ ...prev, bedrooms: value }))}
        />

        {error && <p className="rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700">{error}</p>}

        <section>
          <h2 className="font-display text-3xl text-black">Recently Added</h2>
          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
            {recentProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
          {!recentProperties.length && (
            <p className="mt-5 rounded-xl border border-black/10 bg-white p-5 text-sm text-slate-600">
              No properties match your search at the moment.
            </p>
          )}
        </section>
      </div>
    </div>
  )
}
