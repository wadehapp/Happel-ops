import { headers } from "next/headers";
import { getIdentity } from "../cursor/identity";

export type ViewerProfile = {
  name: string;
  email: string;
  initials: string;
};

function initialsFrom(name: string, email: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  if (parts.length === 1 && parts[0].length >= 2) return parts[0].slice(0, 2).toUpperCase();
  if (email.trim()) return email.trim().slice(0, 2).toUpperCase();
  return "AC";
}

export async function loadViewerProfile(): Promise<ViewerProfile> {
  const identity = await getIdentity(await headers());
  if (!identity.verified || identity.kind !== "person") {
    return { name: "Account", email: "", initials: "AC" };
  }
  const name = identity.name.trim() || identity.email.trim() || "Account";
  return {
    name,
    email: identity.email.trim(),
    initials: initialsFrom(identity.name, identity.email),
  };
}
