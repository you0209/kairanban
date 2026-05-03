import type { Metadata } from "next";
import "./globals.css";
import { auth, signOut } from "@/auth";

export const metadata: Metadata = {
  title: "デジタル回覧板",
  description: "自治会向けデジタル回覧板",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <html lang="ja">
      <body className="min-h-screen bg-gray-50">
        {session && (
          <header className="bg-green-600 text-white shadow-sm">
            <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
              <a href="/" className="font-bold text-lg">
                デジタル回覧板
              </a>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/login" });
                }}
              >
                <button
                  type="submit"
                  className="text-sm bg-green-700 hover:bg-green-800 px-3 py-1.5 rounded-md"
                >
                  ログアウト
                </button>
              </form>
            </div>
          </header>
        )}
        <main className="max-w-lg mx-auto px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
