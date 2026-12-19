

"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Logout failed. Please try again.");
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      style={{
        backgroundColor: "red",
        color: "white",
        padding: "15px 30px",
        marginTop: "30px",
        borderRadius: "10px",
        fontSize: "18px",
        cursor: "pointer",
        border: "none",
      }}
    >
      LOG OUT
    </button>
  );
}
