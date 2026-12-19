// Facts only the app's owner knows. Anything left as null shows up on the
// privacy and terms pages as a bright "Needs your details" marker.
export const legal = {
  entity: null as string | null, // the person or company that runs the app
  contactEmail: null as string | null, // where privacy questions go
  jurisdiction: null as string | null, // whose law governs the terms
  lastUpdated: "2026-12-19",
};
