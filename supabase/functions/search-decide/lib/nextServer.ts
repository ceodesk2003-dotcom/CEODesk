// Stand-in for Next's `next/server`, so the web's route file runs unchanged
// on Supabase (see scripts/sync-godseye.mjs). The route only uses
// NextResponse.json and new NextResponse(null, init): the standard Response
// does both.

export type NextRequest = Request;
export const NextResponse = Response;
