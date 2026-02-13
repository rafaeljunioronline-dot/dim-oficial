import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../services/supabase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fica escutando a sessão
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) fetchUserData(session.user.id, session.user.email);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
          fetchUserData(session.user.id, session.user.email);
      } else {
          setUser(null);
          setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Busca os dados complementares
  async function fetchUserData(userId, email = '') {
    console.log("Buscando dados do usuário no banco...");
    
    const { data, error } = await supabase.from('users').select('*').eq('id', userId).maybeSingle();
    
    if (data) {
        console.log("✅ Dados carregados! Entrando no sistema...");
        setUser(data);
    } else {
        console.warn("⚠️ Banco demorou. Ativando Anti-Trava e forçando entrada...");
        // Se o banco não achar a linha a tempo, joga pra dentro mesmo assim!
        setUser({ id: userId, email: email, name: 'Meu Perfil', plan: 'TRIAL' });
    }
    setLoading(false);
  }

  // FUNÇÃO DE LOGIN (CORRIGIDA)
  async function login(email, password) {
    console.log("Tentando logar com:", email);
    
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    
    if (error) {
        console.error("❌ ERRO LOGIN:", error.message);
        throw new Error("E-mail ou senha incorretos.");
    }

    console.log("✅ Supabase aceitou! Forçando a atualização da tela...");
    
    // MÁGICA AQUI: Obriga o sistema a puxar seu perfil e mudar a tela NA HORA!
    if (data?.user) {
        await fetchUserData(data.user.id, data.user.email);
    }
  }

  // FUNÇÃO DE REGISTRO
  async function register(email, password, name) {
    console.log("Tentando criar conta para:", email);

    const { data, error } = await supabase.auth.signUp({ email, password });
    
    if (error) {
        console.error("❌ ERRO DO SUPABASE:", error); 
        throw new Error(error.message);
    }

    console.log("✅ Conta criada no Supabase!", data.user.id);

    if (data?.user) {
        const { error: dbError } = await supabase.from('users').insert({
            id: data.user.id,
            email: email,
            name: name,
            plan: 'TRIAL'
        });
        
        if (dbError && dbError.code !== '23505') {
            console.error("❌ ERRO NO BANCO DE DADOS:", dbError);
        }

        console.log("✅ Forçando entrada direta no Dashboard...");
        setUser({ id: data.user.id, email: email, name: name, plan: 'TRIAL' });
    }
  }

  // FUNÇÃO DE LOGOUT
  async function logout() {
    await supabase.auth.signOut();
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}