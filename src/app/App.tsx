import type { CSSProperties } from "react";
import { RouterProvider } from "react-router";
import { router } from "./routes";
import { ThemeProvider } from "./context/ThemeContext";
import { ThemeAwareWrapper } from "./components/ThemeAwareWrapper";
import { AuthProvider } from "./context/AuthContext";
import { Toaster } from "sonner";

export default function App() {
  return (
    <AuthProvider>
    <ThemeProvider>
      <ThemeAwareWrapper>
        <RouterProvider router={router} />
        <Toaster
          position="bottom-right"
          offset={20}
          mobileOffset={{ bottom: 80, left: 16, right: 16 }}
          /* The app's own toasts bring their card (`ds/ToastCard`). These reach
             the older pages, which still call sonner directly. */
          style={{
            '--normal-bg': 'var(--surface-neutral-default)',
            '--normal-border': 'var(--border-neutral-default)',
            '--normal-text': 'var(--text-default-heading)',
            '--border-radius': '12px',
            fontFamily: 'var(--font-body)',
          } as CSSProperties}
        />
      </ThemeAwareWrapper>
    </ThemeProvider>
    </AuthProvider>
  );
}