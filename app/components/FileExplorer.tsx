import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import {
  FileText,
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  Code,
  Image,
  Settings,
} from "lucide-react";

interface FileNode {
  name: string;
  type: "file" | "folder";
  children?: FileNode[];
  content?: string;
  language?: string;
  path?: string;
}

const fileTree: FileNode[] = [
  {
    name: "src",
    type: "folder",
    path: "src",
    children: [
      {
        name: "components",
        type: "folder",
        path: "src/components",
        children: [
          {
            name: "Header.tsx",
            type: "file",
            path: "src/components/Header.tsx",
            language: "typescript",
            content: `import { Button } from "@/components/ui/button";

const Header = () => {
  return (
    <header className="fixed top-0 w-full z-50">
      <div className="container mx-auto px-6 py-4">
        <h1>My App</h1>
      </div>
    </header>
  );
};

export default Header;`,
          },
          {
            name: "Sidebar.tsx",
            type: "file",
            path: "src/components/Sidebar.tsx",
            language: "typescript",
            content: `import React from 'react';

const Sidebar = () => {
  return (
    <aside className="w-64 bg-background border-r border-border">
      <div className="p-4">
        <h2 className="text-lg font-semibold">Sidebar</h2>
        <nav className="mt-4">
          <ul className="space-y-2">
            <li><a href="#" className="text-muted-foreground hover:text-foreground">Dashboard</a></li>
            <li><a href="#" className="text-muted-foreground hover:text-foreground">Projects</a></li>
            <li><a href="#" className="text-muted-foreground hover:text-foreground">Settings</a></li>
          </ul>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;`,
          },
        ],
      },
      {
        name: "pages",
        type: "folder",
        path: "src/pages",
        children: [
          {
            name: "Index.tsx",
            type: "file",
            path: "src/pages/Index.tsx",
            language: "typescript",
            content: `import Header from "@/components/Header";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-20 px-6">
        <h1>Welcome to VibeCoding</h1>
        <p>Start building amazing things!</p>
      </main>
    </div>
  );
};

export default Index;`,
          },
          {
            name: "About.tsx",
            type: "file",
            path: "src/pages/About.tsx",
            language: "typescript",
            content: `import React from 'react';

const About = () => {
  return (
    <div className="min-h-screen pt-20 px-6">
      <h1 className="text-3xl font-bold mb-4">About Us</h1>
      <p className="text-muted-foreground">
        We are passionate about creating amazing web applications.
      </p>
    </div>
  );
};

export default About;`,
          },
        ],
      },
      {
        name: "App.tsx",
        type: "file",
        path: "src/App.tsx",
        language: "typescript",
        content: `import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Index from './pages/Index';
import About from './pages/About';

function App() {
  return (
    <Router>
      <div className="App">
        <Header />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;`,
      },
      {
        name: "main.tsx",
        type: "file",
        path: "src/main.tsx",
        language: "typescript",
        content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`,
      },
    ],
  },
  {
    name: "public",
    type: "folder",
    path: "public",
    children: [
      {
        name: "index.html",
        type: "file",
        path: "public/index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="icon" href="%PUBLIC_URL%/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#000000" />
    <meta name="description" content="Web site created using create-react-app" />
    <title>React App</title>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
  </body>
</html>`,
      },
      { name: "favicon.ico", type: "file", path: "public/favicon.ico" },
    ],
  },
  {
    name: "package.json",
    type: "file",
    path: "package.json",
    language: "json",
    content: `{
  "name": "my-app",
  "version": "0.1.0",
  "private": true,
  "dependencies": {
    "@testing-library/jest-dom": "^5.16.4",
    "@testing-library/react": "^13.3.0",
    "@testing-library/user-event": "^13.5.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.3.0",
    "react-scripts": "5.0.1",
    "web-vitals": "^2.1.4"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  },
  "eslintConfig": {
    "extends": [
      "react-app",
      "react-app/jest"
    ]
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  }
}`,
  },
  {
    name: "tailwind.config.ts",
    type: "file",
    path: "tailwind.config.ts",
    language: "typescript",
    content: `import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        border: 'hsl(var(--border))',
      },
    },
  },
  plugins: [],
}
export default config`,
  },
  {
    name: "README.md",
    type: "file",
    path: "README.md",
    language: "markdown",
    content: `# My App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### \`npm start\`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### \`npm test\`

Launches the test runner in the interactive watch mode.

### \`npm run build\`

Builds the app for production to the \`build\` folder.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).
`,
  },
];

interface FileExplorerProps {
  onFileSelect: (file: FileNode) => void;
  selectedFile: FileNode | null;
}

