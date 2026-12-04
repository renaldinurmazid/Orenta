import { usePage } from "@inertiajs/react";

export default function AppLogo() {
  const { name } = usePage().props;

  return (
    <>
      <img
        src="/assets/logo/orenta-logo.svg"
        alt={name}
        className="h-10 w-auto group-data-[collapsible=icon]:hidden"
      />
      <img
        src="/assets/logo/orenta-app-icon.svg"
        alt={name}
        className="hidden size-8 rounded-md group-data-[collapsible=icon]:block"
      />
    </>
  );
}
