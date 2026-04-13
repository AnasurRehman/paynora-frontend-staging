import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  MainLayout,
  Navbar,
  NotificationModal,
  Sidebar,
} from "@/components";
import React, { Suspense, useEffect, useMemo, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/api/store";
import { toggleSidebar } from "@/api/CommonSlice";
import { useMediaQuery } from "@/helper";

import { cn } from "@/lib/utils";
import { CircleX, ServerCrash, ShieldAlert } from "lucide-react";
import { logout, setErrorObject } from "@/api/AuthSlice";
import {
  AppDashboard,
  AppSuppliers,
  AppProducts,
  AppPurchaseOrders,
  AppSupplierDetail,
  AppAccounts,
  AppCreateSale,
  AppCustomers,
  AppCustomerDetail,
  AppBranches,
  AppBranchDetail,
  AppAccountDetail,
  AppBrand,
  AppCategory,
} from "@/features";

const LogoutWarningDialog: React.FC<{
  open: boolean;
  countdown: number;
  onConfirm: () => void;
}> = ({ open, countdown, onConfirm }) => {
  return (
    <Dialog open={open}>
      <DialogContent
        className={cn("sm:max-w-[425px] border-0 focus:outline-none")}
      >
        <div className="text-center">
          <DialogHeader
            className={cn(
              "m-auto flex h-12 w-12 items-center justify-center rounded-md border border-neutral-600/50",
            )}
          >
            <ServerCrash size={20} className="text-red-500 " />
          </DialogHeader>
          <DialogTitle
            className={cn(
              "my-4 text-center text-xl font-bold text-primary-800",
            )}
          >
            Server Unavailable
          </DialogTitle>
          <DialogDescription
            className={cn(
              "my-4 text-center text-base font-semibold text-primary-300",
            )}
          >
            We are unable to connect to the server. You will be logged out in{" "}
            {countdown} second
            {countdown !== 1 ? "s" : ""}.
          </DialogDescription>
          <div className="flex items-center justify-center gap-4">
            <Button
              variant={"addItem"}
              className={cn("px-10 py-2.5 font-semibold")}
              onClick={onConfirm}
            >
              Logout Now
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const PrivateRoutes: React.FC = () => {
  const location = useLocation();
  const routerNavigate = useNavigate();
  const dispatch = useDispatch();
  const sidebarOpen = useSelector((state: RootState) => state.common.isOpen);
  const isMobileDevice = useMediaQuery("(max-width: 992px)");

  const accessToken = useSelector(
    (state: RootState) => state?.auth?.userData?.["im-accessToken"],
  );
  const [isSessionExpired, setIsSessionExpired] = useState<boolean>(false);
  const errObj = useSelector((state: RootState) => state.auth.error);
  const tokenExpiry = useSelector((state: RootState) => state.auth.tokenExpiry);
  const maxRetries = 5;
  const [retryCount, setRetryCount] = useState(() => {
    const retryData = JSON.parse(localStorage.getItem("retryData") || "{}");
    if (retryData.timestamp && Date.now() - retryData.timestamp > 60000) {
      return 0;
    }
    return Number(retryData.count || 0);
  });
  const [showLogoutWarning, setShowLogoutWarning] = useState(false);
  const [countdown, setCountdown] = useState(10);
  const [lastError, setLastError] = useState<string | null>(null);

  if (!accessToken) {
    return <Navigate to="/sign-in" state={{ from: location }} replace />;
  }

  useEffect(() => {
    localStorage.setItem(
      "retryData",
      JSON.stringify({ count: retryCount, timestamp: Date.now() }),
    );
  }, [retryCount]);

  useEffect(() => {
    const isMobile = window.matchMedia("(max-width: 992px)").matches;
    if (isMobile) dispatch(toggleSidebar(false));
  }, [location]);

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem("im-accessToken");
    localStorage.removeItem("retryData");
    routerNavigate("/sign-in");
    window.location.reload();
  };

  useEffect(() => {
    if (tokenExpiry || isSessionExpired) {
      handleLogout();
    }
  }, [tokenExpiry, isSessionExpired]);

  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (showLogoutWarning) {
      setCountdown(10);
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer!);
            handleLogout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [showLogoutWarning]);

  useEffect(() => {
    if (
      errObj &&
      Number(errObj.status) >= 500 &&
      Number(errObj.status) < 600 &&
      errObj.message !== lastError &&
      !showLogoutWarning
    ) {
      setLastError(errObj.message);
      // setRetryCount((prev) => {
      //   const newCount = prev + 1;
      if (retryCount >= maxRetries) {
        setShowLogoutWarning(true);
        //   }
        //   return newCount;
        // });
      }
    }
  }, [errObj, lastError, showLogoutWarning]);

  const appRoutes = useMemo(
    () => [
      {
        path: "dashboard",
        component: <AppDashboard />,
      },
      {
        path: "suppliers/*",
        component: <AppSuppliers />,
      },
      {
        path: "suppliers/detail/:SupplierID",
        component: <AppSupplierDetail />,
      },
      {
        path: "products/*",
        component: <AppProducts />,
      },
      {
        path: "purchase-orders/*",
        component: <AppPurchaseOrders />,
      },
      {
        path: "accounts/*",
        component: <AppAccounts />,
      },
      {
        path: "accounts/detail/:AccountID",
        component: <AppAccountDetail />,
      },
      {
        path: "customers/",
        component: <AppCustomers />,
      },
      {
        path: "customers/detail/:CustomerID",
        component: <AppCustomerDetail />,
      },
      {
        path: "create-sale",
        component: <AppCreateSale />,
      },
      {
        path: "branches/*",
        component: <AppBranches />,
      },
      {
        path: "branches/detail/:BranchID",
        component: <AppBranchDetail />,
      },
      {
        path: "brand/*",
        component: <AppBrand />,
      },
      {
        path: "category/*",
        component: <AppCategory />,
      },
    ],
    [],
  );

  const errorModal = useMemo(() => {
    console.log("🚀 ~ PrivateRoutes ~ errObj:", errObj);
    if (
      !errObj ||
      Number(errObj.status) < 500 ||
      Number(errObj.status) >= 600 ||
      showLogoutWarning
    ) {
      return null;
    }
    return (
      <NotificationModal
        dialogClassName="border-0"
        icon={<CircleX size={48} className="text-red-500" />}
        open={true}
        setOpen={() => dispatch(setErrorObject({ status: null, message: "" }))}
        title="Something Went Wrong"
        subtitle={errObj.message}
        confirmButtonClassName="bg-primary"
        // confirmButtonvariant="confirmBtn"
        confirmButtonText={
          errObj?.returnKey
            ? "Go Back"
            : retryCount < maxRetries
              ? "Retry"
              : "Dismiss"
        }
        onConfirmClick={() => {
          if (errObj.returnKey) {
            routerNavigate(-1);
          } else if (retryCount < maxRetries) {
            setRetryCount((prev) => prev + 1);
            window.location.reload();
          }
          dispatch(
            setErrorObject({ status: null, message: "", returnKey: "" }),
          );
        }}
      />
    );
  }, [errObj, dispatch, routerNavigate, retryCount]);

  return (
    <div className="h-screen w-full overflow-hidden">
      {isMobileDevice && <Navbar />}
      <div className="flex h-full bg-opacity-50">
        <Sidebar />

        {isMobileDevice && sidebarOpen && (
          <div
            className="top-[65px] fixed inset-0 bg-black/60 z-40"
            onClick={() => dispatch(toggleSidebar(false))}
          />
        )}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* {!isMobileDevice && <Navbar />} */}

          <MainLayout>
            <Suspense fallback={<div>Loading...</div>}>
              <Routes>
                {appRoutes.map((item, index) => (
                  <Route
                    key={index}
                    path={`${item.path}`}
                    element={item.component}
                  />
                ))}
              </Routes>
            </Suspense>
          </MainLayout>
        </div>
      </div>
      {errorModal}
      <LogoutWarningDialog
        open={showLogoutWarning}
        countdown={countdown}
        onConfirm={handleLogout}
      />
      <NotificationModal
        icon={<ShieldAlert />}
        open={isSessionExpired}
        setOpen={() => setIsSessionExpired(false)}
        title="Session Expired"
        subtitle="Your session has been expired."
        confirmButtonText="Ok"
      />
    </div>
  );
};

export default PrivateRoutes;
