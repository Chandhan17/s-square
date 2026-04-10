import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../config/firebase'

const inquiriesCollection = collection(db, 'inquiries')

export const addInquiry = async (payload) => {
  await addDoc(inquiriesCollection, {
    ...payload,
    contacted: false,
    createdAt: serverTimestamp(),
  })
}

export const subscribeInquiries = (onUpdate, onError) => {
  const inquiriesQuery = query(inquiriesCollection, orderBy('createdAt', 'desc'))

  return onSnapshot(
    inquiriesQuery,
    (snapshot) => {
      const inquiries = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }))
      onUpdate(inquiries)
    },
    onError,
  )
}

export const markInquiryAsContacted = async (inquiryId, contacted) => {
  const inquiryRef = doc(db, 'inquiries', inquiryId)
  await updateDoc(inquiryRef, { contacted })
}

export const removeInquiry = async (inquiryId) => {
  const inquiryRef = doc(db, 'inquiries', inquiryId)
  await deleteDoc(inquiryRef)
}
