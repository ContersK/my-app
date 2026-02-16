-- ============================================
-- HardwareCatalog — Schema SQL para Supabase
-- Execute este script no SQL Editor do Supabase
-- ============================================

-- 1. Tabela de Configurações (LINHA ÚNICA com colunas específicas)
-- Isso simplifica MUITO o código no App: retorna { usd_rate, delivery_margin, profit_margin }
CREATE TABLE IF NOT EXISTS global_settings (
  id              INT PRIMARY KEY DEFAULT 1,
  usd_rate        NUMERIC NOT NULL DEFAULT 5.42,
  delivery_margin NUMERIC NOT NULL DEFAULT 0.20,
  profit_margin   NUMERIC NOT NULL DEFAULT 0.20,
  last_updated    TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT single_row_check CHECK (id = 1) -- Garante que só existe 1 linha
);

-- Insere a configuração inicial
INSERT INTO global_settings (id, usd_rate, delivery_margin, profit_margin)
VALUES (1, 5.42, 0.20, 0.20)
ON CONFLICT (id) DO NOTHING;

-- 2. Tabela de Categorias
CREATE TABLE IF NOT EXISTS categories (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT UNIQUE NOT NULL,
  icon       TEXT,                      -- nome do ícone MaterialIcons (padrão Expo)
  created_at TIMESTAMPTZ DEFAULT now()
);

INSERT INTO categories (name, icon) VALUES
  ('Processador',    'cpu'),
  ('Placa de Vídeo', 'monitor'),
  ('Memória RAM',    'memory-stick'),
  ('Armazenamento',  'sd-storage'),
  ('Placa Mãe',      'developer-board'),
  ('Fonte',          'power'),
  ('Gabinete',       'inbox'),
  ('Periféricos',    'keyboard')
ON CONFLICT (name) DO NOTHING;

-- 3. Tabela de Produtos (preço SEMPRE em USD, conectada com categorias)
CREATE TABLE IF NOT EXISTS products (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           TEXT NOT NULL,
  category_id    UUID REFERENCES categories(id) ON DELETE SET NULL,
  base_price_usd NUMERIC(10, 2) NOT NULL,
  image_url      TEXT,
  in_stock       BOOLEAN DEFAULT true,
  created_at     TIMESTAMPTZ DEFAULT now()
);

-- Dados de exemplo
INSERT INTO products (name, base_price_usd, category_id) VALUES
  ('Ryzen 7 5800X',       199.99, (SELECT id FROM categories WHERE name = 'Processador')),
  ('RTX 4060 Ti',         399.99, (SELECT id FROM categories WHERE name = 'Placa de Vídeo')),
  ('Kingston Fury 32GB',   89.99, (SELECT id FROM categories WHERE name = 'Memória RAM')),
  ('Fonte Corsair 750W',   89.99, (SELECT id FROM categories WHERE name = 'Fonte'))
ON CONFLICT DO NOTHING;

-- 4. Segurança (RLS)
ALTER TABLE global_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories      ENABLE ROW LEVEL SECURITY;
ALTER TABLE products        ENABLE ROW LEVEL SECURITY;

-- Todo mundo pode LER (Leitura pública)
CREATE POLICY "Leitura Pública Settings"   ON global_settings FOR SELECT USING (true);
CREATE POLICY "Leitura Pública Categories" ON categories      FOR SELECT USING (true);
CREATE POLICY "Leitura Pública Products"   ON products        FOR SELECT USING (true);

-- ⚠️  Apenas Admin pode ALTERAR settings.
-- Por enquanto USING(true) para facilitar testes em dev.
-- Num projeto real, troque para: USING (auth.uid() = 'SEU_ADMIN_UUID')
CREATE POLICY "Update Settings" ON global_settings FOR UPDATE
  USING (true) WITH CHECK (true);

-- ============================================
-- CRUD Policies (INSERT, UPDATE, DELETE para products e categories)
-- ⚠️ Público para dev — em prod troque para auth.uid() = 'ADMIN_UUID'
-- ============================================
CREATE POLICY "Insert Products" ON products FOR INSERT WITH CHECK (true);
CREATE POLICY "Update Products" ON products FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Delete Products" ON products FOR DELETE USING (true);

CREATE POLICY "Insert Categories" ON categories FOR INSERT WITH CHECK (true);
CREATE POLICY "Update Categories" ON categories FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Delete Categories" ON categories FOR DELETE USING (true);

-- ============================================
-- 5. Storage Bucket para imagens de produtos
-- ============================================
-- Execute no SQL Editor do Supabase:
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

-- Política: qualquer um pode fazer upload (dev)
CREATE POLICY "Public Upload" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'product-images');

-- Política: qualquer um pode ler
CREATE POLICY "Public Read" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');

-- Política: qualquer um pode atualizar/deletar (dev)
CREATE POLICY "Public Update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'product-images') WITH CHECK (bucket_id = 'product-images');

CREATE POLICY "Public Delete" ON storage.objects
  FOR DELETE USING (bucket_id = 'product-images');
