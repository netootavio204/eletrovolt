import Link from "next/link";
import { AuthForm } from "@/components/forms/auth-form";

export default function ForgotPasswordPage() {
  return (
    <section className="w-full rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-orange">PintaOS</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-950">Recuperar senha</h1>
        <p className="mt-2 text-sm text-slate-600">
          Enviaremos um link de recuperacao para seu e-mail.
        </p>
      </div>
      <AuthForm mode="forgot-password" />
      <p className="mt-5 text-sm text-slate-600">
        <Link className="font-medium text-brand-blue hover:underline" href="/login">
          Voltar para login
        </Link>
      </p>
    </section>
  );
}
