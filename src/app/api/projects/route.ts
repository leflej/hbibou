import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getPlan } from "@/lib/plans";
import { normalizeDomain } from "@/lib/utils";

const createProjectSchema = z.object({
  name: z.string().trim().min(2, "Le nom du site est requis."),
  domain: z.string().trim().min(3, "Le domaine est requis."),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const projects = await prisma.project.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { keywords: true, audits: { orderBy: { createdAt: "desc" }, take: 1 } },
  });

  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Données invalides." },
      { status: 400 }
    );
  }

  const plan = getPlan(user.plan);
  const projectCount = await prisma.project.count({ where: { userId: user.id } });
  if (projectCount >= plan.maxProjects) {
    return NextResponse.json(
      {
        error: `Votre offre ${plan.name} est limitée à ${plan.maxProjects} site(s). Passez à une offre supérieure pour en ajouter davantage.`,
      },
      { status: 403 }
    );
  }

  const domain = normalizeDomain(parsed.data.domain);

  const project = await prisma.project.create({
    data: {
      userId: user.id,
      name: parsed.data.name,
      domain,
    },
  });

  return NextResponse.json({ project }, { status: 201 });
}
