import { input } from "../ui/styles";

export default function SearchInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <input
      className={`${input} !w-64`}
      placeholder="Rechercher…"
      aria-label="Rechercher"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
