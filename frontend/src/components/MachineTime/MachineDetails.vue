<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import type {
  MachineSession,
  Participant,
  MyAttendance,
} from "../../composables/useMachineSessions";
import { useAuth } from "../../composables/UseAuth";
import type { MachineBooking } from "../../composables/useMachineBookings";

const selectedDate = ref("");

const { userId, isLoggedIn } = useAuth();
const props = defineProps<{
  name: string;
  type: string;
  sessions?: MachineSession[];
  participantsBySession: Record<number, Participant[]>;
  myAttendances: MyAttendance[];
  bookings: MachineBooking[];
  activeTab: "sessions" | "bookings";
}>();

const emit = defineEmits<{
  join: [sessionId: number];
  viewParticipants: [sessionId: number];
  confirmAttendance: [sessionId: number, attendanceId: number];
}>();

const currentTime = ref(Date.now());
let timer: number;

onMounted(() => {
  timer = window.setInterval(() => {
    currentTime.value = Date.now();
  }, 1000);
});

onUnmounted(() => {
  window.clearInterval(timer);
});

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("sv-SE", {
    timeZone: "Europe/Amsterdam",
  });
}

function formatTime(date: string) {
  return new Date(date).toLocaleTimeString("nl-NL", {
    timeZone: "Europe/Amsterdam",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function hasSessionEnded(session: MachineSession) {
  const start = new Date(session.date).getTime();
  const end = start + session.durationMinutes * 60 * 1000;

  return currentTime.value >= end;
}

function hasSessionStarted(session: MachineSession) {
  return currentTime.value >= new Date(session.date).getTime();
}

function getMyAttendance(sessionId: number) {
  return props.myAttendances.find((attendance) => attendance.session.id === sessionId);
}
const filteredSessions = computed(() => {
  const sessions = props.sessions ?? [];

  return sessions.filter((session) => {
    return formatDate(session.date) === selectedDate.value;
  });
});

const sessionDates = computed(() => {
  const dates: string[] = [];

  for (const session of props.sessions ?? []) {
    const date = formatDate(session.date);

    if (!dates.includes(date)) {
      dates.push(date);
    }
  }

  return dates;
});
</script>

<template>
  <!-- Training sessions -->
  <div v-if="activeTab === 'sessions'">
    <h2>Training sessions</h2>

    <p v-if="sessionDates.length === 0">No training sessions available yet.</p>

    <div v-else>
      <label for="session-day">Training dates:</label>

      <select id="session-day" v-model="selectedDate">
        <option value="" disabled>Choose a date</option>

        <option v-for="date in sessionDates" :key="date" :value="date">
          {{ date }}
        </option>
      </select>
    </div>

    <div class="session-list">
      <details v-for="session in filteredSessions" :key="session.id" class="session-card">
        <summary>Date: {{ formatDate(session.date) }} at {{ formatTime(session.date) }}</summary>

        <p>Leader: {{ session.leader.name }}</p>
        <p>Duration: {{ session.durationMinutes }} minutes</p>

        <button
          v-if="
            isLoggedIn &&
            userId !== session.leader.id &&
            !hasSessionStarted(session) &&
            !getMyAttendance(session.id)
          "
          type="button"
          @click="emit('join', session.id)"
        >
          Join
        </button>

        <!-- Attendance status -->
        <div v-if="isLoggedIn && getMyAttendance(session.id)" class="attendance-status">
          <span v-if="getMyAttendance(session.id)?.confirmed" class="confirmed">
            Attendance confirmed
          </span>

          <span v-else-if="hasSessionEnded(session)" class="pending"> Pending confirmation </span>

          <span v-else class="registered">Registered</span>
        </div>

        <!-- Session leader -->
        <button
          v-if="isLoggedIn && userId === session.leader.id"
          type="button"
          @click="emit('viewParticipants', session.id)"
        >
          View participants
        </button>

        <div
          v-if="isLoggedIn && userId === session.leader.id && participantsBySession[session.id]"
          class="participants"
        >
          <h3>Participants ({{ participantsBySession[session.id]?.length ?? 0 }}/20)</h3>

          <p v-if="participantsBySession[session.id]?.length === 0">No participants yet.</p>

          <div
            v-for="participant in participantsBySession[session.id]"
            :key="participant.id"
            class="participant-row"
          >
            <span>{{ participant.user.name }}</span>

            <span :class="participant.confirmed ? 'confirmed' : 'pending'">
              {{ participant.confirmed ? "Confirmed" : "Pending" }}
            </span>

            <button
              v-if="!participant.confirmed && hasSessionEnded(session)"
              class="confirm-button"
              type="button"
              @click="emit('confirmAttendance', session.id, participant.id)"
            >
              Confirm
            </button>
          </div>
        </div>
      </details>
    </div>
  </div>
</template>
