'use client'

import { useState, useEffect } from 'react'
import { 
  BarChart3, 
  Users, 
  DollarSign, 
  TrendingUp, 
  AlertCircle,
  Plus,
  Bell,
  Settings,
  LogOut,
  Home,
  Briefcase,
  CreditCard,
  FileText,
  Image,
  Target,
  UserCheck,
  Menu,
  X
} from 'lucide-react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { supabase } from '@/lib/supabase'
import { requireAuth, logout, AuthUser } from '@/lib/auth'

interface KPIData {
  receitaMes: number
  projetosAtivos: number
  novosClientes: number
  rendersFinalizados: number
  leadsCapturados: number
  pagamentosPendentes: number
}

interface ChartData {
  receita: Array<{ mes: string; valor: number }>
  projetos: Array<{ status: string; quantidade: number }>
  processos: Array<{ status: string; quantidade: number }>
  marketing: Array<{ campanha: string; cliques: number; conversoes: number }>
}

const COLORS = ['#007AFF', '#34C759', '#FF9500', '#FF3B30', '#AF52DE', '#00C7BE']

export default function Dashboard() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [kpis, setKpis] = useState<KPIData>({
    receitaMes: 0,
    projetosAtivos: 0,
    novosClientes: 0,
    rendersFinalizados: 0,
    leadsCapturados: 0,
    pagamentosPendentes: 0
  })
  const [chartData, setChartData] = useState<ChartData>({
    receita: [],
    projetos: [],
    processos: [],
    marketing: []
  })
  const [recentProjects, setRecentProjects] = useState<any[]>([])
  const [recentPayments, setRecentPayments] = useState<any[]>([])
  const [notifications, setNotifications] = useState<any[]>([])

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const userData = await requireAuth()
    if (userData) {
      setUser(userData)
      await loadDashboardData(userData.escritorio_id)
    }
    setLoading(false)
  }

  const loadDashboardData = async (escritorioId: string) => {
    try {
      // Carregar KPIs
      await loadKPIs(escritorioId)
      
      // Carregar dados dos gráficos
      await loadChartData(escritorioId)
      
      // Carregar projetos recentes
      await loadRecentProjects(escritorioId)
      
      // Carregar pagamentos recentes
      await loadRecentPayments(escritorioId)
      
      // Carregar notificações
      await loadNotifications(escritorioId)
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    }
  }

  const loadKPIs = async (escritorioId: string) => {
    const currentMonth = new Date().toISOString().slice(0, 7)
    
    // Receita do mês
    const { data: pagamentos } = await supabase
      .from('pagamentos')
      .select('valor')
      .eq('escritorio_id', escritorioId)
      .eq('status', 'confirmado')
      .gte('data_pagamento', `${currentMonth}-01`)
      .lt('data_pagamento', `${currentMonth}-32`)

    // Projetos ativos
    const { data: projetos } = await supabase
      .from('projetos')
      .select('id')
      .eq('escritorio_id', escritorioId)
      .in('status', ['em_andamento', 'aprovado'])

    // Novos clientes do mês
    const { data: clientes } = await supabase
      .from('clientes')
      .select('id')
      .eq('escritorio_id', escritorioId)
      .gte('created_at', `${currentMonth}-01`)
      .lt('created_at', `${currentMonth}-32`)

    // Renders finalizados do mês
    const { data: renders } = await supabase
      .from('renders')
      .select('id')
      .eq('escritorio_id', escritorioId)
      .eq('status', 'finalizado')
      .gte('finalizado_at', `${currentMonth}-01`)
      .lt('finalizado_at', `${currentMonth}-32`)

    // Leads capturados (simulado)
    const leadsCapturados = Math.floor(Math.random() * 50) + 20

    // Pagamentos pendentes
    const { data: pendentes } = await supabase
      .from('pagamentos')
      .select('valor')
      .eq('escritorio_id', escritorioId)
      .eq('status', 'pendente')

    setKpis({
      receitaMes: pagamentos?.reduce((sum, p) => sum + p.valor, 0) || 0,
      projetosAtivos: projetos?.length || 0,
      novosClientes: clientes?.length || 0,
      rendersFinalizados: renders?.length || 0,
      leadsCapturados,
      pagamentosPendentes: pendentes?.length || 0
    })
  }

  const loadChartData = async (escritorioId: string) => {
    // Dados de receita dos últimos 6 meses
    const receitaData = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const monthStr = date.toISOString().slice(0, 7)
      
      const { data: pagamentos } = await supabase
        .from('pagamentos')
        .select('valor')
        .eq('escritorio_id', escritorioId)
        .eq('status', 'confirmado')
        .gte('data_pagamento', `${monthStr}-01`)
        .lt('data_pagamento', `${monthStr}-32`)

      receitaData.push({
        mes: date.toLocaleDateString('pt-BR', { month: 'short' }),
        valor: pagamentos?.reduce((sum, p) => sum + p.valor, 0) || 0
      })
    }

    // Dados de projetos por status
    const { data: projetosStatus } = await supabase
      .from('projetos')
      .select('status')
      .eq('escritorio_id', escritorioId)

    const projetosData = [
      { status: 'Orçamentos', quantidade: projetosStatus?.filter(p => p.status === 'orcamento').length || 0 },
      { status: 'Em Andamento', quantidade: projetosStatus?.filter(p => p.status === 'em_andamento').length || 0 },
      { status: 'Aprovados', quantidade: projetosStatus?.filter(p => p.status === 'aprovado').length || 0 },
      { status: 'Finalizados', quantidade: projetosStatus?.filter(p => p.status === 'finalizado').length || 0 }
    ]

    // Dados de processos
    const { data: processosStatus } = await supabase
      .from('processos')
      .select('status')
      .eq('escritorio_id', escritorioId)

    const processosData = [
      { status: 'Pendente', quantidade: processosStatus?.filter(p => p.status === 'pendente').length || 0 },
      { status: 'Em Andamento', quantidade: processosStatus?.filter(p => p.status === 'em_andamento').length || 0 },
      { status: 'Concluído', quantidade: processosStatus?.filter(p => p.status === 'concluido').length || 0 },
      { status: 'Atrasado', quantidade: processosStatus?.filter(p => p.status === 'atrasado').length || 0 }
    ]

    // Dados de marketing (simulado)
    const marketingData = [
      { campanha: 'Email', cliques: 150, conversoes: 12 },
      { campanha: 'Social', cliques: 320, conversoes: 28 },
      { campanha: 'Ads', cliques: 480, conversoes: 45 }
    ]

    setChartData({
      receita: receitaData,
      projetos: projetosData,
      processos: processosData,
      marketing: marketingData
    })
  }

  const loadRecentProjects = async (escritorioId: string) => {
    const { data } = await supabase
      .from('projetos')
      .select(`
        id,
        nome,
        status,
        valor,
        created_at,
        clientes (nome)
      `)
      .eq('escritorio_id', escritorioId)
      .order('created_at', { ascending: false })
      .limit(5)

    setRecentProjects(data || [])
  }

  const loadRecentPayments = async (escritorioId: string) => {
    const { data } = await supabase
      .from('pagamentos')
      .select(`
        id,
        valor,
        status,
        data_pagamento,
        projetos (nome)
      `)
      .eq('escritorio_id', escritorioId)
      .eq('status', 'confirmado')
      .order('data_pagamento', { ascending: false })
      .limit(5)

    setRecentPayments(data || [])
  }

  const loadNotifications = async (escritorioId: string) => {
    // Simulação de notificações
    const mockNotifications = [
      { id: 1, tipo: 'pagamento', mensagem: 'Novo pagamento recebido - Projeto Villa Moderna', tempo: '2 min atrás' },
      { id: 2, tipo: 'lead', mensagem: '3 novos leads capturados via site', tempo: '15 min atrás' },
      { id: 3, tipo: 'tarefa', mensagem: 'Tarefa "Aprovação projeto" está atrasada', tempo: '1h atrás' },
      { id: 4, tipo: 'render', mensagem: 'Render "Casa Contemporânea" finalizado', tempo: '2h atrás' }
    ]
    setNotifications(mockNotifications)
  }

  const menuItems = [
    { icon: Home, label: 'Dashboard', href: '/', active: true },
    { icon: Users, label: 'CRM', href: '/crm' },
    { icon: Briefcase, label: 'Projetos', href: '/projetos' },
    { icon: CreditCard, label: 'Financeiro', href: '/financeiro' },
    { icon: FileText, label: 'Processos', href: '/processos' },
    { icon: Image, label: 'Renderizações', href: '/renders' },
    { icon: Target, label: 'Marketing', href: '/marketing' },
    { icon: UserCheck, label: 'Usuários', href: '/usuarios' },
    { icon: Settings, label: 'Configurações', href: '/configuracoes' }
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Acesso Negado</h2>
          <p className="text-gray-600 mb-4">Você precisa estar logado para acessar o dashboard.</p>
          <button 
            onClick={() => window.location.href = '/login'}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Fazer Login
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">CA</span>
            </div>
            <span className="ml-2 text-xl font-bold text-gray-900">CooArq</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-500 hover:text-gray-700"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="mt-6 px-3">
          {menuItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={`flex items-center px-3 py-2 mb-1 text-sm font-medium rounded-lg transition-colors ${
                item.active
                  ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <item.icon className="h-5 w-5 mr-3" />
              {item.label}
              {item.label === 'CRM' && notifications.length > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {notifications.length}
                </span>
              )}
            </a>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <div className="flex items-center mb-3">
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <span className="text-gray-600 text-sm font-medium">
                {user.nome.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">{user.nome}</p>
              <p className="text-xs text-gray-500">{user.role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sair
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-0">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-6">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-gray-500 hover:text-gray-700 mr-4"
              >
                <Menu className="h-6 w-6" />
              </button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">{user.escritorio.nome}</h1>
                <p className="text-sm text-gray-500">
                  {user.escritorio.cidade} • Plano {user.escritorio.plano}
                  {user.escritorio.status !== 'ativo' && (
                    <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {user.escritorio.status}
                    </span>
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button className="relative p-2 text-gray-500 hover:text-gray-700">
                <Bell className="h-6 w-6" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Receita do Mês</p>
                  <p className="text-2xl font-bold text-green-600">
                    R$ {kpis.receitaMes.toLocaleString('pt-BR')}
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <DollarSign className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Projetos Ativos</p>
                  <p className="text-2xl font-bold text-blue-600">{kpis.projetosAtivos}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Briefcase className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Novos Clientes</p>
                  <p className="text-2xl font-bold text-purple-600">{kpis.novosClientes}</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-lg">
                  <Users className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Renders Finalizados</p>
                  <p className="text-2xl font-bold text-orange-600">{kpis.rendersFinalizados}</p>
                </div>
                <div className="p-3 bg-orange-100 rounded-lg">
                  <Image className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Leads Capturados</p>
                  <p className="text-2xl font-bold text-teal-600">{kpis.leadsCapturados}</p>
                </div>
                <div className="p-3 bg-teal-100 rounded-lg">
                  <Target className="h-6 w-6 text-teal-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pagamentos Pendentes</p>
                  <p className="text-2xl font-bold text-red-600">{kpis.pagamentosPendentes}</p>
                </div>
                <div className="p-3 bg-red-100 rounded-lg">
                  <AlertCircle className="h-6 w-6 text-red-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Receita Chart */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Evolução da Receita</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData.receita}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mes" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`R$ ${Number(value).toLocaleString('pt-BR')}`, 'Receita']} />
                  <Line type="monotone" dataKey="valor" stroke="#007AFF" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Projetos Chart */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Pipeline de Projetos</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData.projetos}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="status" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="quantidade" fill="#007AFF" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Recent Projects */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Projetos Recentes</h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Ver todos
                </button>
              </div>
              <div className="space-y-4">
                {recentProjects.map((project) => (
                  <div key={project.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{project.nome}</p>
                      <p className="text-sm text-gray-500">{project.clientes?.nome}</p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        project.status === 'aprovado' ? 'bg-green-100 text-green-800' :
                        project.status === 'em_andamento' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {project.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Payments */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Pagamentos Recentes</h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Ver todos
                </button>
              </div>
              <div className="space-y-4">
                {recentPayments.map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{payment.projetos?.nome}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(payment.data_pagamento).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">
                        R$ {payment.valor.toLocaleString('pt-BR')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Ações Rápidas</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <button className="flex items-center justify-center p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                <Plus className="h-5 w-5 text-blue-600 mr-2" />
                <span className="text-blue-600 font-medium">Novo Projeto</span>
              </button>
              <button className="flex items-center justify-center p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
                <Plus className="h-5 w-5 text-green-600 mr-2" />
                <span className="text-green-600 font-medium">Novo Cliente</span>
              </button>
              <button className="flex items-center justify-center p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors">
                <Plus className="h-5 w-5 text-purple-600 mr-2" />
                <span className="text-purple-600 font-medium">Nova Campanha</span>
              </button>
              <button className="flex items-center justify-center p-4 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors">
                <Plus className="h-5 w-5 text-orange-600 mr-2" />
                <span className="text-orange-600 font-medium">Nova Renderização</span>
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}