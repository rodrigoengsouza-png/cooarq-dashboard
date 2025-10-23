import { supabase, User, Escritorio } from './supabase'

export interface AuthUser extends User {
  escritorio: Escritorio
}

// Verificar se o usuário está autenticado
export const isAuthenticated = (): boolean => {
  if (typeof window === 'undefined') return false
  const token = localStorage.getItem('cooarq_token')
  return !!token
}

// Obter token do localStorage
export const getToken = (): string | null => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('cooarq_token')
}

// Salvar token no localStorage
export const setToken = (token: string): void => {
  if (typeof window === 'undefined') return
  localStorage.setItem('cooarq_token', token)
}

// Remover token do localStorage
export const removeToken = (): void => {
  if (typeof window === 'undefined') return
  localStorage.removeItem('cooarq_token')
  localStorage.removeItem('cooarq_user')
}

// Obter dados do usuário do localStorage
export const getStoredUser = (): AuthUser | null => {
  if (typeof window === 'undefined') return null
  const userData = localStorage.getItem('cooarq_user')
  return userData ? JSON.parse(userData) : null
}

// Salvar dados do usuário no localStorage
export const setStoredUser = (user: AuthUser): void => {
  if (typeof window === 'undefined') return
  localStorage.setItem('cooarq_user', JSON.stringify(user))
}

// Validar token JWT (simulação - em produção usar biblioteca JWT)
export const validateToken = async (token: string): Promise<boolean> => {
  try {
    // Em produção, validar o JWT com a chave secreta
    // Por enquanto, simular validação
    const parts = token.split('.')
    if (parts.length !== 3) return false
    
    // Verificar se não expirou (simulação)
    const payload = JSON.parse(atob(parts[1]))
    const now = Math.floor(Date.now() / 1000)
    
    return payload.exp > now
  } catch {
    return false
  }
}

// Fazer logout
export const logout = (): void => {
  removeToken()
  if (typeof window !== 'undefined') {
    window.location.href = '/login'
  }
}

// Verificar autenticação e redirecionar se necessário
export const requireAuth = async (): Promise<AuthUser | null> => {
  const token = getToken()
  
  if (!token) {
    logout()
    return null
  }

  const isValid = await validateToken(token)
  if (!isValid) {
    removeToken()
    if (typeof window !== 'undefined') {
      alert('Sessão expirada, faça login novamente')
    }
    logout()
    return null
  }

  return getStoredUser()
}

// Buscar dados do usuário e escritório
export const fetchUserData = async (userId: string): Promise<AuthUser | null> => {
  try {
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single()

    if (userError || !user) return null

    const { data: escritorio, error: escritorioError } = await supabase
      .from('escritorios')
      .select('*')
      .eq('id', user.escritorio_id)
      .single()

    if (escritorioError || !escritorio) return null

    return {
      ...user,
      escritorio
    }
  } catch {
    return null
  }
}