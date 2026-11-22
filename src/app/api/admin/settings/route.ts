import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { name, email, newPassword } = body;

    const updateData: Record<string, any> = {};
    if (typeof name === "string") updateData.name = name.trim() || null;
    if (typeof email === "string" && email.trim()) {
      updateData.email = email.trim().toLowerCase();
    }
    if (typeof newPassword === "string" && newPassword.trim()) {
      if (newPassword.trim().length < 6) {
        return NextResponse.json(
          { error: "Password must be at least 6 characters." },
          { status: 400 },
        );
      }
      updateData.passwordHash = await bcrypt.hash(newPassword.trim(), 12);
    }

    const updated = await prisma.adminUser.update({
      where: { id: session.id },
      data: updateData,
      select: { id: true, email: true, name: true },
    });

    return NextResponse.json({ admin: updated });
  } catch (err) {
    console.error("Update admin settings error:", err);
    return NextResponse.json(
      { error: "Failed to update account settings." },
      { status: 500 },
    );
  }
}