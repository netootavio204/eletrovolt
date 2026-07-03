"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

export function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <button
      className="ui-button-secondary"
      onClick={handleSignOut}
      type="button"
    >
      <LogOut size={16} aria-hidden="true" />
      Sair
    </button>
  );
}
