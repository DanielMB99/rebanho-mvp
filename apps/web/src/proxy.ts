import { NextResponse, type NextRequest } from 'next/server';

// Sem cookie de sessão, qualquer página leva ao login. Quem valida a sessão
// de fato é a API; aqui é só para não abrir telas vazias.
export function proxy(request: NextRequest) {
  if (request.cookies.has('agrologix_sessao')) return NextResponse.next();
  return NextResponse.redirect(new URL('/login', request.url));
}

export const config = {
  matcher: ['/((?!api/|_next/|login|.*\\..*).*)'],
};
