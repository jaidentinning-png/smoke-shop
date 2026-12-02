import Link from "next/link";
import { AuthForm } from "@/components/Shared/AuthForm";

export default function Page() {
  return (
    <div className="space-y-6 text-white">
      <div>
        <h1 className="text-2xl font-bold">Create an account</h1>
        <p className="mt-1 text-sm text-gray-400">Sign up to shop and track your orders.</p>
      </div>
      <AuthForm mode="sign-up" />
      <p className="text-sm text-gray-400">
        Already have an account? <Link className="text-white underline" href="/sign-in">Sign in</Link>
      </p>
    </div>
  );
}