import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { useWallet } from '../contexts/WalletContext';
import { useAuth } from '../contexts/AuthContext';
import { Tag, ArrowDownCircle, ArrowUpCircle, Plus, Trash2 } from 'lucide-react';

export default function Categories() {
  const { currentWallet } = useWallet();
  const { user } = useAuth();
  
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('EXPENSE'); // Aba de Saída ou Entrada
  const [newCategoryName, setNewCategoryName] = useState('');

  // 1. BUSCAR E FILTRAR CATEGORIAS
  async function fetchCategories() {
    if (!currentWallet || !user) return;
    setLoading(true);

    // O SEGREDO ESTÁ AQUI: Filtra pelo SCOPE (Personal ou Business) da carteira atual
    const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', user.id)
        .eq('scope', currentWallet.type) 
        .order('name', { ascending: true });

    if (data) {
        // FILTRO ANTI-DUPLICATA: Remove visivelmente qualquer categoria repetida do banco
        const uniqueCategories = data.filter((cat, index, self) =>
            index === self.findIndex((c) => c.name === cat.name && c.type === cat.type)
        );
        setCategories(uniqueCategories);
    }
    setLoading(false);
  }

  // Recarrega sempre que o usuário trocar de Carteira lá no menu
  useEffect(() => {
    fetchCategories();
  }, [currentWallet]);

  // 2. CRIAR NOVA CATEGORIA
  async function handleAddCategory(e) {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    // Se a categoria padrão "Alimentação" já existe, não deixa criar outra igual
    const alreadyExists = categories.some(c => 
        c.name.toLowerCase() === newCategoryName.toLowerCase() && c.type === typeFilter
    );
    
    if (alreadyExists) {
        alert("Você já tem uma categoria com esse nome!");
        return;
    }

    const { error } = await supabase.from('categories').insert({
        user_id: user.id,
        name: newCategoryName.trim(),
        type: typeFilter,
        scope: currentWallet.type, // Salva exatamente no contexto correto (Empresa ou Pessoal)
        is_default: false // Categorias criadas pelo usuário podem ser apagadas
    });

    if (!error) {
        setNewCategoryName('');
        fetchCategories();
    } else {
        alert("Erro ao criar categoria.");
    }
  }

  // 3. APAGAR CATEGORIA
  async function handleDelete(id) {
    if (!confirm("Tem certeza que deseja apagar esta categoria?")) return;

    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (!error) {
        setCategories(categories.filter(c => c.id !== id));
    } else {
        alert("Erro ao apagar. Ela pode estar sendo usada em alguma transação.");
    }
  }

  // Separa as listas para renderizar
  const filteredCategories = categories.filter(c => c.type === typeFilter);

  if (!currentWallet) return null;

  return (
    <div className="pb-24 md:pb-0 animate-fade-in max-w-4xl mx-auto">
      
      {/* CABEÇALHO */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white transition-colors">Categorias</h2>
        <p className="text-gray-500 dark:text-dim-muted text-sm">
            Gerencie a organização do seu ambiente <strong className="text-gray-900 dark:text-white">{currentWallet.type === 'BUSINESS' ? 'Empresarial' : 'Pessoal'}</strong>
        </p>
      </div>

      {/* ABAS: SAÍDA / ENTRADA */}
      <div className="flex bg-white dark:bg-dim-gray p-1 rounded-xl border border-gray-200 dark:border-dim-border mb-8 shadow-sm">
        <button 
            onClick={() => setTypeFilter('EXPENSE')}
            className={`flex-1 py-3 text-sm font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${
                typeFilter === 'EXPENSE' 
                ? 'bg-red-50 text-red-600 dark:bg-red-500/20 dark:text-red-500 shadow-sm' 
                : 'text-gray-400 dark:text-dim-muted hover:text-gray-600 dark:hover:text-gray-300'
            }`}
        >
            <ArrowDownCircle size={18} /> Saídas
        </button>
        <button 
            onClick={() => setTypeFilter('INCOME')}
            className={`flex-1 py-3 text-sm font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${
                typeFilter === 'INCOME' 
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-500 shadow-sm' 
                : 'text-gray-400 dark:text-dim-muted hover:text-gray-600 dark:hover:text-gray-300'
            }`}
        >
            <ArrowUpCircle size={18} /> Entradas
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* COLUNA ESQUERDA: FORMULÁRIO DE NOVA CATEGORIA */}
        <div className="md:col-span-1">
            <div className="bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border p-6 rounded-2xl shadow-sm">
                <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Plus size={18} className="text-dim-yellow" /> Nova Categoria
                </h3>
                <form onSubmit={handleAddCategory} className="space-y-4">
                    <div>
                        <input 
                            type="text" 
                            value={newCategoryName}
                            onChange={e => setNewCategoryName(e.target.value)}
                            placeholder="Ex: Assinaturas" 
                            className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-dim-border rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-dim-yellow transition-colors"
                        />
                    </div>
                    <button 
                        type="submit" 
                        disabled={!newCategoryName.trim()}
                        className="w-full bg-dim-yellow text-black font-bold py-3 rounded-xl hover:bg-yellow-400 transition-transform active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                    >
                        Adicionar
                    </button>
                </form>
            </div>
        </div>

        {/* COLUNA DIREITA: LISTA DE CATEGORIAS */}
        <div className="md:col-span-2 space-y-3">
            {loading ? (
                <div className="text-center text-gray-500 py-10 animate-pulse">Carregando categorias...</div>
            ) : filteredCategories.length === 0 ? (
                <div className="text-center text-gray-500 py-10 bg-white dark:bg-dim-gray/50 rounded-2xl border border-gray-200 dark:border-dim-border">
                    Nenhuma categoria encontrada.
                </div>
            ) : (
                filteredCategories.map(cat => (
                    <div key={cat.id} className="group flex items-center justify-between bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border p-4 rounded-xl hover:shadow-md transition-all">
                        <div className="flex items-center gap-3">
                            <div className="bg-gray-100 dark:bg-black p-2 rounded-lg text-gray-500 dark:text-dim-muted">
                                <Tag size={18} />
                            </div>
                            <span className="font-bold text-gray-900 dark:text-white capitalize">
                                {cat.name}
                            </span>
                        </div>
                        
                        {/* Se for categoria padrão do sistema, não deixa excluir */}
                        {!cat.is_default ? (
                            <button 
                                onClick={() => handleDelete(cat.id)}
                                className="text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 p-2 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                                title="Apagar categoria"
                            >
                                <Trash2 size={18} />
                            </button>
                        ) : (
                            <span className="text-xs font-bold text-gray-400 dark:text-dim-muted bg-gray-100 dark:bg-black/40 px-2 py-1 rounded">
                                Padrão
                            </span>
                        )}
                    </div>
                ))
            )}
        </div>

      </div>
    </div>
  );
}