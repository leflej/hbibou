import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RegisterForm } from "./register-form";

export const metadata = {
  title: "Créer un compte — RankFive",
};

export default function RegisterPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Créer votre compte gratuit</CardTitle>
        <CardDescription>
          Aucune carte bancaire requise. Lancez votre premier audit SEO en moins de 2 minutes.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <RegisterForm />
        <p className="mt-6 text-center text-sm text-slate-500">
          Déjà inscrit ?{" "}
          <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-700">
            Connectez-vous
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
