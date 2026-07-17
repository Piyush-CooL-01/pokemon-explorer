import { Provider } from "react-redux";
import { store } from "@/app/store";
import { RouterProvider } from "react-router-dom";
import { router } from "./router";
import { Toaster } from "sonner";
import { Suspense } from "react";
import PageLoader from "@/components/layouts/PageLoader";
import ThemeProvider from "@/components/layouts/ThemeProvider";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <Suspense fallback={<PageLoader />}>
          <RouterProvider router={router} />

          <Analytics />
          <SpeedInsights />
        </Suspense>
        <Toaster
          position="bottom-right"
          richColors
          closeButton
          toastOptions={{
            className: "font-sans",
          }}
        />
      </ThemeProvider>
    </Provider>
  );
}

export default App;
