import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { FiCopy, FiMapPin, FiPhone, FiShare2 } from 'react-icons/fi'
import { FaWhatsapp } from 'react-icons/fa'
import ImageGallery from '../components/ImageGallery'
import InquiryForm from '../components/InquiryForm'
import { clientConfig } from '../config/clientConfig'
import { getPropertyById } from '../services/propertyService'
import LoadingScreen from '../components/LoadingScreen'

const DEFAULT_PHONE = clientConfig.ownerPhone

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

export default function PropertyDetailsPage() {
  const { propertyId } = useParams()
  const [property, setProperty] = useState(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const fetchProperty = async () => {
      setLoading(true)
      const result = await getPropertyById(propertyId)
      setProperty(result)
      setLoading(false)
    }

    fetchProperty()
  }, [propertyId])

  const whatsappLink = useMemo(() => {
    if (!property) {
      return '#'
    }

    const number = (property.whatsappNumber || property.callNumber || DEFAULT_PHONE).replace(/\D/g, '')
    const message = `Hi, I'm interested in:\nProperty: ${property.title}\nLocation: ${property.location}\nPrice: ${formatPrice(property.price)}`
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
  }, [property])

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  if (loading) {
    return <LoadingScreen />
  }

  if (!property) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center md:px-8">
        <h1 className="font-display text-4xl text-black">Property Not Found</h1>
        <p className="mt-3 text-slate-600">This listing might have been removed.</p>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-10 md:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <ImageGallery images={property.images} title={property.title} />

        <aside className="space-y-5 rounded-2xl border border-black/10 bg-white p-6 shadow-card">
          <h1 className="font-display text-4xl text-black">{property.title}</h1>
          <p className="text-2xl font-semibold text-gold-700">{formatPrice(property.price)}</p>
          <p className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
            <FiMapPin /> {property.location}
          </p>

          <div className="grid grid-cols-3 gap-3 text-center text-sm">
            <div className="rounded-xl border border-black/10 bg-slate-50 p-3">
              <p className="font-semibold text-black">{property.area || 'NA'}</p>
              <p className="text-slate-500">Sqft</p>
            </div>
            <div className="rounded-xl border border-black/10 bg-slate-50 p-3">
              <p className="font-semibold text-black">{property.bedrooms || 'NA'}</p>
              <p className="text-slate-500">Beds</p>
            </div>
            <div className="rounded-xl border border-black/10 bg-slate-50 p-3">
              <p className="font-semibold text-black">{property.bathrooms || 'NA'}</p>
              <p className="text-slate-500">Baths</p>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-700">{property.description}</p>

          <div className="flex flex-wrap gap-3">
            <a
              href={`tel:${property.callNumber || DEFAULT_PHONE}`}
              className="inline-flex items-center gap-2 rounded-full border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition hover:border-gold-600 hover:bg-gold-600"
            >
              <FiPhone /> Call Now
            </a>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-600 bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <FaWhatsapp /> WhatsApp
            </a>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 rounded-full border border-black/20 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-black"
            >
              {copied ? <FiCopy /> : <FiShare2 />} {copied ? 'Copied' : 'Share'}
            </button>
          </div>
        </aside>
      </div>

      <section className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_0.9fr]">
        <div className="space-y-5 rounded-2xl border border-black/10 bg-white p-6 shadow-card">
          <h2 className="font-display text-3xl text-black">Map Location</h2>
          {property.mapLink ? (
            <iframe
              src={property.mapLink}
              title="Property map"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[340px] w-full rounded-xl border border-black/10"
            />
          ) : (
            <p className="text-sm text-slate-600">Map location not available for this listing.</p>
          )}
        </div>

        <InquiryForm property={property} />
      </section>
    </div>
  )
}
