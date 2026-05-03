"use client";

import { useEffect } from "react";

export default function MarkAsRead({ circularId }: { circularId: string }) {
  useEffect(() => {
    fetch(`/api/circulars/${circularId}/read`, { method: "POST" }).catch(() => {});
  }, [circularId]);

  return null;
}
