import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { createSessionToken, getSessionCookieName, getSessionCookieOptions, verifySessionToken } from "@/lib/session";

export async function validateAdminCredentials(email: string, password: string) {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error("Admin credentials are not configured.");
  }

  return email === adminEmail && password === adminPassword;
}

export async function createAdminSession(email: string) {
  const token = await createSessionToken({ email });
  const cookieStore = await cookies();

  cookieStore.set(getSessionCookieName(), token, getSessionCookieOptions());
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(getSessionCookieName());
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName())?.value;

  if (!token) {
    return null;
  }

  try {
    return await verifySessionToken(token);
  } catch {
    return null;
  }
}

export async function requireAdminSession() {
  const session = await getAdminSession();

  if (!session) {
    redirect("/admin/login");
  }

  return session;
}
