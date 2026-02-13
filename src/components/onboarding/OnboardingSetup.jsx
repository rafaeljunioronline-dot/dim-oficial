import { useState, useEffect } from 'react';
import { supabase } from '../../services/supabase';
import { useWallet } from '../../contexts/WalletContext';
import { useAuth } from '../../contexts/AuthContext';
import { Building2, User, CheckCircle, ArrowRight } from 'lucide-react';
import { createPortal } from 'react-dom';

export function OnboardingSetup() {
  const { user } = useAuth();
  const { wallets } = useWallet();
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1); // 1 = Escolha, 2 = Nome da Empresa
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Só roda se as carteiras já carregaram
    if (wallets.length > 0) {
        const hasBusiness = wallets.some(w => w.type === 'BUSINESS');
        const hasSkipped = localStorage.getItem(`dim-onboarding-skip-${user?.id}`);

        // Se NÃO tem empresa E nunca pulou essa etapa => ABRE O MODAL
        if (!hasBusiness && !hasSkipped) {
            setIsOpen(true);
        }
    }
  }, [wallets, user]);

  if (!isOpen) return null;

  // 1. USUÁRIO ESCOLHEU "SÓ PESSOAL"
  function handleSkip() {
    localStorage.setItem(`dim-onboarding-skip-${user?.id}`, 'true');
    setIsOpen(false);
  }

  // 2. USUÁRIO ESCOLHEU "TENHO EMPRESA" -> VAI PRO PASSO 2
  function handleStartBusiness() {
    setStep(2);
  }

  // 3. FINALIZAR: CRIAR A EMPRESA
  async function handleCreateCompany() {
    if (!companyName.trim()) return alert("Digite o nome da sua empresa");
    setLoading(true);

    const { error } = await supabase.from('wallets').insert({
        user_id: user.id,
        name: companyName,
        type: 'BUSINESS',
        balance_saved: 0
    });

    if (!error) {
        // Sucesso!
        window.location.reload(); // Recarrega para o sistema pegar a nova carteira
    } else {
        alert("Erro ao criar empresa.");
        setLoading(false);
    }
  }

  // O Design do Modal (Usando Portal para ficar por cima de tudo)
  const content = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border w-full max-w-lg rounded-2xl shadow-2xl p-8 relative overflow-hidden">
        
        {/* Passo 1: A Pergunta */}
        {step === 1 && (
            <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Bem-vindo ao DIM! 🚀</h2>
                <p className="text-gray-500 dark:text-dim-muted mb-8">Para começarmos do jeito certo, me conte:</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Botão Pessoal */}
                    <button 
                        onClick={handleSkip}
                        className="flex flex-col items-center gap-4 p-6 rounded-xl border border-gray-200 dark:border-dim-border hover:border-dim-yellow hover:bg-yellow-50 dark:hover:bg-dim-yellow/10 transition-all group"
                    >
                        <div className="p-4 bg-gray-100 dark:bg-black rounded-full group-hover:bg-dim-yellow group-hover:text-black transition-colors text-gray-500 dark:text-dim-muted">
                            <User size={32} />
                        </div>
                        <div className="text-center">
                            <h3 className="font-bold text-gray-900 dark:text-white group-hover:text-dim-yellow mb-1">Apenas Pessoal</h3>
                            <p className="text-xs text-gray-500 dark:text-dim-muted">Quero organizar apenas minhas finanças de casa.</p>
                        </div>
                    </button>

                    {/* Botão Empresa */}
                    <button 
                        onClick={handleStartBusiness}
                        className="flex flex-col items-center gap-4 p-6 rounded-xl border border-gray-200 dark:border-dim-border hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-all group"
                    >
                        <div className="p-4 bg-gray-100 dark:bg-black rounded-full group-hover:bg-blue-500 group-hover:text-white transition-colors text-gray-500 dark:text-dim-muted">
                            <Building2 size={32} />
                        </div>
                        <div className="text-center">
                            <h3 className="font-bold text-gray-900 dark:text-white group-hover:text-blue-500 mb-1">Tenho Empresa</h3>
                            <p className="text-xs text-gray-500 dark:text-dim-muted">Quero separar o caixa da minha loja/negócio.</p>
                        </div>
                    </button>
                </div>
            </div>
        )}

        {/* Passo 2: O Nome da Empresa */}
        {step === 2 && (
            <div className="text-center animate-scale-up">
                <div className="mx-auto w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-500 mb-4">
                    <Building2 size={32} />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Qual o nome do seu negócio?</h2>
                <p className="text-gray-500 dark:text-dim-muted mb-6 text-sm">Isso vai criar uma carteira separada para você.</p>

                <input 
                    type="text" 
                    placeholder="Ex: Minha Loja, Agência, Consultório..." 
                    className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-dim-border rounded-xl px-4 py-4 text-lg font-bold text-center text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 mb-6"
                    value={companyName}
                    onChange={e => setCompanyName(e.target.value)}
                    autoFocus
                />

                <button 
                    onClick={handleCreateCompany}
                    disabled={loading}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-4 rounded-xl transition-transform active:scale-95 flex items-center justify-center gap-2"
                >
                    {loading ? 'Criando...' : <>Criar Ambiente Empresarial <ArrowRight size={20} /></>}
                </button>
                
                <button onClick={() => setStep(1)} className="mt-4 text-xs text-gray-500 dark:text-dim-muted hover:underline">
                    Voltar
                </button>
            </div>
        )}

      </div>
    </div>
  );

  return createPortal(content, document.body);
}