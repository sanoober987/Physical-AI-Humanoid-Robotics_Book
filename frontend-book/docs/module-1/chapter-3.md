---
sidebar_position: 4
title: Chapter 3 - Frontend Tooling and Deployment
description: "Master modern frontend tooling, build systems, and deployment strategies"
---

# Chapter 3: Frontend Tooling and Deployment

## Overview

Professional frontend development requires more than just understanding HTML, CSS, and JavaScript. Modern frontend tooling encompasses build systems, package managers, testing frameworks, and deployment strategies that streamline development workflows and ensure production-ready applications. This chapter covers the essential tools and practices that every frontend developer should master.

We'll explore package managers like npm and yarn, module bundlers like Webpack and Vite, development tools like hot reloading, testing frameworks, and deployment platforms. Understanding these tools is crucial for efficient, scalable, and maintainable frontend development.

## Concepts

### Package Management

Package managers help you manage dependencies and run scripts. The most common tools include:

- **npm**: The default package manager for Node.js
- **Yarn**: Alternative package manager with performance improvements
- **pnpm**: Fast, disk space efficient package manager

**package.json** - Configuration file that defines project metadata and dependencies:

```json
{
  "name": "my-frontend-project",
  "version": "1.0.0",
  "description": "A sample frontend project",
  "main": "index.js",
  "scripts": {
    "start": "webpack serve --mode development",
    "build": "webpack --mode production",
    "test": "jest",
    "lint": "eslint src/",
    "format": "prettier --write src/"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "axios": "^1.4.0"
  },
  "devDependencies": {
    "@babel/core": "^7.22.0",
    "@babel/preset-env": "^7.22.0",
    "@babel/preset-react": "^7.22.0",
    "webpack": "^5.88.0",
    "webpack-cli": "^5.1.0",
    "webpack-dev-server": "^4.15.0",
    "babel-loader": "^9.1.0",
    "css-loader": "^6.8.0",
    "style-loader": "^3.3.0",
    "eslint": "^8.42.0",
    "prettier": "^2.8.0",
    "jest": "^29.5.0"
  }
}
```

### Module Bundlers

Module bundlers package your frontend code and dependencies into optimized files for production:

#### Webpack
Webpack is a static module bundler that processes your application and creates a dependency graph mapping every module to a corresponding output file.

**webpack.config.js:**
```javascript
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
  entry: './src/index.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].[contenthash].js',
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
        },
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
      {
        test: /\.(png|svg|jpg|jpeg|gif)$/i,
        type: 'asset/resource',
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './public/index.html',
    }),
  ],
  devServer: {
    static: './dist',
    port: 3000,
    open: true,
    hot: true,
  },
  optimization: {
    splitChunks: {
      chunks: 'all',
    },
  },
};
```

#### Vite
Vite is a build tool that provides faster development and optimized builds by leveraging native ES modules.

**vite.config.js:**
```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
  },
  build: {
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          let extType = assetInfo.name.split('.').at(1);
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(extType)) {
            return `assets/images/[name]-[hash][extname]`;
          }
          return `assets/[name]-[hash][extname]`;
        }
      }
    }
  }
});
```

### Development Tools

Essential tools for efficient frontend development:

#### Hot Module Replacement (HMR)
HMR updates modules in the browser without a full refresh, preserving application state.

#### Source Maps
Source maps allow debugging of transformed code by mapping it back to the original source.

#### Linters and Formatters
- **ESLint**: Identifies problematic patterns in JavaScript code
- **Prettier**: Opinionated code formatter
- **Stylelint**: Linter for CSS and SCSS

**.eslintrc.js:**
```javascript
module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    '@babel/eslint-parser',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
  ],
  parserOptions: {
    ecmaFeatures: {
      jsx: true,
    },
    ecmaVersion: 12,
    sourceType: 'module',
  },
  plugins: ['react'],
  rules: {
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
  },
  settings: {
    react: {
      version: 'detect',
    },
  },
};
```

**.prettierrc:**
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2
}
```

## Examples

### Complete React Project Setup

Let's create a complete React project with modern tooling:

**Project Structure:**
```
my-react-app/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── TodoList.jsx
│   │   └── TodoItem.jsx
│   ├── utils/
│   │   └── api.js
│   ├── styles/
│   │   └── App.css
│   └── App.jsx
├── package.json
├── vite.config.js
├── .eslintrc.js
├── .prettierrc
└── .gitignore
```

**src/App.jsx:**
```jsx
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import TodoList from './components/TodoList';
import './styles/App.css';

