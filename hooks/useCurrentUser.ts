import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/clerk-expo";
import { useMutation, useQuery } from "convex/react";
import { useEffect } from "react";

export function useCurrentUser() {
  const { user: clerkUser, isLoaded: isClerkLoaded } = useUser();

  const getOrCreate = useMutation(api.users.getOrCreate);

  const convexUser = useQuery(
    api.users.getByClerkId,
    clerkUser?.id ? { clerkId: clerkUser.id } : "skip",
  );

  useEffect(() => {
    if (!clerkUser?.id) return;

    getOrCreate({
      clerkId: clerkUser.id,
      email: clerkUser.primaryEmailAddress?.emailAddress ?? "",
      name: clerkUser.fullName ?? undefined,
    });
  }, [clerkUser?.id]);

  return {
    user: convexUser,
    isLoading:
      !isClerkLoaded || (clerkUser?.id ? convexUser === undefined : false),
    isAuthenticated: !!clerkUser,
  };
}
