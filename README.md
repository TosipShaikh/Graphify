# Graphify

Graphify is an interactive React + Vite learning app for visualizing graph and tree algorithms. It lets you build a graph or binary tree, run common traversal algorithms, and inspect each step of execution through a playback timeline and an explanation sidebar.

## Features

- Graph visualization with node and edge editing.
- Binary tree visualization with node insertion and deletion.
- Algorithm playback for BFS, DFS, Dijkstra, inorder, preorder, and postorder.
- Execution insights panel showing visited nodes, traversal order, queues, stacks, distances, parents, and shortest paths.
- Step-by-step code and theory view for learning how the algorithms work.
- Save and load graph state in the browser.
- Zoom, pan, fullscreen, and canvas resizing controls.

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

Run the linter:

```bash
npm run lint
```

## Tech Stack

- React 19
- Vite
- React Flow
- Tailwind CSS
- Lucide icons

## Project Structure

- [src/App.jsx](src/App.jsx) - Main app shell and page switching.
- [src/components/GraphCanvas.jsx](src/components/GraphCanvas.jsx) - Graph editor and canvas.
- [src/components/TreeCanvas.jsx](src/components/TreeCanvas.jsx) - Binary tree editor and canvas.
- [src/components/ControlPanel.jsx](src/components/ControlPanel.jsx) - Algorithm and playback controls.
- [src/components/Sidebar.jsx](src/components/Sidebar.jsx) - Execution insights and timeline.
- [src/components/CodeSnippetPage.jsx](src/components/CodeSnippetPage.jsx) - Algorithm explanations and code examples.
- [src/lib/algorithms.js](src/lib/algorithms.js) - Step generators for traversal and shortest-path algorithms.

## Notes

Graphify is intended for interactive learning and demonstration. The app keeps state in the browser and is designed to make algorithm execution easier to follow visually.
