"use client";

import { useEffect } from "react";
import { checkAuthAndRedirect } from "@/lib/auth";

export default function AuthRedirect() {
  useEffect(() => {
    checkAuthAndRedirect();
  }, []);

  return null;
}
