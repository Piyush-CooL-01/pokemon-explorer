import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import { ErrorState } from "@/components/shared/ErrorState";

/**
 * Router-level error boundary. Any error thrown while rendering or loading a
 * route bubbles up to here instead of white-screening the whole app. We reload
 * the current URL to retry, which re-runs the failed render/data fetch.
 */
function RouteError() {
  const error = useRouteError();

  let message = "An unexpected error occurred. Please try again.";
  if (isRouteErrorResponse(error)) {
    message = `${error.status} ${error.statusText}`;
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <ErrorState
      title="Something went wrong"
      message={message}
      onRetry={() => window.location.reload()}
    />
  );
}

export default RouteError;
