import { PrismaClient, User } from "@/app/generated/prisma";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";
import { NextRequest, NextResponse } from "next/server";

const prisma = new PrismaClient();

export async function POST(req: NextRequest, context: { params: Promise<{ slug: string }> }) {
    if (!req.headers.get("user")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = JSON.parse(req.headers.get("user")!);
    if ((user as User).role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { slug } = await context.params;

    if (!slug) {
        return NextResponse.json({ error: "Slug is required" }, { status: 400 });
    }

    try {
        const tenant = await prisma.tenant.update({
            where: { slug },
            data: { 
                plan: "PRO",
                noteLimit: null
            },
        })

        return NextResponse.json({ message: `Tenant ${slug} upgraded successfully`, tenant }, { status: 200 });
    } catch (error) {
        if ((error as PrismaClientKnownRequestError).code === "P2025") {
            return NextResponse.json({ error: "Note not found" }, { status: 404 });
        }
    
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}