import BrandMark from "./BrandMark";

/** OCP logo + "Model Marketplace", the same brand block as on the login page. */
export default function Brand({
  tone = "dark",
  label = "Model Marketplace",
}: {
  tone?: "dark" | "light";
  label?: string;
}) {
  const light = tone === "light";
  return (
    <div className="flex items-center gap-2.5" aria-label={`OCP · ${label}`}>
      <BrandMark
        className={`h-8 w-8 ${light ? "text-brand-300" : "text-brand-600"}`}
      />
      <strong
        className={`font-serif text-[1.6rem] font-bold leading-none tracking-tight ${light ? "text-white" : "text-brand-700"}`}
      >
        OCP
      </strong>
      <span
        className={`mx-1 hidden h-5 w-px sm:block ${light ? "bg-white/25" : "bg-brand-700/25"}`}
      />
      <span
        className={`hidden text-sm font-semibold sm:block ${light ? "text-brand-100" : "text-brand-700"}`}
      >
        {label}
      </span>
    </div>
  );
}
