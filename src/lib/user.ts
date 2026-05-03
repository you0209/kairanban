import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { getAdminClient } from "@/lib/supabase"

export type DbUser = {
  id: string
  line_user_id: string
  household_id: string | null
  is_officer: boolean
  display_name: string | null
}

export async function getCurrentUser(): Promise<DbUser | null> {
  const session = await auth()
  if (!session?.lineUserId) return null

  const supabase = getAdminClient()
  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("line_user_id", session.lineUserId)
    .single()

  return data ?? null
}

export async function requireUser(): Promise<DbUser & { household_id: string }> {
  const session = await auth()
  if (!session) redirect("/login")

  const user = await getCurrentUser()
  if (!user || !user.household_id) redirect("/register")

  return user as DbUser & { household_id: string }
}

export async function requireOfficer(): Promise<DbUser & { household_id: string }> {
  const user = await requireUser()
  if (!user.is_officer) redirect("/")
  return user
}
