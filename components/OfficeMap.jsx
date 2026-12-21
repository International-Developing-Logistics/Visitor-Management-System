"use client";

// Map of the office + a "Get directions" button, shown to visitors once
// they've finished pre-registering. The directions link uses Google Maps'
// universal URL, which opens the Google Maps app on phones (or the website
// on desktop) with turn-by-turn navigation to the pin.
export default function OfficeMap({ location }) {
  if (!location) return null;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`;

  return (
    <div style={{ marginTop: 24, textAlign: "left" }}>
      <label style={{ display: "block", marginBottom: 4 }}>How to find us</label>
      <p className="helper-text" style={{ marginTop: 0, marginBottom: 10 }}>
        {location.name}
      </p>
      {location.note && (
        <p className="helper-text" style={{ marginTop: -4, marginBottom: 10 }}>
          {location.note}
        </p>
      )}
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "4 / 3",
          borderRadius: 10,
          overflow: "hidden",
          border: "1px solid var(--line)",
          background: "var(--accent-soft)",
        }}
      >
        <iframe
          src={location.embedUrl}
          title={`Map: ${location.name}`}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
        />
      </div>
      <a
        href={directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-primary"
        style={{ display: "block", textAlign: "center", textDecoration: "none", marginTop: 12 }}
      >
        Get directions
      </a>
    </div>
  );
}
