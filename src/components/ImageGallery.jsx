import { useMemo, useState } from 'react'

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1605146769289-440113cc3d00?auto=format&fit=crop&w=1200&q=80'

export default function ImageGallery({ images, title }) {
  const safeImages = useMemo(() => {
    if (!images?.length) {
      return [{ imageUrl: FALLBACK_IMAGE, public_id: 'fallback-image' }]
    }

    return images
  }, [images])

  const [activeIndex, setActiveIndex] = useState(0)
  const activeImage = safeImages[activeIndex]?.imageUrl || FALLBACK_IMAGE

  return (
    <section className="space-y-3">
      <div className="group relative h-[420px] overflow-hidden rounded-2xl border border-black/10">
        <img
          src={activeImage}
          alt={title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
        />
      </div>

      <div className="grid grid-cols-4 gap-3">
        {safeImages.map((image, index) => (
          <button
            key={`${image.public_id || image.imageUrl}-${index}`}
            type="button"
            onClick={() => setActiveIndex(index)}
            className={`overflow-hidden rounded-xl border ${
              index === activeIndex ? 'border-gold-500' : 'border-black/10'
            }`}
          >
            <img
              src={image.imageUrl}
              alt={`${title} ${index + 1}`}
              loading="lazy"
              className="h-20 w-full object-cover"
            />
          </button>
        ))}
      </div>
    </section>
  )
}
