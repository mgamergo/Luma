import { mmkvKeys, storage } from "@/lib/mmkv";
import { useCallback, useEffect, useState } from "react";

interface ActiveSet {
  exerciseId: string;
  reps: number;
  weight: number;
  unit: "kg" | "lb";
  completedAt?: number;
}

interface ActiveExercise {
  exerciseId: string;
  exerciseName: string;
  sets: ActiveSet[];
}

interface ActiveWorkout {
  templateId?: string;
  templateName?: string;
  startedAt: number;
  exercises: ActiveExercise[];
  restTimerEnd?: number;
}

export function useActiveWorkout() {
  const [session, setSession] = useState<ActiveWorkout | null>(null);

  useEffect(() => {
    (async () => {
      const raw = await storage.getString(mmkvKeys.ACTIVE_WORKOUT);
      if (raw) {
        try {
          setSession(JSON.parse(raw));
        } catch {
          await storage.delete(mmkvKeys.ACTIVE_WORKOUT);
        }
      }
    })();
  }, []);

  const persist = useCallback(async (data: ActiveWorkout | null) => {
    if (data) {
      await storage.set(mmkvKeys.ACTIVE_WORKOUT, JSON.stringify(data));
    } else {
      await storage.delete(mmkvKeys.ACTIVE_WORKOUT);
    }
    setSession(data);
  }, []);

  const startWorkout = useCallback(
    async (templateId?: string, templateName?: string) => {
      await persist({
        templateId,
        templateName,
        startedAt: Date.now(),
        exercises: [],
      });
    },
    [persist],
  );

  const addExercise = useCallback(
    (exerciseId: string, exerciseName: string) => {
      if (!session) return;
      const updated = {
        ...session,
        exercises: [
          ...session.exercises,
          { exerciseId, exerciseName, sets: [] },
        ],
      };
      persist(updated);
    },
    [session, persist],
  );

  const addSet = useCallback(
    (exerciseIndex: number, set: ActiveSet) => {
      if (!session) return;
      const exercises = [...session.exercises];
      exercises[exerciseIndex] = {
        ...exercises[exerciseIndex],
        sets: [...exercises[exerciseIndex].sets, set],
      };
      persist({ ...session, exercises });
    },
    [session, persist],
  );

  const endWorkout = useCallback(() => {
    const current = session;
    persist(null);
    return current;
  }, [session, persist]);

  const isActive = session !== null;

  return {
    session,
    isActive,
    startWorkout,
    addExercise,
    addSet,
    endWorkout,
  };
}
