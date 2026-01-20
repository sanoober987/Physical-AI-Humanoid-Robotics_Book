import React, {useState, useEffect} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import {useThemeConfig, useMobileSidebarToggle} from '@docusaurus/theme-common';
import {useLocation} from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import './styles.module.css';

function NavbarItem({item}) {
  const {to, href, label, className, prependBaseUrlToHref, ...props} = item;
  const normalizedHref = useBaseUrl(href ?? to, {forcePrependBaseUrl: prependBaseUrlToHref});

  return (
    <li className="navbar__item">
      {href ? (
        <a
          className={clsx('navbar__link', className)}
          href={normalizedHref}
          {...props}>
          {label}
        </a>
      ) : (
        <Link className={clsx('navbar__link', className)} to={normalizedHref} {...props}>
          {label}
        </Link>
      )}
    </li>
  );
}

function NavbarItems({items}) {
  return (
    <>
      {items.map((item, i) => (
        <NavbarItem key={i} item={item} />
      ))}
    </>
  );
}

export default function Navbar() {
  const location = useLocation();
  const {pathname} = location;
  const {navbar: {title, items, hideOnScroll}} = useThemeConfig();
  const mobileSidebarToggle = useMobileSidebarToggle();

  return (
    <nav className={clsx('navbar', 'navbar--dark', 'navbar--primary', {
      'navbar--fixed-top': hideOnScroll,
      'navbar-sidebar--show': mobileSidebarToggle.shown,
    })}>
      <div className="navbar__inner">
        <div className="navbar__items">
          <div
            aria-label="Navigation bar toggle"
            className="navbar__toggle"
            onClick={mobileSidebarToggle.toggle}
            onKeyDown={mobileSidebarToggle.toggle}
            tabIndex={0}
            role="button">
            <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30" role="img" focusable="false">
              <title>Menu</title>
              <path stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="M4 7h22M4 15h22M4 23h22"></path>
            </svg>
          </div>
          <Link className="navbar__brand" to={useBaseUrl('/')} aria-label="Home">
            <span className="navbar__title">{title}</span>
          </Link>
          {items && items.length > 0 && (
            <ul className="navbar__items navbar__items--right">
              <NavbarItems items={items} />
            </ul>
          )}
        </div>
      </div>
    </nav>
  );
}