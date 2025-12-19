import { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase/client';
import { X, Database, CheckCircle, AlertCircle, Copy, ExternalLink } from 'lucide-react';

interface SetupGuideProps {
  onSetupComplete: () => void;
}

export function SetupGuide({ onSetupComplete }: SetupGuideProps) {
  const [checking, setChecking] = useState(true);
  const [tablesStatus, setTablesStatus] = useState({
    designs: false,
    community_posts: false,
    likes: false
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    checkTables();
  }, []);

  const checkTables = async () => {
    setChecking(true);
    const status = {
      designs: false,
      community_posts: false,
      likes: false
    };

    // Check designs table
    try {
      const { error } = await supabase.from('designs').select('id').limit(1);
      status.designs = !error;
    } catch (e) {
      status.designs = false;
    }

    // Check community_posts table
    try {
      const { error } = await supabase.from('community_posts').select('id').limit(1);
      status.community_posts = !error;
    } catch (e) {
      status.community_posts = false;
    }

    // Check likes table
    try {
      const { error } = await supabase.from('likes').select('id').limit(1);
      status.likes = !error;
    } catch (e) {
      status.likes = false;
    }

    setTablesStatus(status);
    setChecking(false);
  };

  const allTablesExist = tablesStatus.designs && tablesStatus.community_posts && tablesStatus.likes;

  const sqlScript = `-- DreamPixels Database Schema
-- Execute this in the Supabase SQL Editor

-- ============================================
-- DESIGNS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS designs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  pixel_data JSONB NOT NULL,
  width INTEGER NOT NULL DEFAULT 32,
  height INTEGER NOT NULL DEFAULT 32,
  thumbnail TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS designs_user_id_idx ON designs(user_id);
CREATE INDEX IF NOT EXISTS designs_updated_at_idx ON designs(updated_at DESC);

-- ============================================
-- COMMUNITY POSTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_email TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  pixel_data JSONB NOT NULL,
  width INTEGER NOT NULL DEFAULT 32,
  height INTEGER NOT NULL DEFAULT 32,
  thumbnail TEXT,
  likes INTEGER DEFAULT 0,
  views INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS community_posts_user_id_idx ON community_posts(user_id);
CREATE INDEX IF NOT EXISTS community_posts_created_at_idx ON community_posts(created_at DESC);
CREATE INDEX IF NOT EXISTS community_posts_likes_idx ON community_posts(likes DESC);

-- ============================================
-- LIKES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS likes_user_id_idx ON likes(user_id);
CREATE INDEX IF NOT EXISTS likes_post_id_idx ON likes(post_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS
ALTER TABLE designs ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own designs" ON designs;
DROP POLICY IF EXISTS "Users can insert their own designs" ON designs;
DROP POLICY IF EXISTS "Users can update their own designs" ON designs;
DROP POLICY IF EXISTS "Users can delete their own designs" ON designs;

DROP POLICY IF EXISTS "Anyone authenticated can view posts" ON community_posts;
DROP POLICY IF EXISTS "Users can insert their own posts" ON community_posts;
DROP POLICY IF EXISTS "Users can update their own posts" ON community_posts;
DROP POLICY IF EXISTS "Users can delete their own posts" ON community_posts;

DROP POLICY IF EXISTS "Users can view all likes" ON likes;
DROP POLICY IF EXISTS "Users can insert their own likes" ON likes;
DROP POLICY IF EXISTS "Users can delete their own likes" ON likes;

-- Designs policies
CREATE POLICY "Users can view their own designs"
  ON designs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own designs"
  ON designs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own designs"
  ON designs FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own designs"
  ON designs FOR DELETE
  USING (auth.uid() = user_id);

-- Community posts policies
CREATE POLICY "Anyone authenticated can view posts"
  ON community_posts FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Users can insert their own posts"
  ON community_posts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own posts"
  ON community_posts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own posts"
  ON community_posts FOR DELETE
  USING (auth.uid() = user_id);

-- Likes policies
CREATE POLICY "Users can view all likes"
  ON likes FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Users can insert their own likes"
  ON likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own likes"
  ON likes FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers
DROP TRIGGER IF EXISTS update_designs_updated_at ON designs;
CREATE TRIGGER update_designs_updated_at
  BEFORE UPDATE ON designs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_community_posts_updated_at ON community_posts;
CREATE TRIGGER update_community_posts_updated_at
  BEFORE UPDATE ON community_posts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();`;

  const copyToClipboard = () => {
    // Try modern clipboard API first
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(sqlScript)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        })
        .catch(() => {
          // Fallback to older method
          fallbackCopyToClipboard();
        });
    } else {
      // Fallback for browsers that don't support clipboard API
      fallbackCopyToClipboard();
    }
  };

  const fallbackCopyToClipboard = () => {
    const textArea = document.createElement('textarea');
    textArea.value = sqlScript;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      const successful = document.execCommand('copy');
      if (successful) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.error('Failed to copy text: ', err);
      // If all else fails, show an alert with instructions
      alert('No se pudo copiar automaticamente. Por favor, selecciona y copia el texto manualmente.');
    }
    
    document.body.removeChild(textArea);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 overflow-y-auto">
      <div className="w-full max-w-3xl bg-[#1a1625] border-4 border-[#c9a961] my-8">
        {/* Header */}
        <div className="bg-[#2a1f3d] border-b-4 border-[#4a3f5c] p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-[#c9a961]" />
            <h2 className="text-[#c9a961] text-sm">⚙ CONFIGURACION DE BASE DE DATOS</h2>
          </div>
          {allTablesExist && (
            <button onClick={onSetupComplete} className="text-[#8b7ab8] hover:text-[#c9a961] transition-colors">
              <X className="w-6 h-6" />
            </button>
          )}
        </div>

        <div className="p-6">
          {/* Status Check */}
          <div className="mb-6">
            <h3 className="text-[#c9a961] text-xs mb-3 uppercase">Estado de las Tablas</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2 p-2 bg-[#0a0e1a] border-2 border-[#4a3f5c]">
                {checking ? (
                  <div className="w-4 h-4 border-2 border-[#8b7ab8] border-t-transparent rounded-full animate-spin" />
                ) : tablesStatus.designs ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-500" />
                )}
                <span className="text-[#d4c5b9] text-[10px]">
                  Tabla designs {tablesStatus.designs ? '✅' : '❌'}
                </span>
              </div>

              <div className="flex items-center gap-2 p-2 bg-[#0a0e1a] border-2 border-[#4a3f5c]">
                {checking ? (
                  <div className="w-4 h-4 border-2 border-[#8b7ab8] border-t-transparent rounded-full animate-spin" />
                ) : tablesStatus.community_posts ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-500" />
                )}
                <span className="text-[#d4c5b9] text-[10px]">
                  Tabla community_posts {tablesStatus.community_posts ? '✅' : '❌'}
                </span>
              </div>

              <div className="flex items-center gap-2 p-2 bg-[#0a0e1a] border-2 border-[#4a3f5c]">
                {checking ? (
                  <div className="w-4 h-4 border-2 border-[#8b7ab8] border-t-transparent rounded-full animate-spin" />
                ) : tablesStatus.likes ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-500" />
                )}
                <span className="text-[#d4c5b9] text-[10px]">
                  Tabla likes {tablesStatus.likes ? '✅' : '❌'}
                </span>
              </div>
            </div>

            <button
              onClick={checkTables}
              disabled={checking}
              className="mt-3 pixel-btn pixel-btn-secondary text-[8px] w-full"
            >
              {checking ? 'VERIFICANDO...' : 'VERIFICAR DE NUEVO'}
            </button>
          </div>

          {/* Instructions */}
          {!allTablesExist && (
            <>
              <div className="mb-4 p-4 bg-[#8b3a3a] border-3 border-[#6b2a2a]">
                <p className="text-[#f5f0e8] text-[10px] mb-2">
                  ⚠ <strong>ATENCION:</strong> Las tablas de la base de datos no estan creadas.
                </p>
                <p className="text-[#d4c5b9] text-[9px]">
                  Necesitas ejecutar el script SQL en tu proyecto de Supabase para que la aplicacion funcione correctamente.
                </p>
              </div>

              <div className="mb-4">
                <h3 className="text-[#c9a961] text-xs mb-2 uppercase">Pasos para Configurar</h3>
                <ol className="space-y-2 text-[#d4c5b9] text-[9px]">
                  <li className="flex gap-2">
                    <span className="text-[#c9a961] flex-shrink-0">1.</span>
                    <span>Copia el script SQL usando el boton de abajo</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-[#c9a961] flex-shrink-0">2.</span>
                    <span>Ve a tu proyecto en <a href="https://app.supabase.com" target="_blank" rel="noopener noreferrer" className="text-[#8b7ab8] hover:underline">app.supabase.com</a></span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-[#c9a961] flex-shrink-0">3.</span>
                    <span>Abre el <strong>SQL Editor</strong> (en el menu lateral izquierdo)</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-[#c9a961] flex-shrink-0">4.</span>
                    <span>Pega el script y haz clic en <strong>Run</strong> (o Ctrl/Cmd + Enter)</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-[#c9a961] flex-shrink-0">5.</span>
                    <span>Haz clic en "VERIFICAR DE NUEVO" arriba para confirmar</span>
                  </li>
                </ol>
              </div>

              {/* SQL Script */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-[#c9a961] text-xs uppercase">Script SQL</h3>
                  <button
                    onClick={copyToClipboard}
                    className="pixel-btn pixel-btn-secondary text-[8px] flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    {copied ? 'COPIADO!' : 'COPIAR'}
                  </button>
                </div>
                <div className="bg-[#0a0e1a] border-3 border-[#4a3f5c] p-3 max-h-[300px] overflow-y-auto">
                  <pre className="text-[#d4c5b9] text-[8px] font-mono whitespace-pre-wrap">
                    {sqlScript}
                  </pre>
                </div>
              </div>

              {/* Quick Links */}
              <div className="flex gap-2">
                <a
                  href="https://app.supabase.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pixel-btn pixel-btn-accent flex-1 flex items-center justify-center gap-2 text-[9px]"
                >
                  <ExternalLink className="w-3 h-3" />
                  ABRIR SUPABASE
                </a>
              </div>
            </>
          )}

          {/* Success Message */}
          {allTablesExist && (
            <div className="p-4 bg-[#4a5a3a] border-3 border-[#5a6a4a]">
              <p className="text-[#f5f0e8] text-[10px] mb-2">
                ✅ <strong>CONFIGURACION COMPLETA!</strong>
              </p>
              <p className="text-[#d4c5b9] text-[9px] mb-3">
                Todas las tablas estan creadas correctamente. Ya puedes usar DreamPixels.
              </p>
              <button
                onClick={onSetupComplete}
                className="pixel-btn pixel-btn-primary w-full"
              >
                EMPEZAR A CREAR
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}