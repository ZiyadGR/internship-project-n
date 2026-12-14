/* label + input */


import type { LucideIcon } from "lucide-react";


const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white/80 py-3 pl-10 text-base outline-none transition focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/15 md:text-sm";

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon: LucideIcon;
  delay: number;
  right?: React.ReactNode;
};

export default

function Field({ label, icon: Icon, delay, right, ...props }: FieldProps) {
  return (
    <label
      style={{ animationDelay: `${delay * 70}ms` }}
      className="block animate-fade-up text-xs font-semibold text-gray-700 motion-reduce:animate-none"
    >
      {label}
      <div className="relative mt-1.5">
        <Icon
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input {...props} className={inputClass + (right ? " pr-11" : " pr-3.5")} />
        {right}
      </div>
    </label>
  );
}
