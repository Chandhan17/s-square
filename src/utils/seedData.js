import { addDoc, collection, getDocs } from 'firebase/firestore'
import { db } from '../config/firebase'

const demoProperties = [
  {
    title: 'Luxury Villa in Hyderabad',
    price: 12000000,
    location: 'Hyderabad',
    bedrooms: 4,
    bathrooms: 3,
    area: 2500,
    featured: true,
    imageUrl: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80',
    description: 'Premium villa with modern amenities',
  },
  {
    title: 'Sea View Apartment in Goa',
    price: 8500000,
    location: 'Goa',
    bedrooms: 3,
    bathrooms: 2,
    area: 1650,
    featured: true,
    imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
    description: 'Bright apartment with a panoramic sea view',
  },
  {
    title: 'Modern Family Home in Pune',
    price: 6200000,
    location: 'Pune',
    bedrooms: 3,
    bathrooms: 2,
    area: 1800,
    featured: false,
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    description: 'Well-planned home in a quiet residential neighborhood',
  },
]

const demoInquiries = [
  {
    propertyName: 'Luxury Villa in Hyderabad',
    name: 'Rahul',
    phone: '9876543210',
    budget: '1 Cr',
    message: 'Interested in scheduling a site visit.',
  },
]

function mapDemoProperty(property) {
  return {
    title: property.title,
    price: property.price,
    location: property.location,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    area: property.area,
    description: property.description,
    featured: Boolean(property.featured),
    isFeatured: Boolean(property.featured),
    images: [
      {
        imageUrl: property.imageUrl,
        public_id: `${property.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-demo-image`,
      },
    ],
    mapLink: '',
    callNumber: '',
    whatsappNumber: '',
    createdAt: new Date(),
    updatedAt: new Date(),
  }
}

function mapDemoInquiry(inquiry) {
  return {
    propertyName: inquiry.propertyName,
    name: inquiry.name,
    phone: inquiry.phone,
    budget: inquiry.budget,
    message: inquiry.message,
    contacted: false,
    createdAt: new Date(),
  }
}

export async function seedDemoData() {
  const [propertiesSnapshot, inquiriesSnapshot] = await Promise.all([
    getDocs(collection(db, 'properties')),
    getDocs(collection(db, 'inquiries')),
  ])

  if (!propertiesSnapshot.empty || !inquiriesSnapshot.empty) {
    return {
      seeded: false,
      reason: 'Demo data already exists. Seeding was skipped to protect live data.',
    }
  }

  await Promise.all([
    ...demoProperties.map((property) => addDoc(collection(db, 'properties'), mapDemoProperty(property))),
    ...demoInquiries.map((inquiry) => addDoc(collection(db, 'inquiries'), mapDemoInquiry(inquiry))),
  ])

  return {
    seeded: true,
  }
}