function App() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading data
    setTimeout(() => {
      setTodos([
        { id: 1, text: 'Learn React', completed: true },
        { id: 2, text: 'Master Tooling', completed: false },
        { id: 3, text: 'Deploy Application', completed: false }
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const addTodo = (text) => {
    const newTodo = {
      id: Date.now(),
      text,
      completed: false
    };
    setTodos([...todos, newTodo]);
  };

  const toggleTodo = (id) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  return (
    <div className="app">
      <Header onAddTodo={addTodo} />
      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <TodoList
          todos={todos}
          onToggle={toggleTodo}
          onDelete={deleteTodo}
        />
      )}
    </div>
  );
}

export default App;
```

**src/components/Header.jsx:**
```jsx
import React, { useState } from 'react';

function Header({ onAddTodo }) {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onAddTodo(inputValue);
      setInputValue('');
    }
  };

  return (
    <header className="header">
      <h1>Todo App</h1>
      <form onSubmit={handleSubmit} className="add-todo-form">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="What needs to be done?"
          className="todo-input"
        />
        <button type="submit" className="add-button">
          Add
        </button>
      </form>
    </header>
  );
}

export default Header;
```

**Development Scripts:**
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint src/",
    "lint:fix": "eslint --fix src/",
    "format": "prettier --write src/",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "coverage": "vitest run --coverage"
  }
}
```

### Testing Setup

**Installation:**
```bash
npm install -D vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom
```

**test/TodoItem.test.jsx:**
```javascript
import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import TodoItem from '../src/components/TodoItem';

describe('TodoItem', () => {
  const mockTodo = { id: 1, text: 'Test todo', completed: false };
  const mockToggle = vi.fn();
  const mockDelete = vi.fn();

  it('renders todo text correctly', () => {
    const { getByText } = render(
      <TodoItem todo={mockTodo} onToggle={mockToggle} onDelete={mockDelete} />
    );
    expect(getByText('Test todo')).toBeInTheDocument();
  });

  it('calls toggle function when checkbox is clicked', () => {
    const { getByRole } = render(
      <TodoItem todo={mockTodo} onToggle={mockToggle} onDelete={mockDelete} />
    );
    const checkbox = getByRole('checkbox');
    fireEvent.click(checkbox);
    expect(mockToggle).toHaveBeenCalledWith(1);
  });

  it('calls delete function when delete button is clicked', () => {
    const { getByText } = render(
      <TodoItem todo={mockTodo} onToggle={mockToggle} onDelete={mockDelete} />
    );
    const deleteButton = getByText('Delete');
    fireEvent.click(deleteButton);
    expect(mockDelete).toHaveBeenCalledWith(1);
  });
});
```

### Deployment Strategies

#### Static Hosting Platforms
- **Netlify**: Continuous deployment from Git repositories
- **Vercel**: Optimized for React and Next.js projects
- **GitHub Pages**: Free hosting for static sites

**Deployment with Netlify:**
1. Connect your Git repository to Netlify
2. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `dist` or `build`
3. Deploy automatically on git pushes

**GitHub Actions for Deployment:**
```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build

      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

## Hands-on Exercise

### Exercise 1: Set Up a Complete Development Environment

1. Create a new React project using Vite
2. Configure ESLint and Prettier
3. Set up a basic component structure
4. Add Vitest for testing
5. Create a GitHub repository and set up CI/CD

### Exercise 2: Optimize Build Performance

1. Analyze your bundle with `webpack-bundle-analyzer`
2. Implement code splitting
3. Set up lazy loading for routes
4. Optimize images and assets
5. Measure performance improvements

## Summary

This chapter covered essential frontend tooling and deployment strategies:

- **Package Management**: npm, Yarn, and pnpm for dependency management
- **Module Bundlers**: Webpack and Vite for optimized builds
- **Development Tools**: Linters, formatters, and hot reloading
- **Testing**: Vitest and React Testing Library for reliable code
- **Deployment**: Static hosting and CI/CD pipelines

These tools form the foundation of professional frontend development workflows. Understanding how to set up and configure these tools is essential for creating maintainable, scalable applications. The hands-on exercises will help you practice setting up complete development environments.

Modern frontend development is as much about the tools as it is about the code. Investing time to learn and configure these tools properly pays dividends in productivity and code quality throughout the development lifecycle.

Having mastered the fundamentals in [Chapter 1](../module-1/chapter-1.md) and explored modern frameworks in [Chapter 2](../module-1/chapter-2.md), you now have a complete understanding of the frontend development ecosystem from basic technologies to professional tooling and deployment strategies.