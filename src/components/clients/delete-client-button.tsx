"use client";

import { Trash2 } from "lucide-react";
import { deleteClientRecord } from "@/app/(dashboard)/clients/actions";

type DeleteClientButtonProps = {
  clientId: string;
  clientName: string;
};

export function DeleteClientButton({ clientId, clientName }: DeleteClientButtonProps) {
  return (
    <form
      action={deleteClientRecord}
      onSubmit={(event) => {
        if (!window.confirm(`Tem certeza que deseja excluir o cliente "${clientName}"? Esta acao nao pode ser desfeita.`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={clientId} />
      <button
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
        type="submit"
      >
        <Trash2 size={16} aria-hidden="true" />
        Excluir
      </button>
    </form>
  );
}
