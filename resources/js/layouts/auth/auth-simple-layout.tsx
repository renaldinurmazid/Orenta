import { Link } from "@inertiajs/react";
import { home } from "@/routes";
import type { AuthLayoutProps } from "@/types";

export default function AuthSimpleLayout({
  children,
  title,
}: AuthLayoutProps) {
  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-2">
      <div className="hidden items-center justify-center bg-page lg:flex">
        <Link href={home()}>
          <img
            src="/assets/logo/orenta-logo.svg"
            alt="Orenta"
            className="w-64 xl:w-72"
          />
        </Link>
      </div>

      <div className="flex min-h-svh flex-col items-center justify-center px-6 py-10 sm:px-8">
        <div className="w-full max-w-sm">
          <Link href={home()} className="mb-10 inline-flex lg:hidden">
            <img
              src="/assets/logo/orenta-logo.svg"
              alt="Orenta"
              className="h-10 w-auto"
            />
          </Link>

          <h1 className="mb-8 text-2xl font-semibold tracking-tight">
            {title}
          </h1>
          <div className="[&_[data-slot=button]]:h-11 [&_[data-slot=button]]:rounded-lg [&_[data-slot=input]]:h-11 [&_[data-slot=input]]:rounded-lg [&_[data-slot=input]]:bg-muted/50 [&_[data-slot=input]]:pl-4">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
