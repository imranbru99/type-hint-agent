import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Type Hint, a word between two navy rules on cream";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#f7f1e4",
          color: "#15233b",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
        }}
      >
        <div style={{ width: 320, height: 4, background: "#15233b" }} />
        <div style={{ fontSize: 92, fontFamily: "Georgia", marginTop: 28, display: "flex" }}>Type Hint</div>
        <div style={{ width: 320, height: 4, background: "#15233b", marginTop: 28 }} />
        <div style={{ fontSize: 34, marginTop: 36, display: "flex" }}>Type the stored respelling.</div>
      </div>
    ),
    { ...size },
  );
}
