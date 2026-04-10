import { Link } from 'react-router-dom'

function formatPrice(price) {
  if (!price) {
    return 'Price on request'
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(price))
}

export default function PropertyCard({ property }) {
  const primaryImage = property.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80'
  const isFeatured = Boolean(property.featured ?? property.isFeatured)

  return (
    <article className="group overflow-hidden rounded-2xl border border-black/10 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-64 overflow-hidden">
        {isFeatured && (
          <div className="absolute left-2 top-2 z-10 rounded bg-yellow-500 px-2 py-1 text-xs text-black">
            Featured
          </div>
        )}
        <img
          src={primaryImage}
          alt={property.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>

      <div className="space-y-3 p-5">
        <h3 className="line-clamp-1 font-display text-2xl text-black">{property.title}</h3>
        <p className="text-xl font-semibold text-gold-700">{formatPrice(property.price)}</p>
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500">{property.location}</p>
        <p className="line-clamp-2 text-sm text-slate-700">{property.description}</p>

        <Link
          to={`/property/${property.id}`}
          className="inline-flex rounded-full border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition hover:border-gold-600 hover:bg-gold-600"
        >
          View Details
        </Link>
      </div>
    </article>
  )
}
