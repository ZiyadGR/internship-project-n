import { initials } from "@/lib/utils";

export default function Avatar({
  name,
  className = "",
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-700 text-xs font-medium text-white ${className}`}
    >
      {initials(name)}
    </span>
  );
}
