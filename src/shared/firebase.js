import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: 'AIzaSyAtA1I8EwQJncTncan7Mbk0LD7zLARPFKs',
  authDomain: 'dhisha-27.firebaseapp.com',
  projectId: 'dhisha-27',
  storageBucket: 'dhisha-27.firebasestorage.app',
  messagingSenderId: '454668672267',
  appId: '1:454668672267:web:b83a91bb1dc4bd3122560e',
}

// Initialize Firebase
export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)

export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({
  prompt: 'select_account',
})
