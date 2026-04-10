import { useEffect, useMemo, useState } from 'react'
import {
  addProperty,
  removeProperty,
  subscribeProperties,
  updateProperty,
} from '../services/propertyService'
import {
  markInquiryAsContacted,
  removeInquiry,
  subscribeInquiries,
} from '../services/inquiryService'
import { seedDemoData } from '../utils/seedData'

const initialForm = {
  title: '',
  price: '',
  location: '',
  description: '',
  bedrooms: '',
  bathrooms: '',
  area: '',
  mapLink: '',
  callNumber: '',
  whatsappNumber: '',
  isFeatured: false,
  images: [],
}

function normalizeImages(images = []) {
  if (!Array.isArray(images)) {
    return []
  }

  return images
    .map((image) => ({
      imageUrl: image?.imageUrl || '',
      public_id: image?.public_id || '',
    }))
    .filter((image) => Boolean(image.imageUrl))
}

function createCloudinaryWidget(onUploadSuccess) {
  const cloudinary = window.cloudinary

  if (!cloudinary?.createUploadWidget) {
    throw new Error('Cloudinary upload widget is not available.')
  }

  return cloudinary.createUploadWidget(
    {
      cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME,
      uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
      multiple: true,
    },
    (error, result) => {
      if (error) {
        console.error('Cloudinary widget error', error)
        return
      }

      if (result?.event === 'success') {
        onUploadSuccess({
          imageUrl: result.info.secure_url,
          public_id: result.info.public_id,
        })
      }
    },
  )
}

