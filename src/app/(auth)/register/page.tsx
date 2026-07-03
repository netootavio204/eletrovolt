import Link from "next/link";
import { AuthForm } from "@/components/forms/auth-form";

export default function RegisterPage() {
  return (
    <section className="w-full rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-orange">PintaOS</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-950">Criar conta</h1>
        <p className="mt-2 text-sm text-slate-600">
          Comece a organizar seus orcamentos de pintura.
        </p>
      </div>
      <AuthForm mode="register" />
      <p className="mt-5 text-sm text-slate-600">
        Ja tem conta?{" "}
        <Link className="font-medium text-brand-blue hover:underline" href="/login">
          Entrar
        </Link>
      </p>
    </section>
  );
}
