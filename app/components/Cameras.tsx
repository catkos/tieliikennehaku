import Image from "next/image";
import { CameraFeature } from "../types/types";

interface CamerasProps {
  cameras: CameraFeature[];
}

export default function Cameras({ cameras }: CamerasProps) {
  return (
    <div className="grid gap-6 grid-cols-1 sm:grid-cols-2">
      {cameras.map((cam) => {
        const props = cam.properties;
        const details = cam.details.properties;
        const baseName = details?.names.fi ?? "Tuntematon kamera";

        // Updated time
        const updatedTime = cam?.latestModified
          ? new Date(cam.latestModified)
          : null;

        const time = updatedTime
          ? new Intl.DateTimeFormat("fi-FI", {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
            }).format(updatedTime)
          : "—";

        const camUrl = `https://weathercam.digitraffic.fi/${props.presets[0].id}.jpg`;

        return (
          <div
            key={cam.id}
            className="shadow-md bg-slate-950 text-white rounded flex flex-col"
          >
            <div className="flex flex-col lg:flex-row justify-between p-4">
              <h2 className="text-lg mb-2 font-mono">
                {details?.names?.fi ?? baseName}
              </h2>

              <p className="text-lg font-mono">{time}</p>
            </div>

            <div className="relative w-full aspect-video overflow-hidden rounded-b-md bg-black">
              {camUrl ? (
                <Image
                  src={camUrl}
                  alt={baseName}
                  fill
                  className="scale-110 hover:scale-100 transition-all delay-100 absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <p className="text-sm text-gray-300 flex items-center justify-center h-full">
                  Kamerakuvaa ei löytynyt
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
