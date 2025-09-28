import { NextRequest, NextResponse } from "next/server";

export function POST(req: NextRequest) {
    if (!req.headers.get("user")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const response = NextResponse.json({ message: "Logged out successfully" }, { status: 200 });
    response.cookies.set("token", "", { httpOnly: true, path: "/", expires: new Date(0) });
    return response;
}