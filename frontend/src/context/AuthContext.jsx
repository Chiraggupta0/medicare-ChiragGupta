import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('medicare_user')
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(!!localStorage.getItem('medicare_token'))

  useEffect(() => {
    const token = localStorage.getItem('medicare_token')
    if (!token) {
      setLoading(false)
      return
    }
    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data)
        localStorage.setItem('medicare_user', JSON.stringify(res.data))
      })
      .catch(() => {
        localStorage.removeItem('medicare_token')
        localStorage.removeItem('medicare_user')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = async (email, password, expectedRole = null) => {
    const res = await api.post('/auth/login', { email, password, expectedRole })
    localStorage.setItem('medicare_token', res.data.token)
    localStorage.setItem('medicare_user', JSON.stringify(res.data.user))
    setUser(res.data.user)
    return res.data.user
  }

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload)
    localStorage.setItem('medicare_token', res.data.token)
    localStorage.setItem('medicare_user', JSON.stringify(res.data.user))
    setUser(res.data.user)
    return res.data.user
  }

  const refreshProfile = async () => {
    const res = await api.get('/auth/me')
    setUser(res.data)
    localStorage.setItem('medicare_user', JSON.stringify(res.data))
    return res.data
  }

  const logout = () => {
    localStorage.removeItem('medicare_token')
    localStorage.removeItem('medicare_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
