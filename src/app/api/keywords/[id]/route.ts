import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const { id } = await params;

  const keyword = await prisma.keyword.findUnique({
    where: { id },
    include: { project: true },
  });
  if (!keyword || keyword.project.userId !== user.id) {
    return NextResponse.json({ error: "Mot-clé introuvable." }, { status: 404 });
  }

  await prisma.keyword.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
