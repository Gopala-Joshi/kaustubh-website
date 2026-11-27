import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#1c1b19",
          color: "#f5f1e8",
          fontFamily: "Georgia, serif",
          fontSize: 16,
          fontWeight: 600,
          letterSpacing: "-0.03em",
        }}
      >
        KC.
      </div>
    ),
    { ...size },
  );
}