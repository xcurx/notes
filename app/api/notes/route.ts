import { PrismaClient, User } from "@/app/generated/prisma";
import { NextRequest, NextResponse } from "next/server";

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
    if (!req.headers.get("user")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const {title, content} = await req.json();
    const user:User = JSON.parse(req.headers.get("user")!);

    if (!title || !content || !user.id) {
        return NextResponse.json({
            error: "Title, content, userId and tenantId are required"
        }, { status: 400   })
    }
 
    try {
        const note = await prisma.note.create({
            data: {
                title,
                content,
                userId: user.id,
                tenantId: user.tenantId,
            }
        })
    
        return NextResponse.json({ note }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function GET(req: NextRequest) {
    if (!req.headers.get("user")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user:User = JSON.parse(req.headers.get("user")!);
 
    try {
        const notes = await prisma.note.findMany({
            where: { tenantId: user.tenantId },
            include: { user: true },
        })
    
        return NextResponse.json({ notes }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}