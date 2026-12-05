import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: "#f7f1e4",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 6,
        }}
      >
        <div style={{ width: 18, height: 2, background: "#15233b" }} />
        <div style={{ width: 18, height: 2, background: "#15233b" }} />
      </div>
    ),
    { ...size },
  );
}
