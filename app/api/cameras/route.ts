import { CameraFeature } from "@/app/types/types";

// Fetch latest lastModified date
async function fetchLatestHistory(stationId: string) {
  try {
    const res = await fetch(
      `https://tie.digitraffic.fi/api/weathercam/v1/stations/${stationId}/history`
    );
    if (!res.ok) return { latestModified: null };
    const data = await res.json();
    const history = data.presets?.[0]?.history || [];
    if (history.length === 0) return { latestModified: null };

    const latest = history.reduce((prev: any, curr: any) =>
      new Date(curr.lastModified) > new Date(prev.lastModified) ? curr : prev
    );

    return {
      latestModified: latest.lastModified,
    };
  } catch (err) {
    console.error("Error fetching history for station", stationId, err);
    return { latestModified: null };
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const city = url.searchParams.get("city")?.toLowerCase();

  // Fetch all station base data
  const res = await fetch(
    "https://tie.digitraffic.fi/api/weathercam/v1/stations",
    { next: { revalidate: 300 } }
  );
  const data = await res.json();
  const features: CameraFeature[] = data.features || [];

  // Filter by city if provided
  const filtered = city
    ? features.filter(
        (cam) =>
          cam.properties.municipality?.toLowerCase().includes(city) ||
          cam.properties.name.toLowerCase().includes(city)
      )
    : features;

  // Fetch latest history for each camera
  const detailedList = await Promise.all(
    filtered.map(async (cam) => {
      // Fetch full details
      const detailsRes = await fetch(
        `https://tie.digitraffic.fi/api/weathercam/v1/stations/${cam.id}`,
        {
          headers: {
            "Digitraffic-User": "catkos/TieliikenneApp",
          },
          next: { revalidate: 300 },
        }
      );
      const details = detailsRes.ok ? await detailsRes.json() : null;

      // Fetch latest image timestamp
      const { latestModified } = await fetchLatestHistory(cam.id);

      return {
        ...cam,
        details,
        latestModified,
      };
    })
  );

  return Response.json({ cameras: detailedList });
}
