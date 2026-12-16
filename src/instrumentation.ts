import type { Instrumentation } from "next";

// Free error monitoring (instead of a paid service): every server error is saved and alerts are emailed.
export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { logServerError } = await import("@/lib/errorLog");
  await logServerError(err, request.path, { routePath: context.routePath, routeType: context.routeType });
};
