'use client'

import { useState } from 'react'
import { Eye, EyeOff, Building2 } from 'lucide-react'
import { setToken, setStoredUser } from '@/lib/auth'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Simulação de login - em produção, fazer chamada para API do CooArq Auth Central
      if (email === 'admin@cooarq.com' && password === 'admin123') {
        // Simular token JWT
        const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFkbWluIENvb0FycSIsImVtYWlsIjoiYWRtaW5AY29vYXJxLmNvbSIsInJvbGUiOiJhZG1pbiIsImVzY3JpdG9yaW9faWQiOiIxIiwiZXhwIjoxNzM1Njg5NjAwfQ.mockSignature'
        
        // Dados simulados do usuário
        const mockUser = {
          id: '1',
          email: 'admin@cooarq.com',
          nome: 'Admin CooArq',
          role: 'admin' as const,
          escritorio_id: '1',
          created_at: new Date().toISOString(),
          escritorio: {
            id: '1',
            nome: 'Arquitetura & Design Ltda',
            cidade: 'São Paulo, SP',
            plano: 'premium' as const,
            status: 'ativo' as const,
            created_at: new Date().toISOString()
          }
        }

        setToken(mockToken)
        setStoredUser(mockUser)
        
        window.location.href = '/'
      } else {
        setError('Email ou senha incorretos')
      }
    } catch (err) {
      setError('Erro ao fazer login. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Building2 className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">CooArq Dashboard</h1>
          <p className="text-gray-600 mt-2">Faça login para acessar sua plataforma</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              placeholder="seu@email.com"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Senha
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors pr-12"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Esqueceu sua senha?{' '}
            <a href="#" className="text-blue-600 hover:text-blue-700 font-medium">
              Recuperar senha
            </a>
          </p>
        </div>

        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-600 text-center mb-2">Dados para teste:</p>
          <p className="text-xs text-gray-700 text-center">
            <strong>Email:</strong> admin@cooarq.com<br />
            <strong>Senha:</strong> admin123
          </p>
        </div>
      </div>
    </div>
  )
}