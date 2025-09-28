import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { PrismaClient, User } from "./app/generated/prisma";

const prisma = new PrismaClient()

export async function middleware(req: NextRequest) {
    let token = req.cookies.get("token");

    if (!token) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let user;
    try {
        user = jwt.verify(token.value, process.env.JWT_SECRET!);
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            return NextResponse.json({ error: "Session expired" }, { status: 401 });
        } else if (error instanceof jwt.JsonWebTokenError) {
            return NextResponse.json({ error: "Invalid token" }, { status: 401 });
        } else {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
    }

    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userExist = await prisma.user.findUnique({
        where: { id: (user as User).id }
    })

    if (!userExist) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (req.nextUrl.pathname.startsWith("/api/notes") && req.method === "POST") {
        const tenant = await prisma.tenant.findUnique({
            where: { id: userExist.tenantId },
            include: {
                _count: {
                    select: { notes: true },
                },
            },
        });
        console.log(tenant)

        if (tenant?.plan == "FREE" && tenant._count.notes >= tenant.noteLimit!) {
            return NextResponse.json({ error: "Note limit reached" }, { status: 403 });
        }
    }

    const response = NextResponse.next();
    response.headers.set("user", JSON.stringify(user));
    return response;
}

export const config = {
    matcher: ["/api/notes", "/api/notes/:path*", "/api/tenants/:slug/upgrade", "/api/logout"],
    runtime: "nodejs",
}