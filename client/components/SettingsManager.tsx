"use client";

import { useEffect } from "react";

export default function SettingsManager() {
  useEffect(() => {
    const savedAnimationSetting = localStorage.getItem("disable-animations");

    if (savedAnimationSetting === null) {
      localStorage.setItem("disable-animations", "false");
      document.body.classList.remove("animations-disabled");
    } else if (savedAnimationSetting === "true") {
      document.body.classList.add("animations-disabled");
    } else {
      document.body.classList.remove("animations-disabled");
    }

    const savedThemeSetting = localStorage.getItem("dark-mode");

    if (savedThemeSetting === null) {
      localStorage.setItem("dark-mode", "true");
      document.body.classList.remove("light-theme");
    } else if (savedThemeSetting === "false") {
      document.body.classList.add("light-theme");
    } else {
      document.body.classList.remove("light-theme");
    }

    const savedAnonymousSetting = localStorage.getItem("default-anonymous");

    if (savedAnonymousSetting === null) {
      localStorage.setItem("default-anonymous", "false");
    }
  }, []);

  return null;
}
