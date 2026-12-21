import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function HomeGate() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  redirect(user ? "/dashboard" : "/login");
  return null;
}

export default function Home() {
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <HomeGate />
    </Suspense>
  );
}
