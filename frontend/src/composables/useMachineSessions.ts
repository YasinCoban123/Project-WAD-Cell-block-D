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

export type Participant = {
  id: number;
  confirmed: boolean;
  user: {
    id: number;
    name: string;
  };
};
export type MyAttendance = {
  id: number;
  confirmed: boolean;
  session: {
    id: number;
  };
};

export function useMachineSessions() {
  const { request } = useAPI();
  const machineSessions = ref<MachineSession[]>([]);
  const participantsBySession = ref<Record<number, Participant[]>>({});
  const myAttendances = ref<MyAttendance[]>([]);

  async function fetchMyAttendances(machineId: number) {
    try {
      myAttendances.value = await request<MyAttendance[]>(
        `/api/machines/${machineId}/my-attendance`,
      );
    } catch (error) {
      if (error instanceof Error) {
        alert(error.message);
      }
    }
  }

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
  async function fetchParticipants(sessionId: number) {
    try {
      participantsBySession.value[sessionId] = await request<Participant[]>(
        `/api/sessions/${sessionId}/attendance`,
      );
    } catch (error) {
      if (error instanceof Error) {
        alert(error.message);
      }
    }
  }

  async function confirmAttendance(sessionId: number, attendanceId: number) {
    try {
      await request(`/api/sessions/${sessionId}/attendance/${attendanceId}`, {
        method: "PATCH",
      });

      await fetchParticipants(sessionId);
    } catch (error) {
      if (error instanceof Error) {
        alert(error.message);
      }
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
    myAttendances,
    handleAddSession,
    machineSessions,
    fetchSessions,
    joinSession,
    participantsBySession,
    fetchParticipants,
    confirmAttendance,
    fetchMyAttendances,
  };
}
