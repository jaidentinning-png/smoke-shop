import Link from "next/link";
import { AuthForm } from "@/components/Shared/AuthForm";

export default function Page() {
  return (
    <div className="space-y-6 text-white">
      <div>
        <h1 className="text-2xl font-bold">Sign in</h1>
        <p className="mt-1 text-sm text-gray-400">Welcome back to Jai&apos;s Vape Shop.</p>
      </div>
      <AuthForm mode="sign-in" />
      <p className="text-sm text-gray-400">
        New here? <Link className="text-white underline" href="/sign-up">Create an account</Link>
      </p>
    </div>
  );
}