import { RouterProvider } from "react-router-dom";
import { router } from "./app/router";
import { Toaster } from "react-hot-toast";

export default function App() {
  return (
    <>
      <Toaster 
        position="top-right" 
        toastOptions={{
          className: 'rounded-xl text-sm font-medium',
          duration: 3000,
        }} 
      />
      <RouterProvider router={router} />
    </>
  );
}