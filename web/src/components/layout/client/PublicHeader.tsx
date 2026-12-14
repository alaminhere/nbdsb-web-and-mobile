import PublicMobileMenu from './PublicMobileMenu';
import NavButton from './PublicNavButton';
import PublicDesktopMenu from './PublicDesktopMenu';
import Logo from '@/components/shared/Logo';

const MenuItems = [
  {
    label: 'Home',
    href: '/',
  },
  {
    label: 'Find Donors',
    href: '/donors',
  },
  {
    label: 'Requests',
    href: '/blood-requests',
  },
  {
    label: 'Campaigns',
    href: '/campaigns',
  },
  {
    label: 'Activates',
    href: '/blood-donations',
  },
  {
    label: 'Contact',
    href: '/contact',
  },
];
const PublicHeader = () => {
  return (
    <header className=" bg-background/30 backdrop-blur-xl fixed top-0 left-0 right-0 border-b border-border z-100">
      <div className="app-container text-text px-5 py-3.5  flex justify-between items-center">
        <Logo />
        {/* Desktop Menu */}
        <PublicDesktopMenu MenuItem={MenuItems} className="hidden lg:flex" />
        <div className="flex items-center gap-3">
          <NavButton />
          {/* Mobile Menu */}
          <PublicMobileMenu className="flex lg:hidden" menuItems={MenuItems} />
        </div>
      </div>
    </header>
  );
};

export default PublicHeader;
