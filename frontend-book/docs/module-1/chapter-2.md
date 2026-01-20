---
sidebar_position: 3
title: Chapter 2 - Modern Frontend Frameworks
description: "Explore React, Vue, and Angular for building component-based applications"
---

# Chapter 2: Modern Frontend Frameworks

## Overview

Modern frontend development has evolved significantly beyond vanilla HTML, CSS, and JavaScript. Component-based frameworks like React, Vue, and Angular have revolutionized how we build user interfaces by promoting reusability, maintainability, and scalability. These frameworks provide abstractions that make it easier to manage complex state, handle user interactions, and create rich user experiences.

In this chapter, we'll explore the fundamental concepts of component-based architecture and examine how popular frameworks implement these concepts. Understanding these frameworks is crucial for modern frontend development, as they're widely used in industry and offer powerful tools for building scalable applications.

## Concepts

### Component-Based Architecture

Components are reusable, self-contained units of user interfaces that encapsulate both structure and behavior. Key concepts include:

- **Encapsulation**: Components bundle HTML, CSS, and JavaScript together
- **Props (Properties)**: Data passed from parent to child components
- **State**: Local data that can change over time and trigger re-renders
- **Lifecycle**: Methods that execute at specific moments in a component's life
- **Composition**: Combining simple components to build complex UIs

### React

React is a JavaScript library for building user interfaces, developed by Facebook. Its key features include:

- **JSX**: Syntax extension that allows HTML-like code in JavaScript
- **Virtual DOM**: Efficient update mechanism that minimizes direct DOM manipulation
- **Hooks**: Functions that let you use state and other React features without classes
- **One-way data flow**: Data flows down from parent to child components

```jsx
// React functional component example
import React, { useState, useEffect } from 'react';

// Functional component with hooks
function Counter({ initialValue = 0 }) {
  // State hook - manages local state
  const [count, setCount] = useState(initialValue);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Effect hook - manages side effects
  useEffect(() => {
    setLastUpdated(new Date().toLocaleTimeString());
  }, [count]); // Runs when count changes

  const increment = () => setCount(count + 1);
  const decrement = () => setCount(count - 1);
  const reset = () => setCount(initialValue);

  return (
    <div className="counter-container">
      <h2>Counter: {count}</h2>
      <p>Last updated: {lastUpdated}</p>
      <div className="button-group">
        <button onClick={decrement}>-</button>
        <button onClick={reset}>Reset</button>
        <button onClick={increment}>+</button>
      </div>
    </div>
  );
}

// Parent component that uses the Counter
function App() {
  return (
    <div className="app">
      <h1>React Component Example</h1>
      <Counter initialValue={10} />
      <Counter initialValue={0} />
    </div>
  );
}

export default App;
```

### Vue.js

Vue.js is a progressive JavaScript framework that's designed to be incrementally adoptable. Key features include:

- **Declarative Rendering**: Bind DOM to underlying data using intuitive template syntax
- **Component System**: Build complex UIs from small, self-contained components
- **Reactivity**: Automatically updates the DOM when data changes
- **Directives**: Special attributes with the `v-` prefix that provide enhanced functionality

