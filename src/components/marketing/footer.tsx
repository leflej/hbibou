import Link from "next/link";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-sm text-slate-500">
              La plateforme SEO tout-en-un pour aider les entreprises à
              décrocher les 5 premières places de Google.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">Produit</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li><Link href="/#fonctionnalites" className="hover:text-slate-900">Fonctionnalités</Link></li>
              <li><Link href="/pricing" className="hover:text-slate-900">Tarifs</Link></li>
              <li><Link href="/dashboard/audit" className="hover:text-slate-900">Audit SEO gratuit</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">Entreprise</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li><Link href="/#comment-ca-marche" className="hover:text-slate-900">Comment ça marche</Link></li>
              <li><Link href="/#faq" className="hover:text-slate-900">FAQ</Link></li>
              <li><Link href="/avis" className="hover:text-slate-900">Donnez votre avis</Link></li>
              <li><Link href="/register" className="hover:text-slate-900">Créer un compte</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">Compte</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li><Link href="/login" className="hover:text-slate-900">Connexion</Link></li>
              <li><Link href="/register" className="hover:text-slate-900">Inscription</Link></li>
              <li><Link href="/dashboard/billing" className="hover:text-slate-900">Facturation</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 text-sm text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} RankFive. Tous droits réservés.</p>
          <p>Conçu pour propulser votre référencement naturel.</p>
        </div>
      </div>
    </footer>
  );
}