function formatDate(dateValue) {
  if (!dateValue?.toDate) {
    return '--'
  }

  return dateValue.toDate().toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('properties')
  const [properties, setProperties] = useState([])
  const [inquiries, setInquiries] = useState([])
  const [editingPropertyId, setEditingPropertyId] = useState('')
  const [formData, setFormData] = useState(initialForm)
  const [error, setError] = useState('')
  const [isSeeding, setIsSeeding] = useState(false)

  useEffect(() => {
    const unsubscribeProperties = subscribeProperties(
      setProperties,
      () => setError('Unable to fetch properties.'),
    )

    const unsubscribeInquiries = subscribeInquiries(
      setInquiries,
      () => setError('Unable to fetch inquiries.'),
    )

    return () => {
      unsubscribeProperties()
      unsubscribeInquiries()
    }
  }, [])

  const isEditing = useMemo(() => Boolean(editingPropertyId), [editingPropertyId])

  const resetForm = () => {
    setEditingPropertyId('')
    setFormData(initialForm)
  }

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSeedDemoData = async () => {
    setError('')
    setIsSeeding(true)

    try {
      const result = await seedDemoData()

      if (!result.seeded) {
        setError(result.reason || 'Demo data already exists.')
        return
      }

      window.alert('Demo data seeded successfully.')
    } catch (seedError) {
      console.error('Unable to seed demo data', seedError)
      setError('Unable to seed demo data.')
    } finally {
      setIsSeeding(false)
    }
  }

  const handleImageUpload = () => {
    setError('')

    try {
      const widget = createCloudinaryWidget((uploadedImage) => {
        setFormData((prev) => {
          const isDuplicate = prev.images.some(
            (image) => image.public_id === uploadedImage.public_id || image.imageUrl === uploadedImage.imageUrl,
          )

          if (isDuplicate) {
            return prev
          }

          return {
            ...prev,
            images: [...prev.images, uploadedImage],
          }
        })
      })

      widget.open()
    } catch (uploadError) {
      console.error('Unable to open Cloudinary widget', uploadError)
      setError('Unable to open the image upload widget.')
    }
  }

  const handleRemoveImage = (indexToRemove) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, index) => index !== indexToRemove),
    }))
  }

  const handlePropertySubmit = async (event) => {
    event.preventDefault()
    setError('')

    const payload = {
      title: formData.title,
      price: Number(formData.price),
      location: formData.location,
      description: formData.description,
      bedrooms: Number(formData.bedrooms),
      bathrooms: Number(formData.bathrooms),
      area: Number(formData.area),
      mapLink: formData.mapLink,
      callNumber: formData.callNumber,
      whatsappNumber: formData.whatsappNumber,
      featured: Boolean(formData.isFeatured),
      isFeatured: Boolean(formData.isFeatured),
      images: normalizeImages(formData.images),
    }

    try {
      if (isEditing) {
        await updateProperty(editingPropertyId, payload)
      } else {
        await addProperty(payload)
      }

      resetForm()
    } catch (submitError) {
      console.error('Unable to save property', submitError)
      setError('Unable to save property.')
    }
  }

  const handleEditProperty = (property) => {
    setEditingPropertyId(property.id)
    setFormData({
      title: property.title || '',
      price: property.price || '',
      location: property.location || '',
      description: property.description || '',
      bedrooms: property.bedrooms || '',
      bathrooms: property.bathrooms || '',
      area: property.area || '',
      mapLink: property.mapLink || '',
      callNumber: property.callNumber || '',
      whatsappNumber: property.whatsappNumber || '',
      isFeatured: Boolean(property.featured ?? property.isFeatured),
      images: normalizeImages(property.images),
    })

    setActiveTab('properties')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteProperty = async (propertyId) => {
    if (!window.confirm('Delete this property?')) {
      return
    }

    await removeProperty(propertyId)
    if (editingPropertyId === propertyId) {
      resetForm()
    }
  }

  const handleDeleteInquiry = async (inquiryId) => {
    if (!window.confirm('Delete this inquiry?')) {
      return
    }

    await removeInquiry(inquiryId)
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 md:px-8">
      <section className="rounded-2xl border border-black/10 bg-white p-6 shadow-card">
        <h1 className="font-display text-4xl text-black">Admin Dashboard</h1>
        <p className="mt-2 text-sm text-slate-600">Manage your listings and monitor all incoming leads in one place.</p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('properties')}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              activeTab === 'properties' ? 'bg-black text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Manage Properties
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('inquiries')}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              activeTab === 'inquiries' ? 'bg-black text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            View Inquiries
          </button>
          <button
            type="button"
            onClick={handleSeedDemoData}
            disabled={isSeeding}
            className="rounded-full border border-gold-600 px-4 py-2 text-sm font-semibold text-gold-700 transition hover:bg-gold-600 hover:text-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSeeding ? 'Seeding Demo Data...' : 'Seed Demo Data'}
          </button>
        </div>
      </section>

      {error && <p className="rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700">{error}</p>}

      {activeTab === 'properties' && (
        <section className="space-y-6">
          <form onSubmit={handlePropertySubmit} className="rounded-2xl border border-black/10 bg-white p-6 shadow-card">
            <h2 className="font-display text-3xl text-black">
              {isEditing ? 'Edit Property' : 'Add Property'}
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <input required value={formData.title} onChange={(event) => handleFieldChange('title', event.target.value)} placeholder="Title" className="rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none" />
              <input required value={formData.price} onChange={(event) => handleFieldChange('price', event.target.value)} placeholder="Price" className="rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none" />
              <input required value={formData.location} onChange={(event) => handleFieldChange('location', event.target.value)} placeholder="Location" className="rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none" />
              <input required value={formData.area} onChange={(event) => handleFieldChange('area', event.target.value)} placeholder="Area (sqft)" className="rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none" />
              <input required value={formData.bedrooms} onChange={(event) => handleFieldChange('bedrooms', event.target.value)} placeholder="Bedrooms" className="rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none" />
              <input required value={formData.bathrooms} onChange={(event) => handleFieldChange('bathrooms', event.target.value)} placeholder="Bathrooms" className="rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none" />
              <input value={formData.callNumber} onChange={(event) => handleFieldChange('callNumber', event.target.value)} placeholder="Call number (+91...)" className="rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none" />
              <input value={formData.whatsappNumber} onChange={(event) => handleFieldChange('whatsappNumber', event.target.value)} placeholder="WhatsApp number (+91...)" className="rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none" />
            </div>

            <input value={formData.mapLink} onChange={(event) => handleFieldChange('mapLink', event.target.value)} placeholder="Google Maps embed link" className="mt-4 w-full rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none" />

            <textarea required rows={4} value={formData.description} onChange={(event) => handleFieldChange('description', event.target.value)} placeholder="Description" className="mt-4 w-full rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none" />
            <div className="mt-4 rounded-xl border border-black/10 bg-slate-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-black">Property Images</p>
                  <p className="text-sm text-slate-600">Upload multiple images with Cloudinary and manage them here.</p>
                </div>
                <button
                  type="button"
                  onClick={handleImageUpload}
                  className="rounded-full border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition hover:border-gold-600 hover:bg-gold-600"
                >
                  Upload Images
                </button>
              </div>

              <div className="mt-4">
                {formData.images.length ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {formData.images.map((image, index) => (
                      <div key={`${image.public_id || image.imageUrl}-${index}`} className="overflow-hidden rounded-xl border border-black/10 bg-white">
                        <img src={image.imageUrl} alt={`Uploaded ${index + 1}`} className="h-40 w-full object-cover" />
                        <div className="flex items-center justify-between gap-3 p-3">
                          <p className="truncate text-xs text-slate-600">{image.public_id || 'Cloudinary upload'}</p>
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(index)}
                            className="rounded-full border border-red-600 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-red-600"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No images uploaded yet.</p>
                )}
              </div>
            </div>

            <label className="mt-4 flex items-center gap-2 text-sm font-medium text-slate-700">
              <input type="checkbox" checked={formData.isFeatured} onChange={(event) => handleFieldChange('isFeatured', event.target.checked)} />
              Mark as featured
            </label>

            <div className="mt-5 flex flex-wrap gap-3">
              <button type="submit" className="rounded-full border border-black bg-black px-5 py-2 text-sm font-semibold text-white transition hover:border-gold-600 hover:bg-gold-600">
                {isEditing ? 'Update Property' : 'Add Property'}
              </button>
              {isEditing && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-full border border-black/20 px-5 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-card">
            <h3 className="font-display text-2xl text-black">Existing Properties</h3>
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              {properties.map((property) => (
                <article key={property.id} className="rounded-xl border border-black/10 p-4">
                  <h4 className="font-semibold text-black">{property.title}</h4>
                  <p className="mt-1 text-sm text-slate-600">{property.location}</p>
                  <p className="mt-1 text-sm text-slate-600">INR {property.price}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEditProperty(property)}
                      className="rounded-full border border-black px-3 py-1 text-xs font-semibold uppercase tracking-wide text-black"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProperty(property.id)}
                      className="rounded-full border border-red-600 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {activeTab === 'inquiries' && (
        <section className="rounded-2xl border border-black/10 bg-white p-6 shadow-card">
          <h2 className="font-display text-3xl text-black">Leads & Inquiries</h2>
          <div className="mt-5 overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-black/10 text-slate-500">
                  <th className="px-3 py-2">Property</th>
                  <th className="px-3 py-2">Customer</th>
                  <th className="px-3 py-2">Phone</th>
                  <th className="px-3 py-2">Budget</th>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {inquiries.map((inquiry) => (
                  <tr key={inquiry.id} className="border-b border-black/5">
                    <td className="px-3 py-3">{inquiry.propertyName}</td>
                    <td className="px-3 py-3">{inquiry.name}</td>
                    <td className="px-3 py-3">{inquiry.phone}</td>
                    <td className="px-3 py-3">{inquiry.budget}</td>
                    <td className="px-3 py-3">{formatDate(inquiry.createdAt)}</td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          inquiry.contacted ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {inquiry.contacted ? 'Contacted' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => markInquiryAsContacted(inquiry.id, !inquiry.contacted)}
                          className="rounded-full border border-black px-3 py-1 text-xs font-semibold uppercase tracking-wide"
                        >
                          Mark as {inquiry.contacted ? 'Pending' : 'Contacted'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteInquiry(inquiry.id)}
                          className="rounded-full border border-red-600 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!inquiries.length && (
              <p className="py-6 text-sm text-slate-600">No inquiries yet. New leads will appear here.</p>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
