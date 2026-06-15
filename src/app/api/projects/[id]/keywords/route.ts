import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getPlan } from "@/lib/plans";
import { initialPosition } from "@/lib/rank-tracking";

const createKeywordSchema = z.object({
  term: z.string().trim().min(2, "Le mot-clé est requis."),
  targetUrl: z.string().trim().optional(),
  location: z.string().trim().optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project || project.userId !== user.id) {
    return NextResponse.json({ error: "Site introuvable." }, { status: 404 });
  }

  const keywords = await prisma.keyword.findMany({
    where: { projectId: id },
    include: { snapshots: { orderBy: { date: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ keywords });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project || project.userId !== user.id) {
    return NextResponse.json({ error: "Site introuvable." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = createKeywordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Données invalides." },
      { status: 400 }
    );
  }

  const plan = getPlan(user.plan);
  const keywordCount = await prisma.keyword.count({
    where: { project: { userId: user.id } },
  });
  if (keywordCount >= plan.maxKeywords) {
    return NextResponse.json(
      {
        error: `Votre offre ${plan.name} est limitée à ${plan.maxKeywords} mots-clés. Passez à une offre supérieure pour en suivre davantage.`,
      },
      { status: 403 }
    );
  }

  const keyword = await prisma.keyword.create({
    data: {
      projectId: id,
      term: parsed.data.term,
      targetUrl: parsed.data.targetUrl || null,
      location: parsed.data.location || "France",
    },
  });

  const position = initialPosition(keyword.term, project.domain);
  await prisma.rankingSnapshot.create({
    data: { keywordId: keyword.id, position },
  });

  const withSnapshots = await prisma.keyword.findUnique({
    where: { id: keyword.id },
    include: { snapshots: { orderBy: { date: "asc" } } },
  });

  return NextResponse.json({ keyword: withSnapshots }, { status: 201 });
}
