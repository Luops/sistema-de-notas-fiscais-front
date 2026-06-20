import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
    console.log("🔵 Middleware executado:", request.nextUrl.pathname);

    const token = request.cookies.get("token")?.value;

    // Permitir acesso ao dashboard se tiver token no localStorage
    // (mas cookies não funcionam aqui, então remova essa verificação)

    return NextResponse.next();
}

export const config = {
    matcher: ["/dashboard/:path*"],
};