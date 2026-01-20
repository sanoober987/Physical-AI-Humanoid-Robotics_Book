import React, {useState} from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import './styles.module.css';

function SidebarCategory({category, basePath = ''}) {
  const [isOpen, setIsOpen] = useState(true);
  const fullBasePath = basePath ? `${basePath}/${category.label.toLowerCase()}` : category.label.toLowerCase();

  const toggleCategory = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="sidebar-category">
      <div className="sidebar-category-header" onClick={toggleCategory}>
        <span className="sidebar-category-label">{category.label}</span>
        <span className={`sidebar-chevron ${isOpen ? 'rotated' : ''}`}>
          ▼
        </span>
      </div>
      {isOpen && (
        <ul className="sidebar-category-items">
          {category.items.map((item, index) => (
            <SidebarItem key={index} item={item} basePath={fullBasePath} />
          ))}
        </ul>
      )}
    </div>
  );
}

function SidebarItem({item, basePath}) {
  if (item.type === 'category') {
    return <SidebarCategory category={item} basePath={basePath} />;
  }

  return (
    <li className="sidebar-item">
      <Link
        className="sidebar-link"
        to={`${basePath}/${item.href}`}
      >
        {item.label}
      </Link>
    </li>
  );
}

function SidebarGroup({group, basePath = ''}) {
  return (
    <div className="sidebar-group">
      <h3 className="sidebar-group-title">{group.title}</h3>
      <ul className="sidebar-group-list">
        {group.items.map((item, index) => (
          <SidebarItem key={index} item={item} basePath={basePath} />
        ))}
      </ul>
    </div>
  );
}

export default function Sidebar({navigationTree}) {
  const location = useLocation();
  const currentPath = location.pathname;

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2 className="sidebar-title">Documentation</h2>
      </div>
      <nav className="sidebar-nav">
        {navigationTree.map((group, index) => (
          <SidebarGroup key={index} group={group} />
        ))}
      </nav>
    </aside>
  );
}