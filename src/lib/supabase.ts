import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Tipos para o banco de dados
export interface User {
  id: string
  email: string
  nome: string
  role: 'admin' | 'usuario'
  escritorio_id: string
  avatar_url?: string
  created_at: string
}

export interface Escritorio {
  id: string
  nome: string
  cidade: string
  plano: 'basico' | 'premium' | 'enterprise'
  status: 'ativo' | 'inativo' | 'suspenso'
  logo_url?: string
  cor_primaria?: string
  cor_secundaria?: string
  created_at: string
}

export interface Projeto {
  id: string
  nome: string
  cliente_id: string
  status: 'orcamento' | 'em_andamento' | 'aprovado' | 'finalizado' | 'cancelado'
  valor: number
  escritorio_id: string
  created_at: string
  updated_at: string
}

export interface Cliente {
  id: string
  nome: string
  email: string
  telefone?: string
  escritorio_id: string
  created_at: string
}

export interface Pagamento {
  id: string
  projeto_id: string
  valor: number
  status: 'pendente' | 'confirmado' | 'cancelado'
  data_vencimento: string
  data_pagamento?: string
  escritorio_id: string
  created_at: string
}

export interface Render {
  id: string
  projeto_id: string
  nome: string
  status: 'em_fila' | 'processando' | 'finalizado' | 'erro'
  escritorio_id: string
  created_at: string
  finalizado_at?: string
}

export interface CampanhaMarketing {
  id: string
  nome: string
  tipo: 'email' | 'social' | 'ads'
  status: 'ativa' | 'pausada' | 'finalizada'
  cliques: number
  conversoes: number
  escritorio_id: string
  created_at: string
}

export interface Processo {
  id: string
  nome: string
  status: 'pendente' | 'em_andamento' | 'concluido' | 'atrasado'
  projeto_id?: string
  escritorio_id: string
  created_at: string
  prazo: string
}