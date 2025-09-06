"use client";
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getUser } from "@/app/requests/query";
import { Button } from "@/app/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/app/components/ui/popover";
import { Avatar, AvatarFallback } from "@/app/components/ui/avatar";
import { Separator } from "@/app/components/ui/separator";
import { Skeleton } from "@/app/components/ui/skeleton";
import { usePricingModal } from "@/app/providers/pricing-modal";
import { deleteCookie } from "@/app/lib/utils";
import {
  Crown,
  LogOut,
  Loader2,
  CreditCard,
  Plus,
  Coins,
} from "lucide-react";

// Navigation links data
const navLinks = [
  { label: "Pricing", href: "#" },
  { label: "Projects", href: "/#projects" },
  { label: "About", href: "/about" },
  // { label: "Community", href: "#" },
  // { label: "Enterprise", href: "#" },
  // { label: "Learn", href: "#" },
  // { label: "Launched", href: "#" },
];

interface User {
  id?: string;
  fullname?: string;
  email?: string;
  profile?: string;
}

const NavBar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showNav, setShowNav] = useState(true);
  const lastScrollY = useRef(0);
  const { openPricingModal } = usePricingModal();

  // Fetch user data
  const { data: userResponse, isLoading } = useQuery({
    queryKey: ["user"],
    queryFn: getUser,
    retry: false,
  });

  const user: User | undefined = userResponse?.data?.me;

  // Hide/show nav on scroll
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY.current && currentScrollY > 40) {
        setShowNav(false);
      } else {
        setShowNav(true);
      }
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleMobile = () => setMobileOpen(!mobileOpen);
  const closeMobile = () => setMobileOpen(false);

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleLogout = () => {
    // Clear auth cookie across domains and paths
    deleteCookie("auth");
    // Redirect to home
    window.location.href = "/";
  };

  return (
    <>
      <nav
        className={`w-full text-[#FFFFFF99] border-b border-white/15 bg-black/95 fixed top-0 left-0 z-50 p-1 transition-transform duration-300 ${
          showNav ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center h-16 justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <Link href="/">
              <Image
                src="/logo.png"
                alt="Logo"
                width={36}
                height={36}
                className="rounded-lg shadow-md"
              />
            </Link>
            <span className="text-xl font-semibold">Pretty</span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map(link =>
              link.label === "Pricing" ? (
                <a
                  key={link.label}
                  href="#"
                  onClick={e => {
                    e.preventDefault();
                    openPricingModal();
                  }}
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  {link.label}
                </a>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  {link.label}
                </a>
              )
            )}
          </nav>

          <div className="flex items-center space-x-4">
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
                      <div className="flex items-center h-8 px-3 rounded-full bg-[#2b2a29] border border-white/10 shadow-inner">
                        <span className="flex items-center justify-center w-5 h-5 mr-2 rounded-full bg-gradient-to-br from-amber-400 to-yellow-600 shadow">
                          <Coins className="w-3 h-3 text-black/80" />
                        </span>
                        <span className="text-sm font-semibold text-amber-300">
                          {Number(userResponse?.data?.me?.creditBalance ?? 0).toFixed(2)}
                        </span>
                      </div>
                      <Button
                        onClick={() => {
                          openPricingModal();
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
                      className="flex items-center hover:bg-gray-800 space-x-2 text-gray-300 hover:text-white p-5"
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

                      {/* Turn Pro Section */}
                      {userResponse?.data?.me?.creditBalance === 0 && (
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-2">
                            <Crown className="w-4 h-4 text-yellow-400" />
                            <span className="text-sm">Turn Pro</span>
                          </div>
                          {isLoading ? (
                            <Skeleton className="h-8 w-16 bg-gray-700" />
                          ) : (
                            <Button
                              size="sm"
                              className="bg-purple-600 hover:bg-purple-700 text-white"
                            >
                              Upgrade
                            </Button>
                          )}
                        </div>
                      )}

                      {/* Action Buttons */}
                      {/* <div className="flex space-x-2 mb-4">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 border-gray-600 text-gray-300 hover:text-white"
                        >
                          <Settings className="w-4 h-4 mr-2" />
                          Settings
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 border-gray-600 text-gray-300 hover:text-white"
                        >
                          <UserPlus className="w-4 h-4 mr-2" />
                          Invite
                        </Button>
                      </div> */}

                      {/* <Separator className="bg-gray-700 mb-4" /> */}

                      {/* Bottom Actions */}
                      <div className="space-y-2">
                        {/* <Button
                          variant="ghost"
                          size="sm"
                          className="w-full justify-start text-gray-400 hover:text-white"
                        >
                          <Gift className="w-4 h-4 mr-2" />
                          Get free credits
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full justify-start text-gray-400 hover:text-white"
                        >
                          <HelpCircle className="w-4 h-4 mr-2" />
                          Help Center
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full justify-start text-gray-400 hover:text-white"
                        >
                          <Moon className="w-4 h-4 mr-2" />
                          Appearance
                          <ChevronRight className="w-4 h-4 ml-auto" />
                        </Button> */}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full justify-start text-red-400 hover:text-red-300"
                          onClick={handleLogout}
                        >
                          <LogOut className="w-4 h-4 mr-2" />
                          Sign out
                        </Button>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            ) : (
              <>
                <Button
                  onClick={() => {
                    window.location.href = "/login";
                  }}
                  variant="ghost"
                  className="text-gray-300 hover:text-white"
                >
                  Log in
                </Button>
              </>
            )}

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
              onClick={toggleMobile}
              aria-label="Toggle menu"
            >
              <Image
                src="/icons/burger-menu.svg"
                alt="Menu"
                width={32}
                height={32}
              />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <>
        {/* Mobile Menu Panel */}
        <div
          className={`fixed top-0 left-0 w-full h-full bg-black/95 z-50 md:hidden transition-transform duration-300 ease-in-out ${
            mobileOpen ? "translate-y-0" : "-translate-y-full"
          }`}
          style={{ backdropFilter: "blur(4px)" }}
        >
          {/* Mobile Header */}
          <div className="flex justify-between items-center px-4 py-4 border-b border-white/20">
            <Link href="/">
              <Image
                src="/logo.png"
                alt="Logo"
                width={36}
                height={36}
                className="rounded-lg shadow-md"
              />
            </Link>
            <button onClick={closeMobile} aria-label="Close menu">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Mobile Navigation Links */}
          <div className="flex flex-col space-y-2 px-6 py-6">
            {navLinks.map(link =>
              link.label === "Pricing" ? (
                <a
                  key={link.label}
                  href="#"
                  className="block px-2 py-2 text-white font-medium rounded hover:bg-purple-900/30"
                  onClick={e => {
                    e.preventDefault();
                    closeMobile();
                    openPricingModal();
                  }}
                >
                  {link.label}
                </a>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className="block px-2 py-2 text-white font-medium rounded hover:bg-purple-900/30"
                  onClick={closeMobile}
                >
                  {link.label}
                </a>
              )
            )}

            {/* Mobile Auth Section */}
            <div className="mt-4 pt-4 border-t border-white/20">
              {user || isLoading ? (
                <div className="flex items-center space-x-3 p-3 bg-gray-800/50 rounded-lg">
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
                    <div className="font-medium text-white">
                      {isLoading ? "Loading..." : user?.fullname || "User"}
                    </div>
                    <div className="text-sm text-gray-400">
                      {user?.email || "user@example.com"}
                    </div>
                  </div>
                </div>
              ) : (
                <Button
                  onClick={() => {
                    window.location.href = "/login";
                  }}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Log in
                </Button>
              )}
            </div>
          </div>
        </div>
      </>
      {/* Global pricing modal is rendered in Providers; nothing to mount here */}
    </>
  );
};

export default NavBar;
