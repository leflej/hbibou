import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { PLANS } from "@/lib/plans";
import { formatDate } from "@/lib/utils";
import { SettingsForm } from "./settings-form";

export const metadata = {
  title: "Paramètres — RankFive",
};

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Paramètres</h1>
        <p className="mt-1 text-sm text-slate-500">
          Gérez les informations de votre compte et votre sécurité.
        </p>
      </div>

      <SettingsForm name={user.name} email={user.email} company={user.company} />

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Offre actuelle</p>
            <p className="text-lg font-semibold text-slate-900">{PLANS[user.plan].name}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-500">Membre depuis</p>
            <p className="text-sm font-medium text-slate-900">{formatDate(user.createdAt)}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