```vue
<template>
  <!-- Template section with reactive data binding -->
  <div class="counter-app">
    <h1>{{ title }}</h1>
    <div class="counter-container">
      <h2>Counter: {{ count }}</h2>
      <p>Last updated: {{ lastUpdated }}</p>
      <div class="button-group">
        <button @click="decrement">-</button>
        <button @click="reset">Reset</button>
        <button @click="increment">+</button>
      </div>
    </div>

    <!-- Conditional rendering -->
    <div v-if="count > 10" class="bonus-message">
      Great job reaching {{ count }}!
    </div>

    <!-- List rendering -->
    <ul>
      <li v-for="(item, index) in items" :key="index">
        {{ item }}
      </li>
    </ul>
  </div>
</template>

<script>
// Script section with component logic
export default {
  name: 'CounterApp',
  data() {
    return {
      title: 'Vue.js Counter Example',
      count: 0,
      lastUpdated: '',
      items: ['React', 'Vue', 'Angular']
    };
  },
  methods: {
    increment() {
      this.count++;
      this.updateTimestamp();
    },
    decrement() {
      this.count--;
      this.updateTimestamp();
    },
    reset() {
      this.count = 0;
      this.updateTimestamp();
    },
    updateTimestamp() {
      this.lastUpdated = new Date().toLocaleTimeString();
    }
  },
  mounted() {
    // Lifecycle hook - runs when component is mounted
    console.log('Counter component mounted');
    this.updateTimestamp();
  }
};
</script>

<style scoped>
/* Scoped styles that only apply to this component */
.counter-container {
  border: 1px solid #ccc;
  padding: 20px;
  margin: 20px 0;
  border-radius: 8px;
}

.button-group button {
  margin: 0 5px;
  padding: 10px 15px;
  border: 1px solid #3498db;
  background-color: #3498db;
  color: white;
  border-radius: 4px;
  cursor: pointer;
}

.button-group button:hover {
  background-color: #2980b9;
}

.bonus-message {
  background-color: #e8f5e8;
  border: 1px solid #27ae60;
  padding: 10px;
  margin-top: 10px;
  border-radius: 4px;
}
</style>
```

### Angular

Angular is a platform and framework for building single-page client applications using TypeScript. Key features include:

- **Components**: Reusable UI building blocks with templates
- **Services**: Singleton objects that provide specific functionality
- **Dependency Injection**: Mechanism for managing component dependencies
- **Two-way Data Binding**: Synchronization between model and view
- **Directives**: Extend HTML with custom functionality

```typescript
// Component definition
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-counter',
  template: `
    <div class="counter-container">
      <h2>Counter: {{ count }}</h2>
      <p>Last updated: {{ lastUpdated | date:'medium' }}</p>
      <div class="button-group">
        <button (click)="decrement()">-</button>
        <button (click)="reset()">Reset</button>
        <button (click)="increment()">+</button>
      </div>

      <div *ngIf="count > 10" class="bonus-message">
        Great job reaching {{ count }}!
      </div>

      <ul>
        <li *ngFor="let item of items; let i = index">
          {{ i + 1 }}. {{ item }}
        </li>
      </ul>
    </div>
  `,
  styles: [`
    .counter-container {
      border: 1px solid #ccc;
      padding: 20px;
      margin: 20px 0;
      border-radius: 8px;
    }

    .button-group button {
      margin: 0 5px;
      padding: 10px 15px;
      border: 1px solid #3498db;
      background-color: #3498db;
      color: white;
      border-radius: 4px;
      cursor: pointer;
    }

    .button-group button:hover {
      background-color: #2980b9;
    }
  `]
})
export class CounterComponent implements OnInit {
  title = 'Angular Counter Example';
  count = 0;
  lastUpdated: Date = new Date();
  items = ['React', 'Vue', 'Angular'];

  constructor() { }

  ngOnInit(): void {
    console.log('Counter component initialized');
  }

  increment(): void {
    this.count++;
    this.lastUpdated = new Date();
  }

  decrement(): void {
    this.count--;
    this.lastUpdated = new Date();
  }

  reset(): void {
    this.count = 0;
    this.lastUpdated = new Date();
  }
}
```

## Examples

Let's create a more complex example showing how to build a todo application with React:

