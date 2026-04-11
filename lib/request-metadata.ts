import "server-only";

import { userAgent } from "next/server";
import type { NextRequest } from "next/server";

function getIpAddress(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");

  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? null;
  }

  const realIp = request.headers.get("x-real-ip");

  if (realIp) {
    return realIp.trim();
  }

  const forwardedHeader = request.headers.get("forwarded");

  if (!forwardedHeader) {
    return null;
  }

  const match = forwardedHeader.match(/for="?([^;,"]+)"?/i);

  return match?.[1] ?? null;
}

export function getRequestMetadata(request: NextRequest) {
  const metadata = userAgent(request);

  return {
    ipAddress: getIpAddress(request),
    userAgent: request.headers.get("user-agent"),
    browserName: metadata.browser.name ?? null,
    browserVersion: metadata.browser.version ?? null,
    deviceType: metadata.device.type ?? "desktop",
    deviceVendor: metadata.device.vendor ?? null,
    deviceModel: metadata.device.model ?? null,
    osName: metadata.os.name ?? null,
    osVersion: metadata.os.version ?? null,
  };
}
