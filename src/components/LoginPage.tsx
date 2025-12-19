import { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase/client';
import { signUp } from '../utils/supabase/database';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import backgroundImage from 'figma:asset/7af0a8abdad0e86ce92392fc93e2842286159b31.png';

interface LoginPageProps {
  onLogin: (token: string) => void;
  isDarkMode: boolean;
}

export function LoginPage({ onLogin, isDarkMode }: LoginPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Create admin user on component mount
  useEffect(() => {
    createAdminUser();
  }, []);

  const createAdminUser = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-96e4fb31/create-admin`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log('Admin user status:', data.message);
      }
    } catch (error) {
      console.error('Error creating admin user:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        if (data?.session?.access_token) {
          onLogin(data.session.access_token);
        }
      } else {
        // Sign up using Supabase directly
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name: name || email.split('@')[0]
            }
          }
        });

        if (signUpError) throw signUpError;

        // Auto sign in after signup
        const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (loginError) throw loginError;

        if (loginData?.session?.access_token) {
          onLogin(loginData.session.access_token);
        }
      }
    } catch (err: any) {
      console.error('Authentication error:', err);
      setError(err.message || 'Error de autenticacion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Dark Fantasy Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(${backgroundImage})`,
          imageRendering: 'pixelated'
        }}
      >
        {/* Atmospheric overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0e1a]/60 via-transparent to-[#0a0e1a]/80"></div>
        
        {/* Mystical glow effect */}
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(circle at 50% 30%, rgba(139, 122, 184, 0.15) 0%, transparent 50%)'
        }}></div>
      </div>

      {/* Login Panel */}
      <div className="relative z-10 w-full max-w-md login-panel p-8">
        {/* Coffee Cup Logo - Back to Classic */}
        <div className="flex justify-center mb-4">
          <div className="relative">
            <svg width="80" height="80" viewBox="0 0 64 64" className="drop-shadow-lg">
              {/* Cup - darker tones */}
              <rect x="16" y="32" width="32" height="24" fill="#4a3a2a"/>
              <rect x="14" y="30" width="36" height="4" fill="#3a2a1a"/>
              <rect x="18" y="36" width="28" height="16" fill="#6a5a4a"/>
              <rect x="20" y="56" width="24" height="4" fill="#2a1a0a"/>
              
              {/* Handle */}
              <rect x="48" y="36" width="4" height="12" fill="#4a3a2a"/>
              <rect x="52" y="38" width="4" height="8" fill="#4a3a2a"/>
              
              {/* Coffee - mystical purple */}
              <rect x="20" y="34" width="24" height="4" fill="#4a2f5a"/>
              
              {/* Mystical Steam - purple glow */}
              <rect x="24" y="20" width="4" height="8" fill="#8b7ab8" opacity="0.8">
                <animate attributeName="opacity" values="0.8;0.3;0.8" dur="2s" repeatCount="indefinite"/>
              </rect>
              <rect x="32" y="16" width="4" height="12" fill="#c9a961" opacity="0.7">
                <animate attributeName="opacity" values="0.7;0.2;0.7" dur="2.5s" repeatCount="indefinite"/>
              </rect>
              <rect x="40" y="20" width="4" height="8" fill="#8b7ab8" opacity="0.8">
                <animate attributeName="opacity" values="0.8;0.3;0.8" dur="2.2s" repeatCount="indefinite"/>
              </rect>
            </svg>
          </div>
        </div>

        {/* Title - Dark Fantasy Style */}
        <h1 className="text-center mb-2 text-xl text-[#c9a961] text-pixel-shadow">
          DREAMPIXELS
        </h1>
        <p className="text-center text-xs mb-6 text-[#7a7288]">
          FORGE YOUR PIXEL ART LEGENDS
        </p>

        {/* Tabs - Dark Fantasy */}
        <div className="flex gap-0 mb-6">
          <button
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-3 text-xs border-4 transition-all ${
              isLogin 
                ? 'bg-[#8b7ab8] text-[#f5f0e8] border-[#a89bc9] glow-purple' 
                : 'bg-[#1a1625] text-[#7a7288] border-[#4a3f5c]'
            }`}
          >
            INICIAR SESIÓN
          </button>
          <button
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-3 text-xs border-4 transition-all ${
              !isLogin 
                ? 'bg-[#8b7ab8] text-[#f5f0e8] border-[#a89bc9] glow-purple' 
                : 'bg-[#1a1625] text-[#7a7288] border-[#4a3f5c]'
            }`}
          >
            REGISTRO
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs mb-2 text-[#c9a961] uppercase">
                ⚔ Nombre
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full py-2 px-3 text-xs dark-input"
                style={{ fontFamily: 'Arial, sans-serif' }}
                placeholder="Tu nombre de héroe"
              />
            </div>
          )}

          <div>
            <label className="block text-xs mb-2 text-[#c9a961] uppercase">
              ✉ Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full py-2 px-3 text-xs dark-input"
              style={{ fontFamily: 'Arial, sans-serif' }}
              placeholder="tu@email.com"
            />
          </div>

          <div>
            <label className="block text-xs mb-2 text-[#c9a961] uppercase">
              🗝 Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full py-2 px-3 text-xs dark-input"
              style={{ fontFamily: 'Arial, sans-serif' }}
              placeholder="••••••••"
            />
          </div>

          {!isLogin && (
            <div>
              <label className="block text-xs mb-2 text-[#7a7288] uppercase">
                🎲 Código (Opcional)
              </label>
              <input
                type="text"
                className="w-full py-2 px-3 text-xs dark-input"
                style={{ fontFamily: 'Arial, sans-serif' }}
                placeholder="10 6, 8, 7"
              />
            </div>
          )}

          {error && (
            <div className="p-3 bg-[#8b3a3a] border-3 border-[#6b2a2a] text-xs text-[#f5f0e8]">
              ⚠ {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full pixel-btn pixel-btn-primary flex items-center justify-center gap-2"
          >
            ⚔ {loading ? 'CARGANDO...' : 'ENTRAR AL REINO'}
          </button>
        </form>

        <div className="mt-6 text-center text-[8px] text-[#4a3f5c]">
          © 2024 DREAMPIXELS - PIXEL ART FORGE
        </div>

        {/* Decorative corner elements */}
        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#c9a961] opacity-30"></div>
        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#c9a961] opacity-30"></div>
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#c9a961] opacity-30"></div>
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#c9a961] opacity-30"></div>
      </div>
    </div>
  );
}