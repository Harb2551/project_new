import { Toaster } from "sonner";

const AppToaster: React.FC = () => (
  <Toaster
    position="bottom-right"
    richColors
    toastOptions={{
      duration: 3000,
      style: {
        background: "#1A1A1A",
        color: "#FFFFFF",
        border: "1px solid #2E2E2E",
      },
    }}
  />
);

export default AppToaster;
