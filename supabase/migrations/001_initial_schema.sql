-- Habilitar extensão uuid-ossp
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de tenants (clientes do SaaS)
CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  plano TEXT DEFAULT 'gratuito',
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de propriedades (com multi-tenancy)
CREATE TABLE IF NOT EXISTS propriedades (
  id TEXT PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  nome TEXT NOT NULL,
  tipo_propriedade TEXT NOT NULL,
  estacao TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  pct_agua_chuva DOUBLE PRECISION DEFAULT 0,
  pct_agua_seca DOUBLE PRECISION DEFAULT 0,
  mndwi_medio DOUBLE PRECISION DEFAULT 0,
  split TEXT,
  cidade TEXT,
  estado TEXT,
  area_ha DOUBLE PRECISION DEFAULT 0,
  preco DOUBLE PRECISION DEFAULT 0,
  indice_resiliencia_hidrica DOUBLE PRECISION DEFAULT 0,
  classificacao_risco TEXT DEFAULT 'amarelo',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de auditoria hídrica (com multi-tenancy)
CREATE TABLE IF NOT EXISTS auditoria_hidrica (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  propriedade_id TEXT NOT NULL REFERENCES propriedades(id),
  usuario_id TEXT NOT NULL,
  cabecas INTEGER NOT NULL,
  litros_por_cabeca DOUBLE PRECISION NOT NULL,
  demanda_litros_dia DOUBLE PRECISION NOT NULL,
  capacidade_reservatorio_litros DOUBLE PRECISION NOT NULL,
  indice_resiliencia DOUBLE PRECISION NOT NULL,
  recomendacao TEXT,
  tipo_animal TEXT,
  lotacao_maxima_zootecnica INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Habilitar RLS em todas as tabelas
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE propriedades ENABLE ROW LEVEL SECURITY;
ALTER TABLE auditoria_hidrica ENABLE ROW LEVEL SECURITY;

-- Policy: tenants - usuários veem apenas seu próprio tenant
CREATE POLICY "tenants_own_tenant" ON tenants
FOR SELECT USING (id::text = auth.jwt() ->> 'tenant_id');

-- Policy: propriedades - isolamento por tenant
CREATE POLICY "propriedades_tenant_isolation" ON propriedades
FOR ALL USING (tenant_id::text = auth.jwt() ->> 'tenant_id');

CREATE POLICY "propriedades_tenant_insert" ON propriedades
FOR INSERT WITH CHECK (tenant_id::text = auth.jwt() ->> 'tenant_id');

-- Policy: auditoria_hidrica - isolamento por tenant
CREATE POLICY "auditoria_tenant_isolation" ON auditoria_hidrica
FOR ALL USING (tenant_id::text = auth.jwt() ->> 'tenant_id');

CREATE POLICY "auditoria_tenant_insert" ON auditoria_hidrica
FOR INSERT WITH CHECK (tenant_id::text = auth.jwt() ->> 'tenant_id');

-- Criar tenant padrão
INSERT INTO tenants (id, nome, slug, plano) VALUES
  ('00000000-0000-0000-0000-000000000001', 'IemaTech', 'iematech', 'premium')
ON CONFLICT (id) DO NOTHING;
