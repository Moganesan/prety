import { Button } from "@/app/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/app/components/ui/popover";
import { Avatar, AvatarFallback } from "@/app/components/ui/avatar";
import { Separator } from "@/app/components/ui/separator";
import { Skeleton } from "@/app/components/ui/skeleton";
import {
  Gift,
  Crown,
  Settings,
  UserPlus,
  HelpCircle,
  Moon,
  LogOut,
  Plus,
  Check,
  ChevronRight,
  Loader2,
} from "lucide-react";

interface User {
  fullname?: string;
  email?: string;
}

const Header = ({ user, isLoading }: { user?: User; isLoading?: boolean }) => {

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="fixed top-0 w-full z-50 text-white backdrop-blur-md bg-white/80 dark:bg-black/80">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-lovable-purple to-lovable-pink rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">P</span>
          </div>
          <span className="text-xl font-semibold text-foreground">Pretty</span>
        </div>

        <nav className="hidden md:flex items-center space-x-8">
          <a
            href="#"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Community
          </a>
          <a
            href="#"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Pricing
          </a>
          <a
            href="#"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Enterprise
          </a>
          <a
            href="#"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Learn
          </a>
          <a
            href="#"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Launched
          </a>
        </nav>

        <div className="flex items-center space-x-4">
          {user || isLoading ? (
            <div className="flex items-center space-x-4">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex items-center hover:bg-gray-800 space-x-2 text-muted-foreground hover:text-foreground p-5"
                  > 
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="bg-red-500 from-lovable-purple to-lovable-pink text-white text-sm font-semibold">
                        {isLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          getUserInitials(user?.fullname || "User")
                        )}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden md:block text-sm font-medium">
                      {isLoading ? "Loading..." : (user?.fullname || "User")}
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
                        <AvatarFallback className="bg-gradient-to-br from-lovable-purple to-lovable-pink text-white text-lg font-semibold">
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
                          className="bg-lovable-purple hover:bg-lovable-purple/90 text-white"
                        >
                          Upgrade
                        </Button>
                      )}
                    </div>

                    {/* Credits Section */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Credits</span>
                        {isLoading ? (
                          <Skeleton className="h-4 w-12 bg-gray-700" />
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs text-gray-400 hover:text-white p-0 h-auto"
                          >
                            Upgrade <ChevronRight className="w-3 h-3 ml-1" />
                          </Button>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                        {isLoading ? (
                          <Skeleton className="h-3 w-32 bg-gray-700" />
                        ) : (
                          <span className="text-xs text-gray-400">
                            You are out of credits
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex space-x-2 mb-4">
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
                    </div>

                    {/* Workspaces Section */}
                    {/* <div className="mb-4">
                      <div className="text-sm font-medium mb-2">
                        Workspaces (1)
                      </div>
                      {isLoading ? (
                        <div className="space-y-2">
                          <Skeleton className="h-10 w-full bg-gray-700" />
                          <Skeleton className="h-8 w-full bg-gray-700" />
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center justify-between p-2 rounded-md bg-gray-800">
                            <div className="flex items-center space-x-2">
                              <Avatar className="w-6 h-6">
                                <AvatarFallback className="bg-gradient-to-br from-lovable-purple to-lovable-pink text-white text-xs">
                                  {getUserInitials(user?.fullname || "User")}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-sm">
                                {user?.fullname || "User"}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded">
                                FREE
                              </span>
                              <Check className="w-4 h-4 text-green-400" />
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="w-full justify-start text-gray-400 hover:text-white mt-2"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Create new workspace
                          </Button>
                        </>
                      )}
                    </div> */}

                    <Separator className="bg-gray-700 mb-4" />

                    {/* Bottom Actions */}
                    <div className="space-y-2">
                      <Button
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
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start text-red-400 hover:text-red-300"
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
                className="text-muted-foreground hover:text-foreground"
              >
                Log in
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
