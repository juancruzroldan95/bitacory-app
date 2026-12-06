import { Outlet } from "react-router";
import GuestGuard from "@/components/guards/GuestGuard";

export const AuthLayout = () => {
  return (
    <GuestGuard>
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="w-full max-w-md px-6 py-12">
          <Outlet />
        </div>
      </div>
    </GuestGuard>
  );
};

export default AuthLayout;
