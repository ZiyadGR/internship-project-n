import BrandMark from "./BrandMark";

type Props = {
  tone?: "dark" | "light";
  title?: string;
  tagline?: string;
};


export default function Brand({
  tone = "dark",
  title = "Model Marketplace",
  tagline = "OCP",
}: Props) {
  const light = tone === "light";
  return (
    <div className="flex items-center gap-2.5" aria-label={`${title} · ${tagline}`}>
      <BrandMark
        className={`h-8 w-8 ${light ? "text-brand-300" : "text-brand-600"}`}
      />
      <strong
        className={`whitespace-nowrap font-serif text-lg font-bold leading-none tracking-tight sm:text-[1.6rem] ${
          light ? "text-white" : "text-brand-700"
        }`}
      >
        {title}
      </strong>
      <span
        className={`mx-1 hidden h-5 w-px sm:block ${
          light ? "bg-white/25" : "bg-brand-700/25"
        }`}
      />
      <span
        className={`hidden text-sm font-semibold sm:block ${
          light ? "text-brand-100" : "text-brand-700"
        }`}
      >
        {tagline}
      </span>
    </div>
  );
}