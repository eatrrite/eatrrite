"use client";

import { useEffect } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";

// The body of every error.jsx, and of a page whose data could not load: what went wrong in plain words and a button to try again.
export function ErrorState({ error, retry, size = "md", className }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <EmptyState
      image="error"
      size={size}
      className={className}
      title="Something went wrong"
      description="This part of the page could not load. Check your connection and try again."
      action={<Button onClick={retry}>Try again</Button>}
    />
  );
}
