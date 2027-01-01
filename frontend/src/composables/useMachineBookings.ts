import { ref } from "vue";
import { useAPI } from "./UseAPI";

export type MachineBooking = {
  id: number;
  startTime: string;
  endTime: string;
};

export function useMachineBookings() {
  const { request } = useAPI();

  const machineBookings = ref<MachineBooking[]>([]);

  async function fetchBookings(machineId: number) {
    machineBookings.value = await request<MachineBooking[]>(`/api/machines/${machineId}/bookings`);
  }

  async function handleAddBooking(machineId: number, startTime: string, endTime: string) {
    try {
      await request(`/api/machines/${machineId}/bookings`, {
        method: "POST",
        body: JSON.stringify({
          startTime: new Date(startTime).toISOString(),
          endTime: new Date(endTime).toISOString(),
        }),
      });

      await fetchBookings(machineId);
      return true;
    } catch (error) {
      if (error instanceof Error) {
        alert(error.message);
      }
      return false;
    }
  }
  return {
    machineBookings,
    fetchBookings,
    handleAddBooking,
  };
}
