"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import "./login.css";
import { Icon } from "./icons";
import LatticeBackground from "./LatticeBackground";
import InfoDialogs, { openDialog } from "./InfoDialogs";
import BrandMark from "../ui/BrandMark";

export default function Login() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const signingUp = mode === "signup";

  function switchMode(next: typeof mode) {
    if (mode === next) return;
    setMode(next);
    setNotice("");
    setShowPassword(false);
    setPassword("");
    setConfirm("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (signingUp && password !== confirm) {
      setNotice("Passwords don’t match. Please re-enter them.");
      return;
    }
    setNotice(
      signingUp
        ? "No account was created. Employee registration isn’t connected in this preview."
        : "No sign-in was attempted. Employee authentication isn’t connected in this preview.",
    );
  }

  return (
    <div className="portal">
      <LatticeBackground />
      <div className="column">
        <header className="site-header">
          <div className="brand" aria-label="OCP · Model Marketplace">
            <BrandMark className="brand-mark" />
            <div className="brand-wordmark">
              <strong>OCP</strong>
            </div>
            <span className="brand-divider" />
            <span className="brand-portal">Model Marketplace</span>
          </div>
          <button
            className="help-link"
            type="button"
            onClick={() => openDialog("help")}
          >
            <Icon name="help" /> <span>Need help?</span>
          </button>
        </header>
        <main className="portal-main">
          <section className="access" aria-labelledby="access-title">
            <div className="access-inner card">
              <h2 key={"h" + mode} className="swap" id="access-title">
                {signingUp ? "Create your account." : "Welcome back."}
              </h2>
              <p key={"p" + mode} className="access-description swap swap-2">
                {signingUp
                  ? "Get started with your work email."
                  : "Sign in to the Model Marketplace."}
              </p>

              <div
                className="mode-switch"
                role="group"
                aria-label="Access mode"
              >
                <button
                  type="button"
                  aria-pressed={!signingUp}
                  onClick={() => switchMode("signin")}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  aria-pressed={signingUp}
                  onClick={() => switchMode("signup")}
                >
                  Sign up
                </button>
              </div>

              <button
                className="sso"
                type="button"
                onClick={() => openDialog("sso")}
              >
                <span className="sso-icon">
                  <Icon name="building" size={18} />
                </span>
                <span>Continue with Company SSO</span>
                <Icon name="arrow" size={17} />
              </button>
              <div className="separator">
                <span /> or use your work email <span />
              </div>

              <form onSubmit={submit}>
                {signingUp && (
                  <label
                    className="field slide-in"
                    style={{ animationDelay: "0s" }}
                  >
                    Full name
                    <span className="input-wrap">
                      <Icon name="user" />
                      <input
                        name="name"
                        placeholder="Your full name"
                        autoComplete="name"
                        required
                      />
                    </span>
                  </label>
                )}
                <label
                  key={"email" + mode}
                  className="field slide-in"
                  style={{ animationDelay: signingUp ? ".07s" : "0s" }}
                >
                  Work email
                  <span className="input-wrap">
                    <Icon name="mail" />
                    <input
                      type="email"
                      name="email"
                      placeholder="name@gmail.com"
                      autoComplete="username"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                    />
                  </span>
                </label>
                <div className={signingUp ? "pw-grid" : undefined}>
                  {signingUp && (
                    <label className="field slide-in" style={{ animationDelay: ".1s" }}>
                      Department / site
                      <span className="input-wrap">
                        <Icon name="building" />
                        <input
                          name="department"
                          placeholder="e.g. Digital Manufacturing"
                          autoComplete="organization"
                          required
                        />
                      </span>
                    </label>
                  )}
                  <div
                    key={"pw" + mode}
                    className="password-field slide-in"
                    style={{ animationDelay: signingUp ? ".14s" : ".07s" }}
                  >
                    <div className="field-head">
                      <label htmlFor="password">Password</label>
                    </div>
                    <div className="input-wrap">
                      <Icon name="lock" />
                      <input
                        key={mode}
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        placeholder={
                          signingUp
                            ? "At least 8 characters"
                            : "Enter your password"
                        }
                        autoComplete={
                          signingUp ? "new-password" : "current-password"
                        }
                        minLength={signingUp ? 8 : undefined}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                      />
                      <button
                        className="password-toggle"
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        <Icon
                          name={showPassword ? "eyeOff" : "eye"}
                          size={18}
                        />
                      </button>
                    </div>
                    {!signingUp && (
                      <div className="forgot-row">
                        <button
                          className="text-button"
                          type="button"
                          onClick={() => openDialog("help")}
                        >
                          Forgot password?
                        </button>
                      </div>
                    )}
                  </div>
                  {signingUp && (
                    <label
                      className="field slide-in"
                      style={{ animationDelay: ".21s" }}
                    >
                      Verify password
                      <span className="input-wrap">
                        <Icon name="lock" />
                        <input
                          name="confirm"
                          type={showPassword ? "text" : "password"}
                          placeholder="Re-enter your password"
                          autoComplete="new-password"
                          value={confirm}
                          onChange={(event) => setConfirm(event.target.value)}
                          aria-invalid={confirm !== "" && confirm !== password}
                          required
                        />
                      </span>
                      {confirm !== "" && confirm !== password && (
                        <span className="field-error" role="alert">
                          Passwords don’t match.
                        </span>
                      )}
                    </label>
                  )}
                </div>
                <button className="submit" type="submit">
                  {signingUp ? "Create account" : "Sign in"}
                  <Icon name="arrow" size={18} />
                </button>
                {notice && (
                  <p className="notice" role="status">
                    {notice}
                  </p>
                )}
              </form>
              {/* <div className="employee-note">
                <Icon name="shield" size={15} /> For authorized OCP employees
                only.
              </div> */}
            </div>
          </section>
        </main>
        <footer className="site-footer">
          <span>© {new Date().getFullYear()} group OCP, Digital Manufacturing. All rights reserved.</span>
        </footer>
      </div>
      <InfoDialogs />
    </div>
  );
}
