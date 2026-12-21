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
          position="bottom-center"
          toastOptions={{
            /* The product's own type and black, so the words and UNDO read. */
            style: {
              background: 'var(--surface-neutral-deep)',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 16px',
              fontSize: '14px',
              lineHeight: '20px',
              color: 'var(--text-on-color-heading)',
              fontFamily: 'var(--font-body)',
            },
            actionButtonStyle: {
              background: 'transparent',
              color: 'var(--text-on-color-heading)',
              fontSize: '14px',
              fontWeight: 500,
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
            },
          }}
        />
      </ThemeAwareWrapper>
    </ThemeProvider>
    </AuthProvider>
  );
}