import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../config/firebase'

const propertiesCollection = collection(db, 'properties')

function normalizePropertyData(data) {
  const featured = Boolean(data.featured ?? data.isFeatured)

  return {
    ...data,
    featured,
    isFeatured: featured,
    images: Array.isArray(data.images) ? data.images : [],
  }
}

export const subscribeProperties = (onUpdate, onError) => {
  const propertiesQuery = query(propertiesCollection, orderBy('createdAt', 'desc'))

  return onSnapshot(
    propertiesQuery,
    (snapshot) => {
      const properties = snapshot.docs.map((item) => ({
        id: item.id,
        ...normalizePropertyData(item.data()),
      }))
      onUpdate(properties)
    },
    onError,
  )
}

export const getPropertyById = async (propertyId) => {
  const propertyRef = doc(db, 'properties', propertyId)
  const propertySnap = await getDoc(propertyRef)

  if (!propertySnap.exists()) {
    return null
  }

  return {
    id: propertySnap.id,
    ...normalizePropertyData(propertySnap.data()),
  }
}

export const addProperty = async (payload) => {
  const featured = Boolean(payload.featured ?? payload.isFeatured)

  await addDoc(propertiesCollection, {
    ...payload,
    featured,
    isFeatured: featured,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export const updateProperty = async (propertyId, payload) => {
  const propertyRef = doc(db, 'properties', propertyId)
  const featured = Boolean(payload.featured ?? payload.isFeatured)

  await updateDoc(propertyRef, {
    ...payload,
    featured,
    isFeatured: featured,
    updatedAt: serverTimestamp(),
  })
}

export const removeProperty = async (propertyId) => {
  const propertyRef = doc(db, 'properties', propertyId)
  await deleteDoc(propertyRef)
}
