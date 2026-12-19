import PublicMobileMenu from "./PublicMobileMenu";
import NavButton from "./PublicNavButton";
import PublicDesktopMenu from "./PublicDesktopMenu";
import Logo from "@/components/shared/Logo";
import { Suspense } from "react";
import Loading from "@/components/shared/Loading";

const MenuItems = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "Find Donors",
    href: "/donors",
  },
  {
    label: "Requests",
    href: "/blood-requests",
  },
  {
    label: "Campaigns",
    href: "/campaigns",
  },
  {
    label: "Donations",
    href: "/blood-donations",
  },
  {
    label: "Contact",
    href: "/contact",
  },
];
const PublicHeader = () => {
  return (
    <header className="bg-background/30 border-border fixed top-0 right-0 left-0 z-100 border-b backdrop-blur-xl">
      <div className="app-container text-text flex items-center justify-between px-4 py-3.5">
        <Logo />
        {/* Desktop Menu */}
        <Suspense fallback={<Loading />}>
          <PublicDesktopMenu MenuItem={MenuItems} className="hidden lg:flex" />
        </Suspense>
        <div className="flex items-center gap-3">
          <NavButton />
          {/* Mobile Menu */}
          <Suspense fallback={<Loading />}>
            <PublicMobileMenu
              className="flex lg:hidden"
              menuItems={MenuItems}
            />
          </Suspense>
        </div>
      </div>
    </header>
  );
};

export default PublicHeader;
