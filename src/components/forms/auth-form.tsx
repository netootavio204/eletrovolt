"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

type AuthMode = "login" | "register" | "forgot-password";

type AuthFormProps = {
  mode: AuthMode;
};

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setIsLoading(true);

    if (!email) {
      setError("Informe seu e-mail.");
      setIsLoading(false);
      return;
    }

    if (mode !== "forgot-password" && password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      setIsLoading(false);
      return;
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin;
    const supabase = createClient();

    try {
      if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (signInError) {
          throw signInError;
        }

        router.replace("/dashboard");
        router.refresh();
        return;
      }

      if (mode === "register") {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name },
            emailRedirectTo: `${appUrl}/dashboard`
          }
        });

        if (signUpError) {
          throw signUpError;
        }

        setMessage("Conta criada. Verifique seu e-mail se a confirmacao estiver ativa.");
        return;
      }

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${appUrl}/login`
      });

      if (resetError) {
        throw resetError;
      }

      setMessage("Link de recuperacao enviado, se o e-mail estiver cadastrado.");
    } catch {
      setError("Nao foi possivel concluir a acao. Confira os dados e tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }

  const submitLabel =
    mode === "login" ? "Entrar" : mode === "register" ? "Criar conta" : "Enviar link";

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {mode === "register" ? (
        <label className="block text-sm font-medium text-slate-700">
          Nome
          <input
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-950 outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-blue-100"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Seu nome"
            type="text"
          />
        </label>
      ) : null}
      <label className="block text-sm font-medium text-slate-700">
        E-mail
        <input
          className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-950 outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-blue-100"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="voce@email.com"
          type="email"
          autoComplete="email"
        />
      </label>
      {mode !== "forgot-password" ? (
        <label className="block text-sm font-medium text-slate-700">
          Senha
          <input
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-950 outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-blue-100"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Minimo 6 caracteres"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />
        </label>
      ) : null}
      {error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {message}
        </p>
      ) : null}
      <button
        className="w-full rounded-md bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
        disabled={isLoading}
        type="submit"
      >
        {isLoading ? "Aguarde..." : submitLabel}
      </button>
    </form>
  );
}
