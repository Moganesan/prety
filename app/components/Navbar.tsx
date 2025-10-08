"use client";
import {
  Navbar,
  NavBody,
  NavItems,
  MobileNav,
  NavbarLogo,
  NavbarButton,
  MobileNavHeader,
  MobileNavToggle,
  MobileNavMenu,
} from "@/app/components/ui/resizable-navbar";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getUser } from "@/app/requests/query";
import { Button } from "@/app/components/ui/button";
import { Avatar, AvatarFallback } from "@/app/components/ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/app/components/ui/popover";
import { Skeleton } from "@/app/components/ui/skeleton";
import { LogOut, Coins, Plus, Loader2 } from "lucide-react";

interface User {
  fullname: string;
  email: string;
  creditBalance: number;
}

export function NavigationBar() {
  const navItems = [
    {
      name: "Pretty IDE",
      link: "#features",
    },
    {
      name: "Pretty CLI",
      link: "#pricing",
    },
    {
      name: "Pretty Agent",
      link: "#contact",
    },
  ];

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Fetch user data
  const { data: userResponse, isLoading } = useQuery({
    queryKey: ["user"],
    queryFn: getUser,
    retry: false,
  });

  const user: User | undefined = userResponse?.data?.me;
  
  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleLogout = () => {
    // Add logout logic here
    console.log("Logout clicked");
  };

  return (
    <Navbar>
      {/* Desktop Navigation */}
      <NavBody>
        <NavbarLogo />
        <NavItems items={navItems} />
        <div className="flex items-center gap-4">
          {user || isLoading ? (
            <div className="flex items-center space-x-4">
              {/* Credits in Header (desktop only) */}
              <div className="hidden md:flex items-center space-x-3 mr-1">
                {isLoading ? (
                  <>
                    <Skeleton className="h-8 w-20 rounded-full bg-gray-700" />
                    <Skeleton className="h-9 w-32 rounded-full bg-gray-700" />
                  </>
                ) : (
                  <>
                    <div className="flex items-center h-8 px-3 rounded-full bg-gray-800/50 border border-white/10">
                      <span className="flex items-center justify-center w-5 h-5 mr-2 rounded-full bg-gradient-to-br from-amber-400 to-yellow-600">
                        <Coins className="w-3 h-3 text-black/80" />
                      </span>
                      <span className="text-sm font-semibold text-amber-300">
                        {Number(user?.creditBalance ?? 0).toFixed(2)}
                      </span>
                    </div>
                    <Button
                      onClick={() => {
                        // Add buy credits logic
                        console.log("Buy credits clicked");
                      }}
                      className="h-9 rounded-full bg-gradient-to-r from-yellow-400 to-amber-500 text-black font-semibold hover:from-yellow-300 hover:to-amber-400"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Buy Credits
                    </Button>
                  </>
                )}
              </div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex items-center hover:bg-white/10 space-x-2 text-white hover:text-white p-2 rounded-full"
                  >
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-sm font-semibold">
                        {isLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          getUserInitials(user?.fullname || "User")
                        )}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden md:block text-sm font-medium">
                      {isLoading ? "Loading..." : user?.fullname || "User"}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-80 p-0 bg-gray-900 border-gray-700 text-white"
                  align="end"
                >
                  <div className="p-4">
                    {/* User Info Section */}
                    <div className="flex items-center space-x-3 mb-4">
                      <Avatar className="w-12 h-12">
                        <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-lg font-semibold">
                          {isLoading ? (
                            <Loader2 className="w-6 h-6 animate-spin" />
                          ) : (
                            getUserInitials(user?.fullname || "User")
                          )}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        {isLoading ? (
                          <>
                            <Skeleton className="h-5 w-32 mb-2 bg-gray-700" />
                            <Skeleton className="h-4 w-40 bg-gray-700" />
                          </>
                        ) : (
                          <>
                            <div className="font-semibold text-white">
                              {user?.fullname || "User"}
                            </div>
                            <div className="text-sm text-gray-400">
                              {user?.email || "user@example.com"}
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Credits Section */}
                    <div className="flex items-center justify-between mb-4 p-3 bg-gray-800/50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Coins className="w-4 h-4 text-amber-400" />
                        <span className="text-sm text-gray-300">Credits</span>
                      </div>
                      <span className="text-lg font-semibold text-amber-300">
                        {isLoading ? (
                          <Skeleton className="h-5 w-16 bg-gray-700" />
                        ) : (
                          Number(user?.creditBalance ?? 0).toFixed(2)
                        )}
                      </span>
                    </div>

                    {/* Sign out button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-500/10"
                      onClick={handleLogout}
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign out
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          ) : (
            <>
              <NavbarButton href="/login" variant="secondary">Login</NavbarButton>
              <NavbarButton href="#" variant="primary" className={"rounded-4xl"}>
                Get Started
              </NavbarButton>
            </>
          )}
        </div>
      </NavBody>

      {/* Mobile Navigation */}
      <MobileNav>
        <MobileNavHeader>
          <NavbarLogo />
          <MobileNavToggle
            isOpen={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          />
        </MobileNavHeader>

        <MobileNavMenu
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        >
          {navItems.map((item, idx) => (
            <a
              key={`mobile-link-${idx}`}
              href={item.link}
              onClick={() => setIsMobileMenuOpen(false)}
              className="relative text-neutral-600 dark:text-neutral-300"
            >
              <span className="block">{item.name}</span>
            </a>
          ))}
          <div className="flex w-full flex-col gap-4">
            {user || isLoading ? (
              <>
                {/* Mobile User Profile */}
                <div className="flex items-center space-x-3 p-3 bg-gray-800/50 rounded-lg mb-4">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-sm font-semibold">
                      {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        getUserInitials(user?.fullname || "User")
                      )}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    {isLoading ? (
                      <>
                        <Skeleton className="h-4 w-24 mb-1 bg-gray-700" />
                        <Skeleton className="h-3 w-32 bg-gray-700" />
                      </>
                    ) : (
                      <>
                        <div className="text-sm font-semibold text-white">
                          {user?.fullname || "User"}
                        </div>
                        <div className="text-xs text-gray-400">
                          {user?.email || "user@example.com"}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Mobile Credits */}
                <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg mb-4">
                  <div className="flex items-center space-x-2">
                    <Coins className="w-4 h-4 text-amber-400" />
                    <span className="text-sm text-gray-300">Credits</span>
                  </div>
                  <span className="text-lg font-semibold text-amber-300">
                    {isLoading ? (
                      <Skeleton className="h-5 w-16 bg-gray-700" />
                    ) : (
                      Number(user?.creditBalance ?? 0).toFixed(2)
                    )}
                  </span>
                </div>

                {/* Mobile Buy Credits Button */}
                <Button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    // Add buy credits logic
                    console.log("Buy credits clicked");
                  }}
                  className="w-full rounded-full bg-gradient-to-r from-yellow-400 to-amber-500 text-black font-semibold hover:from-yellow-300 hover:to-amber-400 mb-4"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Buy Credits
                </Button>

                {/* Mobile Sign Out */}
                <Button
                  variant="ghost"
                  className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-500/10"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleLogout();
                  }}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <NavbarButton
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  variant="primary"
                  className="w-full"
                >
                  Login
                </NavbarButton>
                <NavbarButton
                  onClick={() => setIsMobileMenuOpen(false)}
                  variant="primary"
                  className="w-full"
                >
                  Book a call
                </NavbarButton>
              </>
            )}
          </div>
        </MobileNavMenu>
      </MobileNav>
    </Navbar>
  );
}
