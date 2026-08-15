import { FeedbackForm } from "./feedback-form";

export const metadata = {
  title: "Donnez votre avis — RankFive",
};

export default function AvisPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-slate-900">
          Comment s&apos;est passée votre expérience ?
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Votre avis nous aide à améliorer nos services.
        </p>
      </div>

      <div className="mt-8">
        <FeedbackForm />
      </div>
    </div>
  );
}
