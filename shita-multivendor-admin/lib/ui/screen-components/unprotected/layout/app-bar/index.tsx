/* eslint-disable @next/next/no-img-element */

'use client';

// Core
import Link from 'next/link';

// Assets

// Styles
import classes from './app-bar.module.css';

const AppTopbar = () => {
  return (
    <div className={`${classes['layout-topbar']} dark:bg-dark-900`}>
      <div>
        <div className="flex flex-row items-center gap-6">
          <Link href="/" className="layout-topbar-log">
            <span className="text-xl font-extrabold tracking-tight text-[#EB1700]">
              FoodInTheHood - Admin
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
};

AppTopbar.displayName = 'AppTopbar';

export default AppTopbar;
