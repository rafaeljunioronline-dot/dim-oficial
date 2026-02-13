import { createContext, useState, useContext, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { useAuth } from './AuthContext';

const WalletContext = createContext({});

export function WalletProvider({ children }) {
  const { user } = useAuth();
  const [wallets, setWallets] = useState([]);
  const [currentWallet, setCurrentWallet] = useState(null); // A carteira que está na tela
  const [loading, setLoading] = useState(true);

  // Busca as carteiras no Supabase assim que loga
  useEffect(() => {
    async function fetchWallets() {
      if (!user) return;
      
      const { data, error } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id);

      if (data) {
        setWallets(data);
        // Tenta pegar a carteira que estava salva, ou pega a primeira (Pessoal)
        const savedId = localStorage.getItem('@dim:wallet_id');
        const found = data.find(w => w.id === savedId) || data[0];
        setCurrentWallet(found);
      }
      setLoading(false);
    }
    fetchWallets();
  }, [user]);

  // Função para trocar de carteira (Pessoal <-> Empresa)
  function switchWallet(walletId) {
    const found = wallets.find(w => w.id === walletId);
    if (found) {
      setCurrentWallet(found);
      localStorage.setItem('@dim:wallet_id', found.id);
    }
  }

  return (
    <WalletContext.Provider value={{ wallets, currentWallet, switchWallet, loading }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  return useContext(WalletContext);
}