<script setup lang="ts">
import { ref, computed } from "vue";
import type { MachineSession } from "../../composables/useMachineSessions";

const props = defineProps<{
  name: string;
  type: string;
  sessions?: MachineSession[];
}>();

const emit = defineEmits<{
  join: [sessionId: number];
}>();
const selectedDate = ref("");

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
  <h1>{{ name }}</h1>
  <p>Type: {{ type }}</p>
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
      <button type="button" @click="emit('join', session.id)">Join</button>
    </details>
  </div>
  <nav>
    <RouterLink to="/MachineTime">Back to machines</RouterLink>
  </nav>
</template>
