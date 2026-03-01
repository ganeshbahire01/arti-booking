"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function adminLogin(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;
  const redirectTo = (formData.get("redirect") as string) || "/admin";

  const validUsername = process.env.ADMIN_USERNAME || "admin";
  const validPassword = process.env.ADMIN_PASSWORD || "shivaji@123";

  if (username === validUsername && password === validPassword) {
    cookies().set("admin_session", "authenticated", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 24 hours
      path: "/",
    });
    redirect(redirectTo);
  }

  return { success: false, error: "चुकीचे युजरनेम किंवा पासवर्ड (Invalid credentials)" };
}

export async function adminLogout() {
  cookies().delete("admin_session");
  redirect("/admin/login");
}
