import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { Slide, ToastContainer } from "react-toastify";
import { router } from "./routes/Route"; // ✅ Correct import
import "react-toastify/dist/ReactToastify.css";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import "./index.css";

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={queryClient}>
    {/* Toast Notifications */}
    <ToastContainer
      position="bottom-right"
      autoClose={1500}
      newestOnTop
      closeOnClick
      hideProgressBar
      rtl={false}
      pauseOnFocusLoss={false}
      transition={Slide}
    />

    {/* React Router */}
    <RouterProvider router={router} />

    {/* React Query Devtools */}
    <ReactQueryDevtools initialIsOpen={false} />
  </QueryClientProvider>
);
