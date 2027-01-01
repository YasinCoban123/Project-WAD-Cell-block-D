<script setup lang="ts">
import Navbar from "../Navbar.vue";
import Footer from "../Footer.vue";
import { useRoute } from "vue-router";
import { useMachines } from "../../composables/useMachines.ts";
import { computed, onMounted } from "vue";
import { useMachineSessions } from "../../composables/useMachineSessions.ts";
import MachineDetails from "./MachineDetails.vue";
import SessionForm from "./SessionForm.vue";
const sessionResult = useMachineSessions();
const participantsBySession = sessionResult.participantsBySession;
const fetchParticipants = sessionResult.fetchParticipants;
const confirmAttendance = sessionResult.confirmAttendance;
import { useAuth } from "../../composables/UseAuth";

const result = useMachines();
const { isLoggedIn } = useAuth();
const myAttendances = sessionResult.myAttendances;
const fetchMyAttendances = sessionResult.fetchMyAttendances;
onMounted(result.fetchMachines);
const getMachine = result.getMachine;
const machineSessions = sessionResult.machineSessions;
const fetchSessions = sessionResult.fetchSessions;
const handleAddSession = sessionResult.handleAddSession;
const joinSession = sessionResult.joinSession;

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
  }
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
</script>

<template>
  <Navbar />
  <main>
    <MachineDetails
      v-if="machine"
      :key="machine.id"
      :name="machine.name"
      :type="machine.type"
      :sessions="machineSessions"
      :participants-by-session="participantsBySession"
      :my-attendances="myAttendances"
      @join="handleJoin"
      @view-participants="fetchParticipants"
      @confirm-attendance="confirmAttendance"
    />

    <p v-else>Machine not found</p>
    <SessionForm v-if="machine" :key="machine.id" @add="addSession" />
  </main>
  <Footer />
</template>
