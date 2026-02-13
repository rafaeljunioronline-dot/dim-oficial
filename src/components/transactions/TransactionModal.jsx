import { useState, useEffect } from 'react';
import { supabase } from '../../services/supabase';
import { useWallet } from '../../contexts/WalletContext';
import { useAuth } from '../../contexts/AuthContext';
import { Modal } from '../ui/Modal';
import { ArrowUpCircle, ArrowDownCircle, Tag, Calendar, Sparkles } from 'lucide-react';
import { format } from 'date-fns';

export function TransactionModal({ isOpen, onClose, onSuccess, transactionToEdit = null, isBill = false }) {
  const { currentWallet } = useWallet();
  const [type, setType] = useState('EXPENSE');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [userEditedCategory, setUserEditedCategory] = useState(false); // Trava para a IA não te atrapalhar

  // 1. CONFIGURAÇÃO INICIAL
  useEffect(() => {
    if (isOpen) {
      if (transactionToEdit) {
        setType(transactionToEdit.type);
        setAmount(transactionToEdit.amount);
        setDescription(transactionToEdit.description);
        setCategory(transactionToEdit.category);
        setDate(format(new Date(transactionToEdit.transaction_date), 'yyyy-MM-dd'));
        setUserEditedCategory(true); // Se está editando, assume que o usuário manda
      } else {
        setAmount(''); setDescription(''); setCategory('');
        setDate(format(new Date(), 'yyyy-MM-dd'));
        setType('EXPENSE');
        setUserEditedCategory(false);
      }
    }
  }, [isOpen, transactionToEdit]);

  // 2. BUSCAR CATEGORIAS DO BANCO
  useEffect(() => {
    async function fetchCategories() {
      if (!currentWallet || !isOpen) return;
      const { data } = await supabase.from('categories').select('*').eq('scope', currentWallet.type);
      if (data) {
        const unique = data.filter((v, i, a) => a.findIndex(t => t.name === v.name) === i);
        setCategories(unique);
      }
    }
    fetchCategories();
  }, [isOpen, currentWallet]);

  // 3. IA INTELIGENTE (Só mexe se o usuário não tiver escolhido manualmente)
  useEffect(() => {
    if (transactionToEdit || !isOpen || description.length < 3 || userEditedCategory) return;

    const timer = setTimeout(async () => {
      setAiLoading(true);
      try {
        const prompt = `Analise: "${description}". Categorias: [${categories.map(c => c.name).join(', ')}]. Responda JSON: {"type": "INCOME" ou "EXPENSE", "category": "Nome"}`;
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}` },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
            temperature: 0,
            response_format: { type: "json_object" }
          })
        });
        const data = await response.json();
        const result = JSON.parse(data.choices[0].message.content);
        if (result.category) {
          setType(result.type);
          setCategory(result.category);
        }
      } catch (e) { console.error(e); } finally { setAiLoading(false); }
    }, 1200);
    return () => clearTimeout(timer);
  }, [description, isOpen]);

  const handleSave = async () => {
    if (!amount || !description || !category) return alert("Preencha tudo!");
    setLoading(true);
    const payload = { wallet_id: currentWallet.id, description, amount: parseFloat(amount), type, category, transaction_date: new Date(date), is_paid: !isBill };
    const { error } = transactionToEdit 
      ? await supabase.from('transactions').update(payload).eq('id', transactionToEdit.id)
      : await supabase.from('transactions').insert(payload);
    setLoading(false);
    if (!error) { onSuccess(); onClose(); }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={transactionToEdit ? "Editar" : "Novo"}>
      {/* SELETOR DE TIPO */}
      <div className="flex gap-2 mb-6 p-1 bg-black/20 rounded-xl border border-white/5">
        <button onClick={() => { setType('EXPENSE'); setUserEditedCategory(true); }} className={`flex-1 py-2 rounded-lg font-bold ${type === 'EXPENSE' ? 'bg-red-500 text-white' : 'text-gray-400'}`}>Saída</button>
        <button onClick={() => { setType('INCOME'); setUserEditedCategory(true); }} className={`flex-1 py-2 rounded-lg font-bold ${type === 'INCOME' ? 'bg-emerald-500 text-white' : 'text-gray-400'}`}>Entrada</button>
      </div>

      <div className="space-y-4">
        {/* VALOR */}
        <div className="bg-black/40 border border-white/10 rounded-xl p-4">
          <input type="number" className="w-full bg-transparent text-2xl font-bold text-white outline-none" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} />
        </div>
        
        {/* DESCRIÇÃO */}
        <div className="bg-black/40 border border-white/10 rounded-xl p-4 relative">
          <input type="text" className="w-full bg-transparent text-white outline-none" placeholder="Descrição..." value={description} onChange={e => { setDescription(e.target.value); setUserEditedCategory(false); }} />
          {aiLoading && <Sparkles className="absolute right-4 top-5 text-blue-400 animate-pulse" size={20} />}
        </div>

        {/* CATEGORIA (SELECT REAL PARA NÃO TRAVAR) */}
        <div className="bg-black/40 border border-white/10 rounded-xl p-4">
          <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">Escolha a Categoria</label>
          <select 
            className="w-full bg-transparent text-white outline-none cursor-pointer" 
            value={category} 
            onChange={e => { setCategory(e.target.value); setUserEditedCategory(true); }}
          >
            <option value="" disabled className="bg-dim-gray text-white">Selecione uma opção...</option>
            {categories.filter(c => c.type === type).map(c => (
              <option key={c.id} value={c.name} className="bg-dim-gray text-white">
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* DATA */}
        <div className="bg-black/40 border border-white/10 rounded-xl p-4">
          <input type="date" className="w-full bg-transparent text-white outline-none" value={date} onChange={e => setDate(e.target.value)} />
        </div>
      </div>

      <button onClick={handleSave} disabled={loading} className="w-full bg-dim-yellow hover:bg-yellow-400 text-black font-extrabold py-4 rounded-xl mt-6 transition-all active:scale-95">
        {loading ? 'Salvando...' : 'Confirmar'}
      </button>
    </Modal>
  );
}