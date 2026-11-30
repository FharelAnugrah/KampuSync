import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser, getHomePathForRole } from "@/lib/auth/current-user";
import { LoginForm } from "@/components/auth/login-form";
export const metadata = {
    title: "Masuk",
};
export default async function LoginPage() {
    const user = await getCurrentUser();
    if (user) {
        redirect(getHomePathForRole(user.role));
    }
    return (<main className="flex min-h-screen flex-col items-center justify-center bg-[#F6F8FB] px-4 py-10">
      <div className="mb-4 w-full max-w-md">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 text-sm font-medium text-[#475569] shadow-2xs transition-[color,border-color,background-color] duration-150 hover:border-[#CBD5E1] hover:bg-[#F8FAFC] hover:text-[#172033]">
          <ArrowLeft className="h-4 w-4 text-primary" aria-hidden="true" />
          Kembali ke Beranda
        </Link>
      </div>
      <LoginForm />
      <p className="mt-6 text-center text-xs text-[#64748B]">
        Kampusync Academic Portal &copy; {new Date().getFullYear()}
      </p>
    </main>);
}
