/* Log in and Sign up */

type Mode = "login" | "signup";

type Props = {
  mode: Mode;
  onChange: (mode: Mode) => void;
};

export default function ModeSwitch({ mode, onChange }: Props) {
    const tab = (active: boolean) =>
    "rounded-full px-6 py-2 transition " +
    (active ? "bg-lime text-forest shadow" : "text-gray-500 hover:text-forest");


  return (
    <div className="mx-auto flex w-fit rounded-full bg-gray-200/70 p-1 text-xs font-semibold">
    <button type="button" onClick={() => onChange("login")} className={tab(mode == "login")}>
        Log in
    </button>
    <button type="button" onClick={() => onChange("signup")} className={tab(mode == "signup")}>
        Sign up
    </button>
    </div>
  );
}