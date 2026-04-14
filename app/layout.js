import "./globals.css";
import Providers from "./providers";

export const metadata = {
  title: "HRMS Frontend",
  description: "Modern HRMS UI using Next.js and Tailwind CSS",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
