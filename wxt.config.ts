import { defineConfig } from "wxt";
import tailwind from "@tailwindcss/vite";
const icons = {
  16: "icon16.png",
  32: "icon32.png",
  48: "icon48.png",
  128: "icon.png",
};
export default defineConfig({
  vite: () => ({ plugins: [tailwind()] }),
  hooks: {
    "build:manifestGenerated"(wxt, manifest) {
      if (wxt.config.browser === "firefox") {
        manifest.browser_specific_settings = {
          gecko: {
            id: "dikrcursor@dikrcursor.local",
            strict_min_version: "140.0",
          },
        };
      }
      if (manifest.options_ui) manifest.options_ui.open_in_tab = true;
    },
  },
  manifest: {
    icons,
    action: { default_icon: icons },
    name: "DikrCursor",
    description:
      "Offline multilingual cursor reminders, prayer times and daily ayah.",
    host_permissions: ["http://*/*", "https://*/*"],
    commands: {
      "toggle-pause": {
        suggested_key: { default: "Alt+Shift+D" },
        description: "Pause or resume DikrCursor",
      },
      dismiss: {
        suggested_key: { default: "Alt+Shift+H" },
        description: "Hide the current reminder",
      },
      "show-now": {
        suggested_key: { default: "Alt+Shift+Y" },
        description: "Show a reminder now",
      },
    },
    permissions: ["scripting", "storage", "alarms", "notifications"],
    options_ui: { page: "options.html", open_in_tab: true },
  },
});
