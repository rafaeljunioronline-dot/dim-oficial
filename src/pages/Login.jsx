import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Wallet, Mail, Lock, User as UserIcon, ArrowRight, ShieldCheck } from 'lucide-react';

export default function Login() {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true); 
  
  // Campos do formulário
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState(''); 
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
        if (isLogin) {
            // LOGIN
            await login(email, password);
        } else {
            // CRIAR CONTA
            if (!name) throw new Error("Preencha seu nome");
            if (password.length < 6) throw new Error("A senha deve ter no mínimo 6 caracteres");
            if (password !== confirmPassword) throw new Error("As senhas não coincidem!"); 
            
            // Chama a função que cria a conta
            await register(email, password, name);
        }

        // 🚀 O COMANDO QUE FALTAVA: Teletransporta para o Dashboard na mesma hora!
        window.location.href = "/";

    } catch (err) {
        let msg = err.message;
        // Traduzindo mensagens comuns da gringa
        if (msg.includes('Invalid login credentials')) msg = "E-mail ou senha incorretos.";
        if (msg.includes('User already registered')) msg = "Este e-mail já está cadastrado.";
        
        setError(msg || "Erro ao processar sua requisição.");
    } finally {
        setLoading(false);
    }
  }

  return (
     <div className="min-h-screen bg-gray-50 dark:bg-dim-black flex items-center justify-center p-4 transition-colors">
        
        <div className="bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border w-full max-w-md rounded-3xl shadow-2xl p-8 animate-scale-up relative overflow-hidden">
            
            {/* Detalhe de Design no topo */}
            <div className="absolute top-0 left-0 w-full h-2 bg-dim-yellow"></div>

            <div className="flex justify-center mb-8 mt-2">
                <div className="bg-dim-yellow p-4 rounded-2xl shadow-lg shadow-dim-yellow/20 rotate-3 transition-transform hover:rotate-0">
                    <Wallet size={36} className="text-black" />
                </div>
            </div>

            <h2 className="text-2xl font-black text-center text-gray-900 dark:text-white mb-2">
                {isLogin ? 'Bem-vindo ao DIM!' : 'Crie sua conta DIM'}
            </h2>
            <p className="text-center text-gray-500 dark:text-dim-muted mb-8 text-sm">
                {isLogin ? 'Acesse sua inteligência financeira' : 'Comece a organizar sua vida hoje'}
            </p>

            {/* Mensagem de Erro */}
            {error && (
                <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 p-3 rounded-xl text-sm font-bold text-center mb-6 animate-fade-in">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* Campo NOME (Só na criação de conta) */}
                {!isLogin && (
                    <div className="animate-fade-in">
                        <label className="text-xs font-bold uppercase text-gray-500 dark:text-dim-muted ml-1">Seu Nome</label>
                        <div className="flex items-center gap-2 bg-gray-100 dark:bg-black border border-gray-200 dark:border-dim-border rounded-xl px-4 py-3 mt-1 focus-within:border-dim-yellow transition-colors">
                            <UserIcon size={18} className="text-gray-400" />
                            <input 
                                type="text" 
                                value={name} 
                                onChange={e => setName(e.target.value)} 
                                className="bg-transparent w-full focus:outline-none text-gray-900 dark:text-white font-medium" 
                                placeholder="Como quer ser chamado?" 
                                required={!isLogin} 
                            />
                        </div>
                    </div>
                )}

                {/* Campo E-MAIL */}
                <div>
                    <label className="text-xs font-bold uppercase text-gray-500 dark:text-dim-muted ml-1">E-mail</label>
                    <div className="flex items-center gap-2 bg-gray-100 dark:bg-black border border-gray-200 dark:border-dim-border rounded-xl px-4 py-3 mt-1 focus-within:border-dim-yellow transition-colors">
                        <Mail size={18} className="text-gray-400" />
                        <input 
                            type="email" 
                            value={email} 
                            onChange={e => setEmail(e.target.value)} 
                            className="bg-transparent w-full focus:outline-none text-gray-900 dark:text-white font-medium" 
                            placeholder="seu@email.com" 
                            required 
                        />
                    </div>
                </div>

                {/* Campo SENHA */}
                <div>
                    <label className="text-xs font-bold uppercase text-gray-500 dark:text-dim-muted ml-1">Senha</label>
                    <div className="flex items-center gap-2 bg-gray-100 dark:bg-black border border-gray-200 dark:border-dim-border rounded-xl px-4 py-3 mt-1 focus-within:border-dim-yellow transition-colors">
                        <Lock size={18} className="text-gray-400" />
                        <input 
                            type="password" 
                            value={password} 
                            onChange={e => setPassword(e.target.value)} 
                            className="bg-transparent w-full focus:outline-none text-gray-900 dark:text-white font-medium" 
                            placeholder="••••••••" 
                            required 
                        />
                    </div>
                </div>

                {/* Campo CONFIRMAR SENHA (Só na criação de conta) */}
                {!isLogin && (
                    <div className="animate-fade-in">
                        <label className="text-xs font-bold uppercase text-gray-500 dark:text-dim-muted ml-1">Confirmar Senha</label>
                        <div className="flex items-center gap-2 bg-gray-100 dark:bg-black border border-gray-200 dark:border-dim-border rounded-xl px-4 py-3 mt-1 focus-within:border-dim-yellow transition-colors">
                            <ShieldCheck size={18} className="text-gray-400" />
                            <input 
                                type="password" 
                                value={confirmPassword} 
                                onChange={e => setConfirmPassword(e.target.value)} 
                                className="bg-transparent w-full focus:outline-none text-gray-900 dark:text-white font-medium" 
                                placeholder="Repita sua senha" 
                                required={!isLogin} 
                            />
                        </div>
                    </div>
                )}

                {/* Botão Principal */}
                <button 
                    type="submit" 
                    disabled={loading} 
                    className="w-full bg-dim-yellow hover:bg-yellow-400 text-black font-bold py-4 rounded-xl transition-transform active:scale-95 flex items-center justify-center gap-2 mt-8 shadow-lg shadow-dim-yellow/20"
                >
                    {loading ? 'Aguarde...' : isLogin ? 'Entrar no Sistema' : 'Finalizar Cadastro'} 
                    {!loading && <ArrowRight size={20} />}
                </button>
            </form>

            {/* Alternar Modos (Login/Cadastro) */}
            <div className="mt-8 text-center pt-6 border-t border-gray-200 dark:border-dim-border">
                <button 
                    type="button"
                    onClick={() => {
                        setIsLogin(!isLogin);
                        setError(''); 
                    }} 
                    className="text-sm font-bold text-gray-500 dark:text-dim-muted hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                    {isLogin ? 'Não tem uma conta? ' : 'Já tem uma conta? '}
                    <span className="text-blue-500 dark:text-dim-yellow underline decoration-transparent hover:decoration-current transition-colors">
                        {isLogin ? 'Crie aqui.' : 'Faça login.'}
                    </span>
                </button>
            </div>

        </div>
     </div>
  );
}