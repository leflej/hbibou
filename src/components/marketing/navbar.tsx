import { getCurrentUserId } from "@/lib/auth";
import { NavbarClient } from "./navbar-client";

export async function Navbar() {
  const userId = await getCurrentUserId();
  return <NavbarClient isAuthenticated={Boolean(userId)} />;
}
