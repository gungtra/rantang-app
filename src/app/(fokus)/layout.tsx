/** Full-screen flows without app navigation (onboarding, plan generation, cook mode, PIN). Pages set their own width. */
export default function FocusLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="konten" className="min-h-dvh">
      {children}
    </main>
  );
}
