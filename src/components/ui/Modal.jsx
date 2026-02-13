import { X } from 'lucide-react';
import { createPortal } from 'react-dom'; // <--- Importante para o "teletransporte"
import { useEffect, useState } from 'react';

export function Modal({ isOpen, onClose, title, children }) {
  // Garante que o modal só renderize quando a tela estiver pronta (evita erros de hidratação)
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!isOpen || !mounted) return null;

  // O CONTEÚDO DA JANELA
  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 animate-fade-in">
      
      {/* Fundo Escuro (Ao clicar, fecha) */}
      <div 
        className="fixed inset-0 bg-black/80 backdrop-blur-sm" 
        onClick={onClose}
      ></div>
      
      {/* A Caixa da Janela (Sempre no topo) */}
      <div className="bg-dim-gray border border-dim-border w-full max-w-md rounded-2xl shadow-2xl relative z-50 animate-scale-up">
        
        {/* Cabeçalho */}
        <div className="flex items-center justify-between p-4 border-b border-dim-border">
            <h3 className="text-white font-bold text-lg">{title}</h3>
            <button onClick={onClose} className="text-dim-muted hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors">
                <X size={20} />
            </button>
        </div>

        {/* Conteúdo */}
        <div className="p-6">
            {children}
        </div>

      </div>
    </div>
  );

  // A MÁGICA: createPortal joga o modal para o final do <body>, fora de qualquer div do Dashboard
  return createPortal(modalContent, document.body);
}