import React, { useState, useEffect } from "react";
import Logo from "@/assets/LoginLogo.png";
import { cn } from "@/lib/utils";
import { menuItems, useMediaQuery, useParamNavigation } from "@/helper";
import { useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/api/store";
import { toggleSidebar } from "@/api/CommonSlice";
import {
  ArrowDown,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { Button } from "../ui/button";
import { logout } from "@/api/AuthSlice";

const Sidebar: React.FC = () => {
  const navigate = useParamNavigation();
  const location = useLocation();
  const dispatch = useDispatch();
  const sidebarOpen = useSelector((state: RootState) => state.common.isOpen);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [activeMenu, setActiveMenu] = useState<number | null>(null);
  const [activeNestedMenu, setActiveNestedMenu] = useState<number | null>(null);
  const [hoverMenu, setHoverMenu] = useState<number | null>(null);
  const [activeRoute, setActiveRoute] = useState<string>("");
  const isMobileDevice = useMediaQuery("(max-width: 992px)");
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    const currentPath = location.pathname.split("/").pop() || ""; // e.g., "chat" from "/portal/chat"
    setActiveRoute(currentPath);
  }, [location]);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (hasMounted && isMobileDevice) {
      dispatch(toggleSidebar(false));
    } else {
      dispatch(toggleSidebar(true));
    }
  }, [hasMounted, isMobileDevice]);

  if (!hasMounted) return null;

  // const handleSidebarToggle = () => {
  //   dispatch(toggleSidebar(!sidebarOpen));
  //   setActiveMenu(null);
  //   setActiveNestedMenu(null);
  // };

  const toggleSubMenu = (index: number) => {
    setActiveMenu(activeMenu === index ? null : index);
    setActiveNestedMenu(null);
  };

  const toggleNestedSubMenu = (subIndex: number) => {
    setActiveNestedMenu(activeNestedMenu === subIndex ? null : subIndex);
  };

  const handleMouseEnter = () => {
    if (!sidebarOpen) {
      setIsHovered(true);
    }
  };

  const handleMouseLeave = () => {
    if (!sidebarOpen) {
      setIsHovered(false);
      setActiveMenu(null);
      setActiveNestedMenu(null);
      dispatch(toggleSidebar(false));
    }
  };

  const isSidebarExpanded = sidebarOpen || isHovered;

  const isActiveItem = (item: any) => {
    return item.navigate === activeRoute;
  };

  const isParentActive = (item: any) => {
    return item.subItems?.some(
      (subItem: any) => subItem.navigate === activeRoute,
    );
  };

  return (
    <div
      className={cn(
        "bg-white transition-all duration-500 z-50 fixed h-screen",
        isSidebarExpanded
          ? "md:w-[252px] sm:w-full lg:w-[252px] xl:w-[252px]"
          : "w-20",
        isMobileDevice &&
          cn(
            "w-full shadow-lg",
            sidebarOpen ? "translate-x-0" : "-translate-x-full",
          ),
        !isMobileDevice && isHovered && !sidebarOpen && "z-9999",
      )}
      id="sidebar"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        zIndex: isHovered && !sidebarOpen && !isMobileDevice ? 9999 : undefined,
      }}
    >
      <div
        className={cn(
          "transition-all duration-500 absolute inset-0 pointer-events-none",
          isSidebarExpanded ? "w-[252px]" : "w-20",
          isMobileDevice &&
            cn("w-full", sidebarOpen ? "translate-x-0" : "-translate-x-full"),
        )}
        // style={{
        //   // backgroundImage: `url(${SidebarBg})`,
        //   backgroundSize: "cover",
        //   backgroundPosition: "center",
        //   backgroundRepeat: "no-repeat",
        //   opacity: 0.4,
        // }}
      />
      <div className="relative z-100 h-full">
        {!isMobileDevice && (
          <div className=" flex items-center justify-center pt-7 z-50">
            <img
              onClick={() => navigate("dashboard")}
              src={Logo}
              alt="Img"
              className={"h-10"}
            />
          </div>
        )}
        <div
          className="p-6  font-semibold text-menuColor 
        h-10/12 overflow-y-auto "
        >
          {menuItems.map((section, sectionIndex) => (
            <div
              key={sectionIndex}
              className={cn(
                "pb-3 mb-4",
                menuItems.length - 1 !== sectionIndex &&
                  "border-b border-border-gray/20",
              )}
            >
              <ul>
                {section.items.map((item: any, index) => (
                  <li
                    key={index}
                    className={cn(
                      "mb-1 rounded-md transition-colors duration-200 cursor-pointer",
                    )}
                  >
                    <div
                      onMouseEnter={() => setHoverMenu(index)}
                      onMouseLeave={() => setHoverMenu(null)}
                      className={cn(
                        "flex items-center justify-between text-md leading-5 py-2 px-3 rounded-md transition-colors duration-200",
                        !isSidebarExpanded && "justify-center",
                        activeMenu === index ||
                          isActiveItem(item) ||
                          isParentActive(item)
                          ? "bg-menuActiveBg text-white"
                          : "hover:bg-menuColor/80 hover:text-white",
                      )}
                      onClick={() => {
                        if (isSidebarExpanded) {
                          toggleSubMenu(index);
                          if (!item.subItems) {
                            navigate(item.navigate ?? "");
                          }
                        } else if (!item.subItems) {
                          navigate(item.navigate ?? "");
                        }
                      }}
                    >
                      <div className={cn("flex items-center")}>
                        {item.icon}
                        <i
                          className={cn(
                            `$ text-[1rem]`,
                            isSidebarExpanded && "mr-2",
                          )}
                        ></i>
                        {isSidebarExpanded && <span>{item.label}</span>}
                      </div>
                      {isSidebarExpanded && item.subItems && (
                        <div
                          className={cn(
                            "h-4 w-4 rounded-full font-bold transition-all duration-150 flex items-center justify-center p-0",
                            activeMenu === index
                              ? "bg-menuActiveIconBg text-textBlack"
                              : hoverMenu === index
                                ? "bg-menuIconHoverBg text-textBlack"
                                : "bg-menuIconBg text-white",
                          )}
                        >
                          {activeMenu === index ? (
                            <ChevronDown />
                          ) : (
                            <ChevronRight />
                          )}
                        </div>
                      )}
                    </div>
                    {item.subItems &&
                      activeMenu === index &&
                      isSidebarExpanded && (
                        <ul className="">
                          {item.subItems.map(
                            (subItem: any, subIndex: number) => (
                              <li
                                key={subIndex}
                                className={cn(
                                  "rounded-md transition-colors duration-200 pl-4 mt-1",
                                  subItem.navigate === activeRoute &&
                                    " text-menuColor",
                                  !subItem.subItems
                                    ? "hover:text-white hover:bg-menuActiveBg "
                                    : activeNestedMenu !== subIndex &&
                                        "hover:text-menuColor  ",
                                  isActiveItem(item) && "text-menuColor",
                                  (isActiveItem(subItem) ||
                                    isParentActive(subItem)) &&
                                    "bg-menuActiveBg",
                                )}
                              >
                                <div
                                  onClick={() => {
                                    if (subItem.subItems) {
                                      toggleNestedSubMenu(subIndex);
                                    } else {
                                      navigate(subItem.navigate ?? "");
                                    }
                                  }}
                                  className={cn(
                                    "relative flex items-center justify-between text-sm leading-eighteen py-2 px-3 pl-4 rounded-md transition-colors duration-200",
                                    subItem.navigate === activeRoute &&
                                      "hover:text-menuColor ",
                                    (isActiveItem(subItem) ||
                                      isParentActive(subItem)) &&
                                      "text-white",
                                  )}
                                >
                                  {subItem.label}
                                  <span
                                    className={cn(
                                      "absolute w-2 h-2 rounded-full border-2 top-50% left-1 transform -translate-x-1/2",
                                      subItem.navigate === activeRoute
                                        ? "border-border-gray bg-primary"
                                        : "border-border-gray bg-gray-500",
                                      (isActiveItem(subItem) ||
                                        isParentActive(subItem)) &&
                                        "border-border-gray bg-primary",
                                    )}
                                  ></span>
                                  {subItem.subItems && (
                                    <div
                                      className={cn(
                                        "h-4 w-4 rounded-full bg-[#565656] text-[#929396] flex items-center justify-center p-0",
                                        activeNestedMenu === subIndex
                                          ? "bg-primary/60 text-white"
                                          : "",
                                      )}
                                    >
                                      {activeNestedMenu === subIndex ? (
                                        <ArrowDown />
                                      ) : (
                                        <ArrowRight />
                                      )}
                                    </div>
                                  )}
                                </div>
                                {subItem.subItems &&
                                  activeNestedMenu === subIndex && (
                                    <ul className="">
                                      {subItem.subItems.map(
                                        (
                                          nestedItem: any,
                                          nestedIndex: number,
                                        ) => (
                                          <li
                                            key={nestedIndex}
                                            className={cn(
                                              "hover:text-primary transition-colors duration-200 pl-4",
                                              nestedItem.navigate ===
                                                activeRoute && "text-primary",
                                            )}
                                          >
                                            <div
                                              onClick={() =>
                                                navigate(nestedItem.navigate)
                                              }
                                              className="relative flex items-center justify-between text-sm leading-eighteen py-2 px-3 pl-4"
                                            >
                                              {nestedItem.label}
                                              <span
                                                className={cn(
                                                  "absolute w-2 h-2 rounded-full border-border-gray bg-gray-500 border-2 top-50% left-1 transform -translate-x-1/2",
                                                  nestedItem.navigate ===
                                                    activeRoute && "bg-primary",
                                                )}
                                              ></span>
                                            </div>
                                          </li>
                                        ),
                                      )}
                                    </ul>
                                  )}
                              </li>
                            ),
                          )}
                        </ul>
                      )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="sticky bottom-0 bg-white border-t pt-3 px-6 border-border-gray/20  ">
          <Button
            onClick={() => {
              dispatch(logout());
              window.location.reload();
            }}
            className="text-error-maindark hover:bg-menuColor/80 hover:text-white py-2 px-3 rounded-md w-full flex justify-start items-center"
            variant={"ghost"}
          >
            <LogOut className="rotate-180" />
            <h1>Sign out</h1>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
