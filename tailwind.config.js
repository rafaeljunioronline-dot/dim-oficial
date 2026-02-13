/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // <--- ISSO É OBRIGATÓRIO PARA O BOTÃO FUNCIONAR
  theme: {
    extend: {
      colors: {
        // Cores do Modo Escuro (Dark Mode)
        'dim-black': '#09090b',   // Fundo Principal Escuro
        'dim-gray': '#18181b',    // Fundo dos Cartões Escuro
        'dim-border': '#27272a',  // Bordas Escuras
        'dim-yellow': '#facc15',  // Amarelo Destaque
        'dim-muted': '#71717a',   // Texto Cinza Escuro
        // Adicionando a cor que estava faltando para evitar o erro, 
        // mas vamos usar text-white no CSS para garantir.
        'dim-text': '#ffffff',    
      },
    },
  },
  plugins: [],
}