import { PrismaClient, User } from "@/app/generated/prisma";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";
import { NextResponse } from "next/server";

const prisma = new PrismaClient();

export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
    if (!req.headers.get("user")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const { id } = await context.params;

    const user:User = JSON.parse(req.headers.get("user")!);

    try {
        const note = await prisma.note.findFirst({
            where: { id, tenantId: user.tenantId },
            include: { user: true },
        });

        if (!note) {
            return NextResponse.json({ error: "Note not found" }, { status: 404 });
        }

        return NextResponse.json({ note }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ message: "Internal Server Error", error }, { status: 500 });
    }
}

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
    if (!req.headers.get("user")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, content } = await req.json();
    const { id } = await context.params;

    if (!title || !content) {
        return NextResponse.json({ error: "Title and content is required" }, { status: 400 });
    }

    const user:User = JSON.parse(req.headers.get("user")!);

    try {
        const note = await prisma.note.update({
            where: { id: id, tenantId: user.tenantId },
            data: { title, content },
            include: { user: true },
        });

        return NextResponse.json({ note }, { status: 200 });
    } catch (error) {
        if ((error as PrismaClientKnownRequestError).code === "P2025") {
            return NextResponse.json({ error: "Note not found" }, { status: 404 });
        }

        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
    if (!req.headers.get("user")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const user:User = JSON.parse(req.headers.get("user")!);

    try {
         const note = await prisma.note.delete({
             where: { id, tenantId: user.tenantId },
             include: { user: true },
         });

         return NextResponse.json({ note }, { status: 200 });
    } catch (error) {
        if ((error as PrismaClientKnownRequestError).code === "P2025") {
            return NextResponse.json({ error: "Note not found" }, { status: 404 });
        }

        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}