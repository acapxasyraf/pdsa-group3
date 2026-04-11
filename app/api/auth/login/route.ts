import { NextResponse } from "next/server";

import { createAdminSession, validateAdminCredentials } from "@/lib/auth";
import { adminLoginSchema } from "@/lib/validators/auth";

export async function POST(request: Request) {
  const formData = await request.formData();
  const parsedPayload = adminLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsedPayload.success) {
    return NextResponse.redirect(new URL("/admin/login?error=Invalid credentials", request.url));
  }

  const isValid = await validateAdminCredentials(
    parsedPayload.data.email,
    parsedPayload.data.password,
  );

  if (!isValid) {
    return NextResponse.redirect(new URL("/admin/login?error=Invalid credentials", request.url));
  }

  await createAdminSession(parsedPayload.data.email);

  return NextResponse.redirect(new URL("/admin", request.url));
}
