const PRICE_FILTERS = [
  { label: 'All prices', value: 'all' },
  { label: 'Under 50L', value: '0-5000000' },
  { label: '50L - 1Cr', value: '5000000-10000000' },
  { label: '1Cr - 2Cr', value: '10000000-20000000' },
  { label: 'Above 2Cr', value: '20000000-999999999' },
]

export default function PropertyFilters({
  filters,
  locationOptions,
  onSearchChange,
  onLocationChange,
  onPriceRangeChange,
  onBedroomsChange,
}) {
  return (
    <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-card md:p-7">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <input
          type="search"
          value={filters.searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by name or location"
          className="col-span-1 rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none"
        />

        <select
          value={filters.location}
          onChange={(event) => onLocationChange(event.target.value)}
          className="rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none"
        >
          <option value="all">All locations</option>
          {locationOptions.map((location) => (
            <option key={location} value={location}>
              {location}
            </option>
          ))}
        </select>

        <select
          value={filters.priceRange}
          onChange={(event) => onPriceRangeChange(event.target.value)}
          className="rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none"
        >
          {PRICE_FILTERS.map((price) => (
            <option key={price.value} value={price.value}>
              {price.label}
            </option>
          ))}
        </select>

        <select
          value={filters.bedrooms}
          onChange={(event) => onBedroomsChange(event.target.value)}
          className="rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none"
        >
          <option value="all">All bedrooms</option>
          <option value="1">1+ BHK</option>
          <option value="2">2+ BHK</option>
          <option value="3">3+ BHK</option>
          <option value="4">4+ BHK</option>
        </select>
      </div>
    </section>
  )
}
