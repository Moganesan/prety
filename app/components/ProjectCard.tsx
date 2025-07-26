import { Button } from "@/app/components/ui/button";
import { Card } from "@/app/components/ui/card";

interface ProjectCardProps {
  title: string;
  category: string;
  remixes: number;
  image: string;
  author: {
    name: string;
    avatar: string;
  };
}

const ProjectCard = ({
  title,
  category,
  remixes,
  image,
  author,
}: ProjectCardProps) => {
  return (
    <Card className="group overflow-hidden border-0 bg-white/70 dark:bg-white/10 backdrop-blur-sm hover:bg-white/80 dark:hover:bg-white/20 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <div className="relative overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 right-3 flex space-x-2">
          <Button
            size="sm"
            variant="secondary"
            className="bg-white/90 backdrop-blur-sm text-gray-700 hover:bg-white text-xs font-medium"
          >
            Remix
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="bg-white/90 backdrop-blur-sm text-gray-700 hover:bg-white text-xs font-medium"
          >
            Preview
          </Button>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center space-x-3 mb-3">
          <img
            src={author.avatar}
            alt={author.name}
            className="w-8 h-8 rounded-full border-2 border-white/50"
          />
          <div className="flex-1">
            <h3 className="font-semibold text-foreground text-sm">{title}</h3>
            <p className="text-xs text-muted-foreground">{category}</p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          {remixes.toLocaleString()} Remixes
        </p>
      </div>
    </Card>
  );
};

export default ProjectCard;
