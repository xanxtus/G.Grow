import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "hu.gazdagrow.app",
  appName: "GazdaGrow",
  webDir: "out",
  server: { androidScheme: "https" }
};

export default config;
