import { createContext, useContext } from 'react'

export const AuthModalContext = createContext({
  requireLogin: () => true,
})

export function useAuthModal() {
  return useContext(AuthModalContext)
}
