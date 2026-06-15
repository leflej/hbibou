import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { nextPosition } from "@/lib/rank-tracking";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const { id } = await params;

  const keyword = await prisma.keyword.findUnique({
    where: { id },
    include: {
      project: {
        include: { audits: { orderBy: { createdAt: "desc" }, take: 1 } },
      },
      snapshots: { orderBy: { date: "desc" }, take: 1 },
    },
  });

  if (!keyword || keyword.project.userId !== user.id) {
    return NextResponse.json({ error: "Mot-clé introuvable." }, { status: 404 });
  }

  const currentPosition = keyword.snapshots[0]?.position ?? 50;
  const auditScore = keyword.project.audits[0]?.score ?? null;
  const position = nextPosition(currentPosition, auditScore);

  await prisma.rankingSnapshot.create({
    data: { keywordId: keyword.id, position },
  });

  const updated = await prisma.keyword.findUnique({
    where: { id },
    include: { snapshots: { orderBy: { date: "asc" } } },
  });

  return NextResponse.json({ keyword: updated });
}
