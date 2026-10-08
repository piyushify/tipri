"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);

    const { error } = await supabase.auth.signOut();

    if (!error) {
      navigator.serviceWorker?.controller?.postMessage("CLEAR_USER_CACHES");
      router.push("/profile");
      router.refresh();
      return;
    }

    setLoading(false);
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="btn-dark w-full sm:w-auto"
    >
      {loading ? "Signing out…" : "Log out"}
    </button>
  );
}
