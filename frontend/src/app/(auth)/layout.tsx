import { LanguageSelect } from "@/components/language";
import { Brand, Theme } from "@/components/ui";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth">
      <div className="auth-scene">
        <Brand />
      </div>
      <div className="auth-main">
        <div className="auth-head">
          <Brand />
          <div className="auth-controls">
            <LanguageSelect />
            <Theme />
          </div>
        </div>
        <div className="auth-body" data-private>
          {children}
        </div>
      </div>
    </main>
  );
}
