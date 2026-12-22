import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell, LoginForm } from "@/features/admin-leads";
import { adminAccess } from "@/server/admin/guard";

export const metadata: Metadata = { title: "Sign in" };

export default async function AdminLoginPage({ searchParams }: PageProps<"/admin/login">) {
  const access = await adminAccess();
  if (access === "disabled") notFound();
  const { error } = await searchParams;

  return (
    <AdminShell signedIn={access === "ok"}>
      {access === "ok" ? (
        <p className="text-center">
          You are signed in.{" "}
          <Link href="/admin" className="font-semibold text-green underline underline-offset-4">
            Open leads
          </Link>
        </p>
      ) : (
        <LoginForm error={typeof error === "string" ? error : undefined} />
      )}
    </AdminShell>
  );
}
