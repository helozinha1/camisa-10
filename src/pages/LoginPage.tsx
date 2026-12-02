import React, { useState } from 'react';
import {
  AuthAccount,
  loginUserWithEmailPassword,
  registerUserWithEmailPassword,
} from '../services/supabase';

interface LoginPageProps {
  onLoginSuccess: (account: AuthAccount) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Preencha e-mail e senha.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const acc = await registerUserWithEmailPassword({
          displayName,
          email,
          password,
        });
        onLoginSuccess(acc);
      } else {
        const acc = await loginUserWithEmailPassword({
          email,
          password,
        });
        onLoginSuccess(acc);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Erro na autenticação.';
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1A1A1A] text-[#FFFFFF] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-sm bg-[#1A1A1A] rounded-2xl border border-[#1B5E20] shadow-2xl p-6 space-y-5">
        {/* Topo: Logo Camisa 10 */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div
            className="w-36 h-36 rounded-2xl flex items-center justify-center p-2 shadow-lg border border-[#1B5E20]/40 overflow-hidden"
            style={{ backgroundColor: '#FAFAFA' }}
          >
            <img
              src="/logo-camisa10.png"
              alt="Camisa 10"
              className="w-full h-full object-contain scale-125 select-none"
              draggable={false}
            />
          </div>
          <h1 className="sr-only">CAMISA 10</h1>
        </div>

        {/* Abas: Entrar vs Criar Conta */}
        <div className="grid grid-cols-2 rounded-xl bg-[#1A1A1A] p-1 border border-[#1B5E20]">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
            }}
            className={`py-2 rounded-lg font-heading font-extrabold text-xs transition-all ${
              mode === 'login'
                ? 'bg-[#1B5E20] text-white'
                : 'text-[#FFFFFF] hover:text-[#FFFFFF]'
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMsg(null);
            }}
            className={`py-2 rounded-lg font-heading font-extrabold text-xs transition-all ${
              mode === 'signup'
                ? 'bg-[#FFEA00] text-[#1A1A1A]'
                : 'text-[#FFFFFF] hover:text-[#FFFFFF]'
            }`}
          >
            Criar Conta
          </button>
        </div>

        {/* Formulário de E-mail e Senha */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'signup' && (
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Seu Nome ou Apelido"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A1A1A] border border-[#1B5E20] text-sm text-[#FFFFFF]"
            />
          )}

          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Seu E-mail"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A1A1A] border border-[#1B5E20] text-sm text-[#FFFFFF]"
          />

          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Sua Senha (mín. 6 dígitos)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A1A1A] border border-[#1B5E20] text-sm text-[#FFFFFF]"
          />

          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-[#FFEA00]/20 border border-[#FFEA00] text-xs text-[#FFEA00] font-medium">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl font-heading font-extrabold text-sm transition-all ${
              mode === 'signup'
                ? 'bg-[#FFEA00] hover:bg-[#FFEA00] text-[#1A1A1A]'
                : 'bg-[#1B5E20] hover:bg-[#1B5E20] text-white'
            }`}
          >
            {loading
              ? 'Aguarde...'
              : mode === 'signup'
              ? 'Cadastrar e Jogar'
              : 'Entrar na Conta'}
          </button>
        </form>
      </div>
    </div>
  );
};
