import { requireOfficer } from "@/lib/user";
import NewCircularForm from "./_components/NewCircularForm";

export default async function NewCircularPage() {
  await requireOfficer();
  return (
    <div>
      <h1 className="text-xl font-bold text-gray-800 mb-6">回覧板を作成</h1>
      <NewCircularForm />
    </div>
  );
}
