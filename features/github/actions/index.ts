"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/features/auth/actions";
import { DASHBOARD_ROUTES } from "@/features/dashboard/lib/routes";
import { prisma } from "@/lib/db";

export async function disconnectGithubApp() {
  const session = await requireAuth();

  await prisma.githubInstallation.deleteMany({
    where: {
      userId: session.user.id,
    },
  });

  revalidatePath(DASHBOARD_ROUTES.github);
}
