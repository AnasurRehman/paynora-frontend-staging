import React from "react";
// import { Menu } from "../ui/dropdown-menu";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/api/store";
import { cn } from "@/lib/utils";
import { toggleSidebar } from "@/api/CommonSlice";
import { useMediaQuery, useParamNavigation } from "@/helper";
// import {  logout } from "@/api/AuthSlice";
import Logo from "@/assets/Logo.png";
// import UserAvatar from "../../assets/avatar2.svg";
import { TextAlignJustify } from "lucide-react";

const Navbar: React.FC = () => {
  const dispatch = useDispatch();
  // const userData = useSelector(getuserData);
  const navigate = useParamNavigation();
  const sidebarOpen = useSelector((state: RootState) => state.common.isOpen);
  const isNavbarVisible = useSelector(
    (state: RootState) => state.common.isNavbarVisible,
  );
  const isMobileDevice = useMediaQuery("(max-width: 992px)");
  // const handleMenuChange = (e: string) => {
  //   if (e === "profile") {
  //     navigate("profile");
  //   } else if (e === "logout") {
  //     dispatch(logout());
  //     window.location.reload();
  //   }
  // };
  return (
    <div
      className={cn(
        "grid items-center bg-navBg px-4 sm:px-6 md:border-l md:border-white relative transition-all duration-500 ease-in-out",
        "grid-cols-5 lg:grid-cols-2",
        !isNavbarVisible ? "h-0 -translate-y-full" : "h-[65px] translate-y-0",
      )}
    >
      <div className="flex justify-start lg:hidden">
        <button
          className="p-1 rounded-md transition-colors relative w-8 h-8 "
          onClick={() => dispatch(toggleSidebar(!sidebarOpen))}
          aria-label={sidebarOpen ? "Close menu" : "Open menu"}
        >
          <TextAlignJustify
            className={`
         text-xl text-menuColor absolute inset-0 flex items-center justify-center
        transition-all duration-300
        ${
          sidebarOpen
            ? "opacity-0 scale-75 pointer-events-none"
            : "opacity-100 scale-100"
        }
      `}
          />
          <TextAlignJustify
            className={`
        text-xl text-menuColor absolute inset-0 flex items-center justify-center
        transition-all duration-300
        ${
          sidebarOpen
            ? "opacity-100 scale-100"
            : "opacity-0 scale-75 pointer-events-none"
        }
      `}
          />
        </button>
      </div>

      <div className="flex col-span-3 justify-center lg:justify-start lg:col-span-1">
        {isMobileDevice && (
          <img
            onClick={() => navigate("dashboard")}
            src={Logo}
            alt="Img"
            className={"h-8"}
          />
        )}
      </div>

      {/* <div className="flex justify-end">
        <Menu
          onChange={handleMenuChange}
          menuType="Profile"
          className="focus-visible:outline-none cursor-pointer"
          dropdownContentclass=""
          image={UserAvatar}
          icon={
            isMobileDevice ? (
              <i className="ti ti-dots-vertical text-xl text-primary" />
            ) : undefined
          }
          username={
            userData.name
              ? userData.name
              : userData.email
                ? userData.email
                : "Cipher"
          }
          role="Admin"
          menuItems={[
            {
              action: "logout",
              label: "Sign out",
              icon: <i className="ti ti-logout text-sm"></i>,
            },
          ]}
        />
      </div> */}
    </div>
  );
};

export default Navbar;
