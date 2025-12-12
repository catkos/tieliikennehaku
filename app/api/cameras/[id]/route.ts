import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const url = `https://tie.digitraffic.fi/api/weathercam/v1/stations/${id}`;

    const res = await fetch(url, {
      headers: {
        "Digitraffic-User": "catkos/TieliikenneApp 1.0",
        Accept: "application/json",
      },
      next: { revalidate: 300 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Upstream error", status: res.status },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    console.error("[camera details error]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
