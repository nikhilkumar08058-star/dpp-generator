import { ImageResponse } from "next/og";
import { DEFAULT_LOGO_DATA_URL } from "@/lib/defaultLogo";

// Install app ke icon: Study Point logo se sahi size ke PNG bante hain
// (192 / 512 / 512-maskable). Website ka baaki hissa bilkul waisa hi.
export const runtime = "edge";

export function GET(_req: Request, { params }: { params: { size: string } }) {
  const maskable = params.size.endsWith("-maskable");
  const size = params.size.startsWith("512") ? 512 : 192;
  const logo = Math.round(size * (maskable ? 0.68 : 0.88));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={DEFAULT_LOGO_DATA_URL} width={logo} height={logo} alt="" />
      </div>
    ),
    { width: size, height: size },
  );
}
