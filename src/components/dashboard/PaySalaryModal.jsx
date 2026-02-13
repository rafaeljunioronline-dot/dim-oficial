import { useState } from 'react';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Modal } from '../ui/Modal';
import { Briefcase, ArrowRight, Wallet } from 'lucide-react';

export function PaySalaryModal({ isOpen, onClose, onSuccess, businessWalletId }) {
  const { user } = useAuth();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  async function handlePaySalary() {
    if (!amount || isNaN(amount) || Number(amount) <= 0) return alert("Digite um valor válido.");
    setLoading(true);

    try {
        // 1. Achar a carteira PESSOAL do usuário para receber o dinheiro
        const { data: personalWallet } = await supabase
            .from('wallets')
            .select('id')
            .eq('user_id', user.id)
            .eq('type', 'PERSONAL')
            .single();

        if (!personalWallet) throw new Error("Carteira pessoal não encontrada.");

        const valor = parseFloat(amount);

        // 2. CRIAR DESPESA NA EMPRESA (Sai o dinheiro)
        const { error: errorOut } = await supabase.from('transactions').insert({
            wallet_id: businessWalletId,
            description: 'Pagamento de Salário / Pró-labore',
            amount: valor,
            type: 'EXPENSE',
            category: 'Salário/Pró-labore', // Garanta que essa categoria exista ou use 'Outros'
            transaction_date: new Date(),
            is_paid: true
        });

        if (errorOut) throw errorOut;

        // 3. CRIAR RECEITA NO PESSOAL (Entra o dinheiro)
        const { error: errorIn } = await supabase.from('transactions').insert({
            wallet_id: personalWallet.id,
            description: 'Recebimento de Salário',
            amount: valor,
            type: 'INCOME',
            category: 'Salário',
            transaction_date: new Date(),
            is_paid: true
        });

        if (errorIn) throw errorIn;

        // Sucesso Total
        alert(`Sucesso! R$ ${valor} transferidos para sua conta pessoal.`);
        onSuccess(); // Atualiza o dashboard
        onClose();
        setAmount('');

    } catch (error) {
        console.error(error);
        alert("Erro ao processar pagamento.");
    } finally {
        setLoading(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Pagar Meu Salário">
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-4 mb-4 opacity-50">
            <div className="flex flex-col items-center">
                <Briefcase size={24} className="text-blue-500 mb-1" />
                <span className="text-[10px] uppercase font-bold">Empresa</span>
            </div>
            <ArrowRight size={20} className="text-gray-500" />
            <div className="flex flex-col items-center">
                <Wallet size={24} className="text-emerald-500 mb-1" />
                <span className="text-[10px] uppercase font-bold">Pessoal</span>
            </div>
        </div>
        <p className="text-gray-500 dark:text-dim-muted text-sm">
            Retire dinheiro do caixa da empresa e envie para sua conta pessoal como <strong>Pró-labore</strong>.
        </p>
      </div>

      <label className="text-xs font-bold uppercase text-gray-500 dark:text-dim-muted">Valor do Salário</label>
      <div className="flex items-center gap-2 bg-gray-100 dark:bg-black border border-gray-200 dark:border-dim-border rounded-xl px-4 py-3 mt-1 mb-6 focus-within:border-emerald-500 transition-colors">
        <span className="text-gray-500">R$</span>
        <input 
            type="number" 
            className="bg-transparent font-bold text-lg w-full focus:outline-none text-gray-900 dark:text-white"
            placeholder="0.00"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            autoFocus
        />
      </div>

      <button 
        onClick={handlePaySalary}
        disabled={loading}
        className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
      >
        {loading ? 'Processando...' : 'Confirmar Transferência'}
      </button>
    </Modal>
  );
}