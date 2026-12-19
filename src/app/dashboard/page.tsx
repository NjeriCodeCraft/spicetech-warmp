

import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "./logout-button";

async function DashboardContent() {
  // Wait for a real request before checking the user's session.
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center">
      <h1 className="text-3xl font-bold">
        Welcome to your Dashboard!
      </h1>

      <p className="mt-4">
        You are logged in as: {user.email}
      </p>

      <p className="mt-2">
        Your account is successfully authenticated.
      </p>

      <LogoutButton />
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<p>Loading your dashboard...</p>}>
      <DashboardContent />
    </Suspense>
  );
}
