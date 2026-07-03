import { Phone, Mail, MapPin } from "lucide-react";
import { ClientForm } from "@/components/forms/client-form";
import { DeleteClientButton } from "@/components/clients/delete-client-button";
import { updateClientRecord } from "@/app/(dashboard)/clients/actions";
import type { Client } from "@/types/client";

type ClientsListProps = {
  clients: Client[];
};

function formatAddress(client: Client) {
  return [client.address, client.city, client.state].filter(Boolean).join(", ");
}

export function ClientsList({ clients }: ClientsListProps) {
  if (clients.length === 0) {
    return (
      <div className="ui-empty">
        <h2 className="text-base font-semibold text-slate-950">Nenhum cliente encontrado</h2>
        <p className="mt-2 text-sm text-slate-600">
          Cadastre o primeiro cliente para usar em orcamentos nas proximas fases.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {clients.map((client) => (
        <article
          className="ui-card"
          key={client.id}
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <h2 className="break-words text-lg font-semibold text-slate-950">{client.name}</h2>
              <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                {client.phone ? (
                  <span className="inline-flex items-center gap-2">
                    <Phone size={16} aria-hidden="true" />
                    <span className="break-all">{client.phone}</span>
                  </span>
                ) : null}
                {client.email ? (
                  <span className="inline-flex items-center gap-2 break-all">
                    <Mail size={16} aria-hidden="true" />
                    {client.email}
                  </span>
                ) : null}
                {formatAddress(client) ? (
                  <span className="inline-flex items-center gap-2 sm:col-span-2">
                    <MapPin size={16} aria-hidden="true" />
                    {formatAddress(client)}
                  </span>
                ) : null}
              </div>
              {client.notes ? (
                <p className="mt-3 rounded-md bg-slate-50 p-3 text-sm text-slate-600">
                  {client.notes}
                </p>
              ) : null}
            </div>
            <div className="flex shrink-0 gap-2">
              <DeleteClientButton clientId={client.id} clientName={client.name} />
            </div>
          </div>
          <details className="mt-4">
            <summary className="cursor-pointer rounded-md py-2 text-sm font-semibold text-brand-blue hover:text-blue-700">
              Editar dados do cliente
            </summary>
            <div className="mt-4 border-t border-slate-200 pt-4">
              <ClientForm action={updateClientRecord} client={client} submitLabel="Salvar alteracoes" />
            </div>
          </details>
        </article>
      ))}
    </div>
  );
}
