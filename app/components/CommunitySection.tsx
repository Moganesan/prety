import { Button } from "@/app/components/ui/button";
import ProjectCard from "./ProjectCard";

const CommunitySection = () => {
  const categories = [
    "Popular",
    "Discover",
    "Internal Tools",
    "Website",
    "Personal",
    "Consumer App",
    "B2B App",
    "Prototype",
  ];

  const projects = [
    {
      title: "pulse-robot-template",
      category: "Website",
      remixes: 18250,
      image:
        "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=300&fit=crop",
      author: {
        name: "User",
        avatar:
          "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face",
      },
    },
    {
      title: "cryptocurrency-trading-dashboard",
      category: "Website",
      remixes: 11710,
      image:
        "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&h=300&fit=crop",
      author: {
        name: "Dev User",
        avatar:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face",
      },
    },
    {
      title: "wrlds-ai-integration",
      category: "Website",
      remixes: 7103,
      image:
        "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=300&fit=crop",
      author: {
        name: "AI Builder",
        avatar:
          "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=32&h=32&fit=crop&crop=face",
      },
    },
    {
      title: "crypto-trade-template",
      category: "B2B App",
      remixes: 5847,
      image:
        "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=400&h=300&fit=crop",
      author: {
        name: "Crypto Dev",
        avatar:
          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=32&h=32&fit=crop&crop=face",
      },
    },
  ];

  return (
    <div className="bg-white/30 dark:bg-black/30 backdrop-blur-sm py-16 px-6">
      <div className="container mx-auto">
        <div className="glass-card rounded-3xl p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-foreground">
              From the Community
            </h2>
            <Button
              variant="ghost"
              className="text-primary hover:text-primary/80"
            >
              View All
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((category, index) => (
              <Button
                key={category}
                variant={index === 0 ? "default" : "ghost"}
                size="sm"
                className={
                  index === 0
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }
              >
                {category}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {projects.map((project, index) => (
              <ProjectCard key={index} {...project} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommunitySection;
