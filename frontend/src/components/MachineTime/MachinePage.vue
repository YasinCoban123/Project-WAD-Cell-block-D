<script setup lang="ts">
import Navbar from "../Navbar.vue";
import Footer from "../Footer.vue";
import { useRoute } from "vue-router";
import { useMachines } from "../../composables/useMachines.ts";
import { computed, onMounted, ref } from "vue";
import { useMachineSessions } from "../../composables/useMachineSessions.ts";
import MachineDetails from "./MachineDetails.vue";
import SessionForm from "./SessionForm.vue";
import { useAuth } from "../../composables/UseAuth";
import { useMachineBookings } from "../../composables/useMachineBookings.ts";
import BookingForm from "./BookingForm.vue";

const sessionResult = useMachineSessions();
const participantsBySession = sessionResult.participantsBySession;
const fetchParticipants = sessionResult.fetchParticipants;
const confirmAttendance = sessionResult.confirmAttendance;
const result = useMachines();
const { isLoggedIn } = useAuth();
const myAttendances = sessionResult.myAttendances;
const fetchMyAttendances = sessionResult.fetchMyAttendances;
const getMachine = result.getMachine;
const machineSessions = sessionResult.machineSessions;
const fetchSessions = sessionResult.fetchSessions;
const handleAddSession = sessionResult.handleAddSession;
const joinSession = sessionResult.joinSession;
const bookingResult = useMachineBookings();
const machineBookings = bookingResult.machineBookings;
const fetchBookings = bookingResult.fetchBookings;
const handleAddBooking = bookingResult.handleAddBooking;

onMounted(result.fetchMachines);
const machine = computed(() => {
  const id = Number(route.params.id);
  return getMachine(id);
});

const route = useRoute();

onMounted(() => {
  const machineId = Number(route.params.id);
  fetchSessions(machineId);

  if (isLoggedIn.value) {
    fetchMyAttendances(machineId);
    fetchBookings(machineId);
  }
});
const activeTab = ref<"sessions" | "bookings">("sessions");
const selectedDate = ref("");

const machineSchedule = computed(() => {
  const schedule = [];

  for (const session of machineSessions.value) {
    const start = new Date(session.date);
    const end = new Date(start.getTime() + session.durationMinutes * 60 * 1000);

    schedule.push({
      start,
      end,
      type: "Training session",
    });
  }

  for (const booking of machineBookings.value) {
    schedule.push({
      start: new Date(booking.startTime),
      end: new Date(booking.endTime),
      type: "Booked",
    });
  }

  return schedule;
});

function formatDate(date: Date) {
  return date.toLocaleDateString("sv-SE", {
    timeZone: "Europe/Amsterdam",
  });
}
function formatTime(date: Date) {
  return date.toLocaleTimeString("nl-NL", {
    timeZone: "Europe/Amsterdam",
    hour: "2-digit",
    minute: "2-digit",
  });
}
const filteredSchedule = computed(() => {
  return machineSchedule.value
    .filter((item) => {
      const lastMoment = new Date(item.end.getTime() - 1);

      return (
        formatDate(item.start) <= selectedDate.value && formatDate(lastMoment) >= selectedDate.value
      );
    })
    .sort((a, b) => a.start.getTime() - b.start.getTime());
});
async function addSession(date: string, durationMinutes: number) {
  if (!machine.value) return;

  const added = await handleAddSession(machine.value.id, date, durationMinutes);

  if (added) {
    alert("Session added successfully");
  }
}
async function handleJoin(sessionId: number) {
  if (!machine.value) return;

  const joined = await joinSession(sessionId);

  if (joined) {
    await fetchMyAttendances(machine.value.id);
    alert("You have successfully joined the session.");
  }
}

async function addBooking(startTime: string, endTime: string) {
  if (!machine.value) return;

  const added = await handleAddBooking(machine.value.id, startTime, endTime);

  if (added) {
    alert("Machine booked successfully.");
  }
}
</script>
<template>
  <Navbar />

  <main class="machine-page">
    <div v-if="machine" class="machine-container">
      <div class="machine-header">
        <h1>{{ machine.name }}</h1>
        <p>{{ machine.type }}</p>
      </div>

      <div v-if="isLoggedIn" class="machine-date">
        <h2>Machine schedule</h2>

        <label for="machine-day">Choose a date:</label>
        <input id="machine-day" type="date" v-model="selectedDate" />

        <p v-if="selectedDate && filteredSchedule.length === 0">
          No bookings or training sessions for this date.
        </p>

        <table v-if="filteredSchedule.length > 0" class="schedule-table">
          <thead>
            <tr>
              <th>From</th>
              <th>Until</th>
              <th>Type</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(item, index) in filteredSchedule" :key="index">
              <td>
                <span v-if="formatDate(item.start) !== selectedDate">
                  {{ formatDate(item.start) }}
                </span>
                {{ formatTime(item.start) }}
              </td>

              <td>
                <span v-if="formatDate(item.end) !== selectedDate">
                  {{ formatDate(item.end) }}
                </span>
                {{ formatTime(item.end) }}
              </td>

              <td>{{ item.type }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="isLoggedIn" class="machine-tabs">
        <button
          type="button"
          :class="{ active: activeTab === 'sessions' }"
          :aria-pressed="activeTab === 'sessions'"
          @click="activeTab = 'sessions'"
        >
          Training sessions
        </button>

        <button
          type="button"
          :class="{ active: activeTab === 'bookings' }"
          :aria-pressed="activeTab === 'bookings'"
          @click="activeTab = 'bookings'"
        >
          Machine bookings
        </button>
      </div>

      <MachineDetails
        :key="machine.id"
        :name="machine.name"
        :type="machine.type"
        :sessions="machineSessions"
        :participants-by-session="participantsBySession"
        :my-attendances="myAttendances"
        :bookings="machineBookings"
        :active-tab="isLoggedIn ? activeTab : 'sessions'"
        @join="handleJoin"
        @view-participants="fetchParticipants"
        @confirm-attendance="confirmAttendance"
      />

      <div v-if="machine && isLoggedIn" class="machine-forms">
        <details v-if="activeTab === 'sessions'" class="form-card">
          <summary>Add training session</summary>

          <div class="form-content">
            <SessionForm :key="machine.id" @add="addSession" />
          </div>
        </details>

        <details v-if="activeTab === 'bookings'" class="form-card">
          <summary>Book a machine</summary>

          <div class="form-content">
            <BookingForm :key="machine.id" @add="addBooking" />
          </div>
        </details>
      </div>

      <nav class="back-link">
        <RouterLink to="/MachineTime">← Back to machines</RouterLink>
      </nav>
    </div>

    <p v-else>Machine not found</p>
  </main>

  <Footer />
</template>
