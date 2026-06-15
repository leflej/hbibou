import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { runSeoAudit } from "@/lib/seo-audit";
import { getPlan } from "@/lib/plans";
import { ensureUrl } from "@/lib/utils";

const auditSchema = z.object({
  url: z.string().trim().min(3, "L'URL est requise."),
  projectId: z.string().trim().optional(),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = auditSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Données invalides." },
      { status: 400 }
    );
  }

  const targetUrl = ensureUrl(parsed.data.url);

  let project = null;
  if (parsed.data.projectId) {
    project = await prisma.project.findUnique({ where: { id: parsed.data.projectId } });
    if (!project || project.userId !== user.id) {
      return NextResponse.json({ error: "Site introuvable." }, { status: 404 });
    }

    const plan = getPlan(user.plan);
    if (plan.id === "FREE") {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      const auditCount = await prisma.seoAudit.count({
        where: { projectId: project.id, createdAt: { gte: startOfMonth } },
      });
      if (auditCount >= 1) {
        return NextResponse.json(
          {
            error: `Votre offre ${plan.name} est limitée à 1 audit par mois pour ce site. Passez à une offre supérieure pour des audits illimités.`,
          },
          { status: 403 }
        );
      }
    }
  }

  const result = await runSeoAudit(targetUrl);

  let savedAuditId: string | null = null;
  if (project) {
    const savedAudit = await prisma.seoAudit.create({
      data: {
        projectId: project.id,
        url: result.url,
        score: result.score,
        issues: JSON.stringify(result.issues),
      },
    });
    savedAuditId = savedAudit.id;
  }

  return NextResponse.json({ result, auditId: savedAuditId });
}
