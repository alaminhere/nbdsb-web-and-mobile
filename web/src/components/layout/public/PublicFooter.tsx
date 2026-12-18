import Link from 'next/link';

import Image from 'next/image';
import Logo from '@/components/shared/Logo';

const icons = [
  { icon: '/icon/fb.svg', href: '#', alt: 'Facebook' },
  { icon: '/icon/ins.svg', href: '#', alt: 'Instagram' },
  { icon: '/icon/lin.svg', href: '#', alt: 'LinkedIn' },
  { icon: '/icon/x.svg', href: '#', alt: 'X' },
  { icon: '/icon/ytb.svg', href: '#', alt: 'YouTube' },
];
const platform = [
  {
    title: 'Find Donors',
    href: '/donors',
  },
  {
    title: 'Blood Requests',
    href: '/blood-requests',
  },
  {
    title: 'Donation Activities',
    href: '/blood-donations',
  },
  {
    title: 'Campaigns',
    href: '/campaigns',
  },
  {
    title: 'Become a Donor',
    href: '/my-profile',
  },
];

const company = [
  {
    title: 'About Us',
    href: '/about',
  },

  {
    title: 'Trust and Safety',
    href: '#',
  },
  {
    title: 'FAQ',
    href: '/faq',
  },
  {
    title: 'Contact Us',
    href: '/contact',
  },
];
const support = [
  {
    title: 'contact@nobojagoronbd.com',
    href: 'mailto:contact@nobojagoronbd.com',
  },
  {
    title: '01816434670',
    href: 'tel:01816434670',
  },
];

const PublicFooter = () => {
  return (
    <footer className="bg-secondary-bg border-t border-border">
      <div className="app-container pb-6 pt-15">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-6">
          <div className="">
            <Logo />
            <p className="p14 mt-4 w-full md:w-[80%]">
              A free, community-run network that connects voluntary blood donors
              with patients in need, across every district of Bangladesh.
            </p>
            <div className="flex gap-2.5 mt-6">
              {icons.map(item => (
                <a
                  key={item.alt}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.alt}
                  className="bg-surface border border-border w-fit p-2 rounded-lg hover:bg-primary transition-colors duration-200"
                >
                  <Image
                    src={item.icon}
                    alt={item.alt}
                    width={18}
                    height={18}
                    className="size-5.5 object-contain"
                  />
                </a>
              ))}
            </div>
          </div>
          <div className=" flex flex-col">
            <h4 className="mb-1 uppercase">Platform</h4>
            {platform.map(item => (
              <Link
                href={item.href}
                key={item.title}
                className="p14 mt-2 hover:text-text-primary"
              >
                {item.title}
              </Link>
            ))}
          </div>
          <div className=" flex flex-col">
            <h4 className="mb-1 uppercase">Company</h4>
            {company.map(item => (
              <Link
                href={item.href}
                key={item.title}
                className="p14 mt-2 hover:text-text-primary"
              >
                {item.title}
              </Link>
            ))}
          </div>
          <div className=" flex flex-col">
            <h4 className="mb-2 uppercase">Contact</h4>
            <p>Chorpara Mymensingh Sadar Mymensingh</p>
            {support.map(item => (
              <Link
                href={item.href}
                key={item.title}
                className="p14 mt-2 hover:text-text-primary"
              >
                {item.title}
              </Link>
            ))}
          </div>
        </div>

        <div className="pt-6 mt-6 border-t border-border flex flex-col md:flex-row justify-between gap-2">
          <p className="p12  ">© 2027 Nobojagoron. All rights reserved.</p>
          <div className="flex flex-col md:flex-row gap-2 md:gap-4">
            <Link
              href={'/privacy-policy'}
              className="p12 hover:text-text-primary"
            >
              Privacy Policy
            </Link>
            <Link href={'/terms'} className="p12 hover:text-text-primary">
              Terms and Conditions
            </Link>

            <p className="text-xs ">
              Developed by{' '}
              <a
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-primary underline"
                href="https://alaminhere.com"
              >
                Md. Al-Amin.
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default PublicFooter;
