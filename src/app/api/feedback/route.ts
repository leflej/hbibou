import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const feedbackSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(1, "Veuillez décrire votre expérience."),
  email: z.string().trim().email().optional().or(z.literal("")),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Données invalides." },
      { status: 400 }
    );
  }

  const { rating, comment, email } = parsed.data;

  await prisma.feedback.create({
    data: { rating, comment, email: email || null },
  });

  return NextResponse.json({ success: true });
}
