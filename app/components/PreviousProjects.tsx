"use client";
import React from "react";
import { useMyProjectsPaginated, Project } from "@/app/hooks/useProject";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import Link from "next/link";

const ProjectGridCard = ({ project }: { project: Project }) => {
  return (
    <Card className="bg-white/5 border-white/10 hover:bg-white/10 transition-colors">
      <CardHeader>
        <CardTitle className="text-base truncate">
          {project.name || "Untitled Project"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-sm text-muted-foreground line-clamp-2 mb-2">
          {project.description || project.prompt}
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{new Date(project.updatedAt).toLocaleDateString()}</span>
          <Link
            className="text-primary hover:underline"
            href={`/project?id=${project.id}`}
          >
            View
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};

export default function PreviousProjects() {
  const take = 12;
  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useMyProjectsPaginated(take);

  const projects: Project[] = React.useMemo(() => {
    if (!data?.pages) return [];
    const aggregated = data.pages.flatMap(
      p => p?.data?.getMyProjectsPaginated?.projects || []
    );
    return aggregated as Project[];
  }, [data]);

  if (isLoading) {
    return (
      <section id="projects" className="container mx-auto px-4 py-12">
        <h2 className="text-2xl font-semibold mb-6">Previous Projects</h2>
        <p className="text-sm text-muted-foreground">Loading...</p>
      </section>
    );
  }

  if (isError) {
    return (
      <section id="projects" className="container mx-auto px-4 py-12">
        <h2 className="text-2xl font-semibold mb-6">Previous Projects</h2>
        <p className="text-sm text-red-400">Failed to load projects.</p>
      </section>
    );
  }

  return (
    <section id="projects" className="container mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">Previous Projects</h2>
      </div>

      {projects.length === 0 ? (
        <p className="text-sm text-muted-foreground">No projects yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map(project => (
            <ProjectGridCard key={project.id} project={project} />
          ))}
        </div>
      )}

      <div className="flex justify-center mt-8">
        {hasNextPage ? (
          <Button onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
            {isFetchingNextPage ? "Loading..." : "Load more"}
          </Button>
        ) : null}
      </div>
    </section>
  );
}