**TodoApp.jsx:**
```jsx
import React, { useState, useEffect } from 'react';

// Individual Todo Item Component
function TodoItem({ todo, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);

  const handleSave = () => {
    onUpdate(todo.id, editText);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="todo-item editing">
        <input
          type="text"
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          autoFocus
        />
        <button onClick={handleSave}>Save</button>
        <button onClick={() => setIsEditing(false)}>Cancel</button>
      </div>
    );
  }

  return (
    <div className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onUpdate(todo.id, todo.text, !todo.completed)}
      />
      <span onDoubleClick={() => setIsEditing(true)}>{todo.text}</span>
      <button onClick={() => onDelete(todo.id)}>Delete</button>
    </div>
  );
}

// Main Todo Application Component
function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');

  // Load todos from localStorage on mount
  useEffect(() => {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos));
    }
  }, []);

  // Save todos to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    if (newTodo.trim()) {
      const newTodoItem = {
        id: Date.now(),
        text: newTodo,
        completed: false,
        createdAt: new Date().toISOString()
      };
      setTodos([...todos, newTodoItem]);
      setNewTodo('');
    }
  };

  const updateTodo = (id, newText, completed = undefined) => {
    setTodos(todos.map(todo =>
      todo.id === id
        ? { ...todo, text: newText, completed: completed !== undefined ? completed : todo.completed }
        : todo
    ));
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const clearCompleted = () => {
    setTodos(todos.filter(todo => !todo.completed));
  };

  const completedCount = todos.filter(todo => todo.completed).length;
  const activeCount = todos.length - completedCount;

  return (
    <div className="todo-app">
      <h1>Todo App</h1>

      <div className="input-section">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTodo()}
          placeholder="What needs to be done?"
        />
        <button onClick={addTodo}>Add Todo</button>
      </div>

      <div className="filters">
        <span>{activeCount} items left</span>
        <button onClick={clearCompleted}>Clear Completed</button>
      </div>

      <div className="todo-list">
        {todos.length === 0 ? (
          <p>No todos yet. Add one above!</p>
        ) : (
          todos.map(todo => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onUpdate={updateTodo}
              onDelete={deleteTodo}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default TodoApp;
```

**styles.css:**
```css
.todo-app {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
  font-family: Arial, sans-serif;
}

.input-section {
  display: flex;
  margin-bottom: 20px;
  gap: 10px;
}

.input-section input {
  flex: 1;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.input-section button {
  padding: 10px 15px;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.filters {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
  padding: 10px 0;
  border-bottom: 1px solid #eee;
}

.filters button {
  padding: 5px 10px;
  background-color: #e74c3c;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.todo-item {
  display: flex;
  align-items: center;
  padding: 10px;
  border: 1px solid #eee;
  margin-bottom: 5px;
  border-radius: 4px;
}

.todo-item.completed {
  background-color: #f9f9f9;
  opacity: 0.7;
}

.todo-item.completed span {
  text-decoration: line-through;
}

.todo-item input[type="checkbox"] {
  margin-right: 10px;
}

.todo-item span {
  flex: 1;
}

.todo-item button {
  padding: 5px 10px;
  background-color: #e74c3c;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-left: 10px;
}

.todo-item.editing {
  background-color: #fff9c4;
}

.todo-item.editing input {
  flex: 1;
  margin-right: 10px;
}
```

## Hands-on Exercise

### Exercise 1: Build a React Component Library

Create a reusable component library with:

1. A Button component with different variants (primary, secondary, danger)
2. A Card component that accepts children and optional header/footer
3. A Modal component with open/close functionality
4. A Form component with validation support

### Exercise 2: Convert Vanilla JS to React

Take the counter example from Chapter 1 and rebuild it using React:
- Create a Counter component
- Manage state using useState
- Handle events with React event handlers
- Add additional functionality like increment by 5, decrement by 5

## Summary

This chapter explored modern frontend frameworks and component-based architecture:

- **React**: JavaScript library with JSX, hooks, and virtual DOM
- **Vue.js**: Progressive framework with declarative rendering and reactivity
- **Angular**: Full-featured platform with TypeScript and dependency injection

These frameworks provide powerful abstractions for building complex user interfaces. The component-based approach promotes reusability, maintainability, and scalability. Understanding the core concepts of each framework allows you to choose the right tool for your projects.

In the next chapter, we'll explore frontend tooling and deployment strategies that complement these frameworks in professional development workflows.