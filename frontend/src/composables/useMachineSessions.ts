import { ref } from "vue";
import { useAPI } from "./UseAPI";

export type MachineSession = {
  id: number;
  date: string;
  durationMinutes: number;
  leader: {
    id: number;
    name: string;
  };
};

export function useMachineSessions() {
  const { request } = useAPI();
  const machineSessions = ref<MachineSession[]>([]);

  async function fetchSessions(machineId: number) {
    machineSessions.value = await request<MachineSession[]>(`/api/machines/${machineId}/sessions`);
  }
  async function handleAddSession(machineId: number, date: string, durationMinutes: number) {
    try {
      await request(`/api/machines/${machineId}/sessions`, {
        method: "POST",
        body: JSON.stringify({
          date: new Date(date).toISOString(),
          durationMinutes,
        }),
      });
      await fetchSessions(machineId);

      return true;
    } catch (error) {
      console.error("Could not add session:", error);

      if (error instanceof Error) {
        alert(error.message);
      } else {
        alert("Could not add session.");
      }

      return false;
    }
  }

  async function joinSession(sessionId: number) {
    try {
      await request(`/api/sessions/${sessionId}/attendance`, {
        method: "POST",
      });

      return true;
    } catch (error) {
      if (error instanceof Error) {
        alert(error.message);
      }
      return false;
    }
  }
  return {
    handleAddSession,
    machineSessions,
    fetchSessions,
    joinSession,
  };
}
