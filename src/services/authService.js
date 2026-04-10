import { signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../config/firebase'

export const signInAdmin = async (email, password) => {
  let userCredential
  try {
    userCredential = await signInWithEmailAndPassword(auth, email, password)
  } catch {
    throw new Error('invalid credentials')
  }

  const user = userCredential.user
  await user.reload()

  console.log('UID:', user.uid)
  console.log('Reading admin doc:', user.uid)

  const adminRef = doc(db, 'admins', user.uid)
  const adminSnap = await getDoc(adminRef)

  console.log('Admin exists:', adminSnap.exists())
  console.log('Admin data:', adminSnap.data())

  const adminStatus = adminSnap.exists() && adminSnap.data()?.isAdmin === true

  if (!adminStatus) {
    await signOut(auth)
    throw new Error('unauthorized user')
  }

  return user
}

export const signOutAdmin = async () => {
  await signOut(auth)
}

export const isAdminUser = async (uid) => {
  console.log('UID:', uid)
  console.log('Reading admin doc:', uid)

  const adminRef = doc(db, 'admins', uid)
  const adminSnap = await getDoc(adminRef)

  console.log('Admin exists:', adminSnap.exists())
  console.log('Admin data:', adminSnap.data())

  if (!adminSnap.exists()) {
    return false
  }

  const adminData = adminSnap.data()
  return adminData.isAdmin === true
}
