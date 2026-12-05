import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET(_req: Request, { params }: { params: Promise<{ size: string }> }) {
  const { size } = await params;
  const px = Math.min(1024, Math.max(48, parseInt(size, 10) || 192));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #047857 0%, #14b8a6 100%)",
          color: "white",
          fontSize: px * 0.55,
          fontWeight: 800,
        }}
      >
        ✈
      </div>
    ),
    { width: px, height: px }
  );
}
