/* "or" + SSO button */

import { KeyRound } from "lucide-react";

export default function SSOButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white py-3 text-sm font-semibold text-forest transition hover:border-brand hover:text-brand"
    >
      <KeyRound size={16} />
      Continue with company SSO
    </button>
  );
}