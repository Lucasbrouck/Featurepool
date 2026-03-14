import "./globals.css";
import NextAuthProvider from "@/components/NextAuthProvider";

export const metadata = {
  title: "FeaturePoll",
  description: "Dê seu feedback sobre o que devemos construir a seguir",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body>
        <NextAuthProvider>
          <div className="container">
            {children}
          </div>
        </NextAuthProvider>
      </body>
    </html>
  );
}
