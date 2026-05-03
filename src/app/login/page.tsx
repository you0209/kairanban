import { signIn } from "@/auth";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center -mt-6">
      <div className="bg-white rounded-xl shadow p-8 w-full max-w-sm text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">デジタル回覧板</h1>
        <p className="text-gray-500 text-sm mb-8">自治会の回覧板をデジタルで</p>
        <form
          action={async () => {
            "use server";
            await signIn("line", { redirectTo: "/" });
          }}
        >
          <button
            type="submit"
            className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg"
          >
            LINEでログイン
          </button>
        </form>
      </div>
    </div>
  );
}
