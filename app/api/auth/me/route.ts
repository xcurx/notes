import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { PrismaClient, User } from "@/app/generated/prisma";

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
    const token = req.cookies.get("token");

    if (!token) {
        return NextResponse.json({ error: "No token found" }, { status: 401 });
    }

    try {
        const decoded = jwt.verify(token.value, process.env.JWT_SECRET!) as User;
        
        const user = await prisma.user.findUnique({
            where: { id: decoded.id }
        });

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 401 });
        }

        const userData = {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            tenantId: user.tenantId,
        };

        return NextResponse.json({ user: userData }, { status: 200 });
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            return NextResponse.json({ error: "Session expired" }, { status: 401 });
        } else if (error instanceof jwt.JsonWebTokenError) {
            return NextResponse.json({ error: "Invalid token" }, { status: 401 });
        } else {
            return NextResponse.json({ error: "Authentication failed" }, { status: 401 });
        }
    }
}