const FileExplorer = ({ onFileSelect, selectedFile }: FileExplorerProps) => {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(["src"])
  );
  
  // Check if dark mode is active
  const isDark = document.documentElement.classList.contains('dark');

  const toggleFolder = (folderPath: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderPath)) {
      newExpanded.delete(folderPath);
    } else {
      newExpanded.add(folderPath);
    }
    setExpandedFolders(newExpanded);
  };

  const getFileIcon = (file: FileNode) => {
    if (file.type === "folder") {
      return expandedFolders.has(file.path || file.name) ? (
        <FolderOpen className="h-4 w-4 text-blue-400" />
      ) : (
        <Folder className="h-4 w-4 text-blue-400" />
      );
    }

    if (file.name.endsWith(".tsx") || file.name.endsWith(".ts")) {
      return <Code className="h-4 w-4 text-blue-400" />;
    }
    if (file.name.endsWith(".jsx") || file.name.endsWith(".js")) {
      return <Code className="h-4 w-4 text-yellow-400" />;
    }
    if (file.name.endsWith(".json")) {
      return <Settings className="h-4 w-4 text-yellow-400" />;
    }
    if (file.name.endsWith(".md") || file.name.endsWith(".markdown")) {
      return <FileText className="h-4 w-4 text-gray-400" />;
    }
    if (file.name.endsWith(".html")) {
      return <Code className="h-4 w-4 text-orange-400" />;
    }
    if (file.name.endsWith(".css") || file.name.endsWith(".scss") || file.name.endsWith(".less")) {
      return <Code className="h-4 w-4 text-purple-400" />;
    }
    if (file.name.endsWith(".py")) {
      return <Code className="h-4 w-4 text-blue-500" />;
    }
    if (file.name.endsWith(".java")) {
      return <Code className="h-4 w-4 text-red-400" />;
    }
    if (file.name.endsWith(".cpp") || file.name.endsWith(".cc") || file.name.endsWith(".c")) {
      return <Code className="h-4 w-4 text-blue-600" />;
    }
    if (file.name.endsWith(".php")) {
      return <Code className="h-4 w-4 text-purple-500" />;
    }
    if (file.name.endsWith(".rb")) {
      return <Code className="h-4 w-4 text-red-500" />;
    }
    if (file.name.endsWith(".go")) {
      return <Code className="h-4 w-4 text-blue-700" />;
    }
    if (file.name.endsWith(".rs")) {
      return <Code className="h-4 w-4 text-orange-500" />;
    }
    if (file.name.endsWith(".swift")) {
      return <Code className="h-4 w-4 text-orange-400" />;
    }
    if (file.name.endsWith(".kt")) {
      return <Code className="h-4 w-4 text-purple-600" />;
    }
    if (file.name.endsWith(".sql")) {
      return <Code className="h-4 w-4 text-blue-500" />;
    }
    if (file.name.endsWith(".sh") || file.name.endsWith(".bash")) {
      return <Code className="h-4 w-4 text-green-500" />;
    }
    if (file.name.endsWith(".yaml") || file.name.endsWith(".yml")) {
      return <Code className="h-4 w-4 text-green-600" />;
    }
    if (file.name.endsWith(".xml")) {
      return <Code className="h-4 w-4 text-orange-500" />;
    }
    if (file.name.endsWith(".vue")) {
      return <Code className="h-4 w-4 text-green-400" />;
    }
    if (file.name.endsWith(".svelte")) {
      return <Code className="h-4 w-4 text-orange-500" />;
    }
    if (file.name.endsWith(".astro")) {
      return <Code className="h-4 w-4 text-purple-500" />;
    }
    if (
      file.name.includes("favicon") ||
      file.name.endsWith(".png") ||
      file.name.endsWith(".jpg") ||
      file.name.endsWith(".jpeg") ||
      file.name.endsWith(".gif") ||
      file.name.endsWith(".svg")
    ) {
      return <Image className="h-4 w-4 text-green-400" />;
    }

    return <FileText className="h-4 w-4 text-gray-400" />;
  };

  const renderFileNode = (node: FileNode, depth: number = 0) => {
    const isExpanded = expandedFolders.has(node.path || node.name);
    const isSelected = selectedFile?.path === node.path;

    return (
      <div key={node.path || node.name}>
        <div
          className={`flex items-center space-x-2 py-1 px-2 cursor-pointer text-sm transition-colors ${
            isSelected 
              ? isDark ? "bg-blue-600 text-white" : "bg-blue-100 text-blue-900"
              : isDark ? "text-gray-300 hover:bg-gray-700" : "text-gray-700 hover:bg-gray-200"
          }`}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
          onClick={() => {
            if (node.type === "folder") {
              toggleFolder(node.path || node.name);
            } else {
              onFileSelect(node);
            }
          }}
        >
          {node.type === "folder" &&
            (isExpanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            ))}
          {getFileIcon(node)}
          <span className="truncate">{node.name}</span>
        </div>

        {node.type === "folder" && isExpanded && node.children && (
          <div>
            {node.children.map((child) => renderFileNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`h-full border-r ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-100 border-gray-200'}`}>
      <div className={`p-2 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
        <h3 className={`text-sm font-medium ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>Explorer</h3>
      </div>
      <ScrollArea className="h-full">
        <div className="p-1">
          {fileTree.map((node) => renderFileNode(node))}
        </div>
      </ScrollArea>
    </div>
  );
};

export default FileExplorer;
