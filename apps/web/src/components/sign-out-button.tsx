"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth-client";

export function SignOutButton() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function handleSignOut() {
    setPending(true);
    setError(false);
    try {
      const result = await signOut();
      if (result.error) throw new Error("Sign out failed");
      window.location.assign("/login");
    } catch {
      setError(true);
      setPending(false);
    }
  }

  return (
    <>
      <Button variant="outline" onClick={handleSignOut} disabled={pending}>
        {pending ? "Signing out…" : "Sign out"}
      </Button>
      {error && <span role="alert">Could not sign out. Try again.</span>}
    </>
  );
}
