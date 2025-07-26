import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/components/ui/tabs";
import {
  Code,
  Eye,
  X,
  Save,
  Copy,
  MoreHorizontal,
  Settings,
} from "lucide-react";

interface CodeEditorProps {
  selectedFile: any;
  isOutputView: boolean;
}

const CodeEditor = ({ selectedFile, isOutputView }: CodeEditorProps) => {
  const [openTabs, setOpenTabs] = useState([
    {
      name: "Index.tsx",
      content: `import Header from "@/components/Header";\n\nconst Index = () => {\n  return (\n    <div className="min-h-screen">\n      <Header />\n      <main className="pt-20 px-6">\n        <h1>Welcome to VibeCoding</h1>\n        <p>Start building amazing things!</p>\n      </main>\n    </div>\n  );\n};\n\nexport default Index;`,
      language: "typescript",
    },
  ]);
  const [activeTab, setActiveTab] = useState("Index.tsx");

  const closeTab = (tabName: string) => {
    const newTabs = openTabs.filter((tab) => tab.name !== tabName);
    setOpenTabs(newTabs);
    if (activeTab === tabName && newTabs.length > 0) {
      setActiveTab(newTabs[0].name);
    }
  };

  const getLanguageColor = (language: string) => {
    switch (language) {
      case "typescript":
        return "text-blue-500";
      case "javascript":
        return "text-yellow-500";
      case "html":
        return "text-orange-500";
      case "css":
        return "text-purple-500";
      case "json":
        return "text-green-500";
      default:
        return "text-gray-500";
    }
  };

  if (isOutputView) {
    return (
      <div className="h-full bg-background flex flex-col">
        <div className="flex items-center justify-between p-2 border-b border-border bg-muted/30">
          <div className="flex items-center space-x-2">
            <Eye className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Output Preview</span>
          </div>
          <Button variant="ghost" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 bg-white dark:bg-gray-900 border border-border m-2 rounded">
          <iframe
            src="/"
            className="w-full h-full rounded"
            title="App Preview"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-background flex flex-col">
      {/* Tab Bar */}
      <div className="flex items-center bg-muted/30 border-b border-border min-h-[40px]">
        <div className="flex items-center flex-1 overflow-x-auto">
          {openTabs.map((tab) => (
            <div
              key={tab.name}
              className={`flex items-center space-x-2 px-3 py-2 text-sm border-r border-border cursor-pointer hover:bg-muted/50 ${
                activeTab === tab.name
                  ? "bg-background text-foreground"
                  : "text-muted-foreground"
              }`}
              onClick={() => setActiveTab(tab.name)}
            >
              <Code className={`h-3 w-3 ${getLanguageColor(tab.language)}`} />
              <span className="truncate max-w-[120px]">{tab.name}</span>
              <X
                className="h-3 w-3 hover:text-foreground opacity-60 hover:opacity-100"
                onClick={(e) => {
                  e.stopPropagation();
                  closeTab(tab.name);
                }}
              />
            </div>
          ))}
        </div>

        <div className="flex items-center space-x-1 px-2">
          <Button variant="ghost" size="sm">
            <Save className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <Copy className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Editor Content */}
      <div className="flex-1 flex">
        {/* Line Numbers */}
        <div className="bg-muted/20 border-r border-border px-2 py-4 text-xs text-muted-foreground select-none">
          {Array.from({ length: 50 }, (_, i) => (
            <div key={i + 1} className="leading-6 text-right">
              {i + 1}
            </div>
          ))}
        </div>

        {/* Code Content */}
        <ScrollArea className="flex-1">
          <div className="p-4 font-mono text-sm">
            {openTabs
              .find((tab) => tab.name === activeTab)
              ?.content.split("\n")
              .map((line, index) => (
                <div key={index} className="leading-6 min-h-[24px]">
                  <span className="text-foreground">{line || " "}</span>
                </div>
              ))}
          </div>
        </ScrollArea>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-4 py-1 bg-muted/30 border-t border-border text-xs text-muted-foreground">
        <div className="flex items-center space-x-4">
          <span>TypeScript React</span>
          <span>UTF-8</span>
          <span>LF</span>
        </div>
        <div className="flex items-center space-x-4">
          <span>Ln 1, Col 1</span>
          <span>Spaces: 2</span>
        </div>
      </div>
    </div>
  );
};

export default CodeEditor;
