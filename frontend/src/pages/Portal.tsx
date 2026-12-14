
  "use client";

  import "./portal.css";
  import { useState } from "react";
  import Field from "../components/Field";
  import ModeSwitch from "../components/ModeSwitch";
  import SsoButton from "../components/SsoButton";
  import Footer from "../components/Footer";
  import { useNavigate } from "react-router";

  import {
    Eye,
    EyeOff,
    User,
    Mail,
    Lock,
    ArrowRight
  } from "lucide-react";

  export default function Portal() {
    const [mode, setMode] = useState<"login" | "signup">("login");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showVerify, setShowVerify] = useState(false);
    const [error, setError] = useState("");

    const isLogin = mode === "login";
    const navigate = useNavigate();

    const d = (i: number) => ({
      animationDelay: `${i * 70}ms`
    });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = e.currentTarget;
    const data = new FormData(form);
    const payload = Object.fromEntries(data);

    if (!isLogin && payload.password !== payload.password_verify) {
      setError("Passwords do not match.");
      return;
    }

    if (!isLogin && String(payload.password).length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    const { password_verify, ...signupPayload } = payload;

    setError("");
    setLoading(true);

    const API = "http://localhost:8000/api/users";

    try {
      if (!isLogin) {
        const res = await fetch(`${API}/signup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(signupPayload),
        });

        if (!res.ok) {
          const body = await res.json();
          const msg = Array.isArray(body.detail)
            ? body.detail[0].msg
            : body.detail;
          throw new Error(msg ?? "Sign up failed");
        }

        form.reset();
        setShowPassword(false);
        setShowVerify(false);
        setMode("login");
        return;
      }

      const res = await fetch(`${API}/token`, {
        method: "POST",
        body: new URLSearchParams({
          username: String(payload.email),
          password: String(payload.password),
        }),
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(
          typeof body.detail === "string" ? body.detail : "Login failed",
        );
      }

      const { access_token } = await res.json();
      localStorage.setItem("token", access_token);
      navigate("/accueil");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }
  
  function handleModeChange(newMode: "login" | "signup") {
    setMode(newMode);
    setShowPassword(false);
    setShowVerify(false);
    setError("");
  }

  function handleSSO() {}

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden p-3 md:p-5">

      {/* BACKGROUND */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -inset-[10%] bg-gradient-to-r from-[#2e7d32] via-[#ffffff] to-[#2e7d32]" />
      </div>

      {/* MAIN CARD */}
      <div className="relative z-10 mx-auto grid w-full max-w-md overflow-hidden rounded-3xl shadow-2xl">

        <div className="relative z-20 flex flex-col overflow-y-auto rounded-3xl bg-white p-6 md:p-8">

          <header className="flex h-20 items-center justify-center">
            <span className="brand-font text-4xl tracking-tight">
              Model Marketplace
            </span>
          </header>

          <div className="flex flex-1 items-center justify-center py-4">

            <form
              className="w-full max-w-sm"
              onSubmit={handleSubmit}
              autoComplete="on"
            >

              <ModeSwitch
                mode={mode}
                onChange={handleModeChange}
              />

              <div key={mode} className="mt-5">

                <h1
                  style={d(0)}
                  className="animate-fade-up text-center text-3xl font-bold tracking-tight text-forest motion-reduce:animate-none"
                >
                  {isLogin ? "Welcome back" : "Create your account"}
                </h1>

                <p
                  style={d(1)}
                  className="mt-2 animate-fade-up text-center text-sm text-gray-500 motion-reduce:animate-none"
                >
                  {isLogin
                    ? "Log in with your company account."
                    : "Get started with your company details."}
                </p>

                {error && (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-center text-xs text-red-600"
                  >
                    {error}
                  </p>
                )}

                <div className="mt-5 space-y-3">

                  {/* FULL NAME */}
                  {!isLogin && (
                    <Field
                      label="Full name"
                      icon={User}
                      delay={2}
                      type="text"
                      name="fullname"
                      placeholder="Full name"
                      autoComplete="name"
                      required
                    />
                  )}

                  {/* EMAIL */}
                  <Field
                    label="Email address"
                    icon={Mail}
                    delay={3}
                    type="email"
                    name="email"
                    placeholder="Email address"
                    autoComplete="email"
                    required
                  />

                  {/* PASSWORD */}
                  <Field
                    label="Password"
                    icon={Lock}
                    delay={4}
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder={isLogin ? "Password" : "Create password"}
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    data-lpignore="true"
                    data-1p-ignore="true"
                    required
                    right={
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-brand"
                      >
                        {showPassword
                          ? <EyeOff size={16} />
                          : <Eye size={16} />}
                      </button>
                    }
                  />

                  {/* VERIFY PASSWORD */}
                  {!isLogin && (
                    <Field
                      label="Verify Password"
                      icon={Lock}
                      delay={5}
                      type={showVerify ? "text" : "password"}
                      name="password_verify"
                      placeholder="Type your password again"
                      autoComplete="new-password"
                      data-lpignore="true"
                      data-1p-ignore="true"
                      required
                      right={
                        <button
                          type="button"
                          onClick={() => setShowVerify(!showVerify)}
                          aria-label={showVerify ? "Hide password" : "Show password"}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-brand"
                        >
                          {showVerify
                            ? <EyeOff size={16} />
                            : <Eye size={16} />}
                        </button>
                      }
                    />
                  )}

                  {/* FORGOT PASSWORD */}
                  {isLogin && (
                    <div className="-mt-1 text-right text-xs">
                      <a
                        href="/forgot-password"
                        className="font-semibold text-brand hover:underline"
                      >
                        Forgot password?
                      </a>
                    </div>
                  )}

                  {/* SUBMIT */}
                  <button
                    type="submit"
                    style={d(6)}
                    disabled={loading}
                    className="group flex w-full animate-fade-up items-center justify-center gap-2 rounded-xl bg-forest py-3.5 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-brand hover:shadow-lg active:translate-y-0 motion-reduce:animate-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-60"
                  >
                    {loading
                      ? "Please wait..."
                      : isLogin
                        ? "Log in"
                        : "Sign up"}

                    <ArrowRight
                      size={15}
                      className="transition group-hover:translate-x-1"
                    />
                  </button>

                  {/* SSO */}
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <span className="h-px flex-1 bg-gray-200" />
                    or
                    <span className="h-px flex-1 bg-gray-200" />
                  </div>

                  <SsoButton onClick={handleSSO} />

                </div>
              </div>
            </form>
          </div>

          <Footer />

        </div>
      </div>
    </main>
  );
}
