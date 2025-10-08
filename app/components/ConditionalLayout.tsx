"use client";
import { usePathname } from "next/navigation";
import { NavigationBar } from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";

interface ConditionalLayoutProps {
  children: React.ReactNode;
}

export default function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname();
  
  // Disable navbar and footer for project page and login page
  const isProjectPage = pathname?.startsWith('/project');
  const isLoginPage = pathname === '/login';
  
  return (
    <>
      {!isProjectPage && !isLoginPage && <NavigationBar />}
      {children}
      {!isProjectPage && !isLoginPage && <Footer />}
    </>
  );
}
