import { useState, useEffect } from 'react';
import { LoginPage } from './components/LoginPage';
import { PixelEditor } from './components/PixelEditor';
import { SetupGuide } from './components/SetupGuide';
import { AdminPanel } from './components/AdminPanel';
import { supabase } from './utils/supabase/client';
import { projectId, publicAnonKey } from './utils/supabase/info';

export default function App() {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true;
  });

  useEffect(() => {
    // Check for existing session
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      
      if (data?.session?.access_token) {
        setAccessToken(data.session.access_token);
        
        // Check if user is admin
        const { data: userData } = await supabase.auth.getUser(data.session.access_token);
        if (userData?.user?.user_metadata?.role === 'admin') {
          setIsAdmin(true);
        }
        
        // Check if database tables exist
        await checkDatabaseSetup();
      }
      
      setLoading(false);
    };

    checkSession();
  }, []);

  const checkDatabaseSetup = async () => {
    try {
      // Try to query the designs table
      const { error } = await supabase.from('designs').select('id').limit(1);
      
      // If we get a "table not found" error, show setup guide
      if (error && (error.message?.includes('Could not find') || error.message?.includes('relation') || error.message?.includes('does not exist'))) {
        setShowSetupGuide(true);
      }
    } catch (e) {
      console.error('Error checking database setup:', e);
      // If any error occurs, show setup guide
      setShowSetupGuide(true);
    }
  };

  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  const handleLogin = async (token: string) => {
    setAccessToken(token);
    
    // Check if user is admin
    const { data: userData } = await supabase.auth.getUser(token);
    if (userData?.user?.user_metadata?.role === 'admin') {
      setIsAdmin(true);
    }
    
    // Check database setup after login
    checkDatabaseSetup();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setAccessToken(null);
    setShowSetupGuide(false);
    setIsAdmin(false);
    setShowAdminPanel(false);
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#0a0e1a] via-[#1a1625] to-[#0a0e1a] relative overflow-hidden">
        {/* Mystical background effects */}
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(139, 122, 184, 0.15) 0%, transparent 70%)'
        }}></div>
        
        <div className="text-center relative z-10">
          <div className="flex items-center justify-center mb-6">
            <svg width="80" height="80" viewBox="0 0 64 64" className="animate-pulse drop-shadow-2xl">
              <rect x="16" y="32" width="32" height="24" fill="#4a3a2a"/>
              <rect x="14" y="30" width="36" height="4" fill="#3a2a1a"/>
              <rect x="18" y="36" width="28" height="16" fill="#6a5a4a"/>
              <rect x="20" y="56" width="24" height="4" fill="#2a1a0a"/>
              
              <rect x="48" y="36" width="4" height="12" fill="#4a3a2a"/>
              <rect x="52" y="38" width="4" height="8" fill="#4a3a2a"/>
              
              <rect x="20" y="34" width="24" height="4" fill="#4a2f5a"/>
              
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
          <h1 className="text-2xl text-[#c9a961] text-pixel-shadow mb-2">
            DREAMPIXELS
          </h1>
          <p className="text-[10px] text-[#8b7ab8]">
            ⚔ FORJANDO LEYENDAS...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {!accessToken ? (
        <LoginPage onLogin={handleLogin} isDarkMode={isDarkMode} />
      ) : (
        showSetupGuide ? (
          <SetupGuide onSetupComplete={() => setShowSetupGuide(false)} />
        ) : (
          isAdmin && showAdminPanel ? (
            <AdminPanel 
              accessToken={accessToken} 
              onClose={() => setShowAdminPanel(false)}
            />
          ) : (
            <PixelEditor 
              accessToken={accessToken} 
              onLogout={handleLogout}
              isDarkMode={isDarkMode}
              onToggleTheme={toggleTheme}
              onAdminPanelOpen={isAdmin ? () => setShowAdminPanel(true) : undefined}
            />
          )
        )
      )}
    </>
  );
}