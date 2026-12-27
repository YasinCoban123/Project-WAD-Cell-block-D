<script setup lang="ts">
import Navbar from "../Navbar.vue";
import Footer from "../Footer.vue";
import { useRoute } from "vue-router";
import { useMachines } from "../../composables/useMachines.ts";
import { computed, onMounted } from "vue";
import { useMachineSessions } from "../../composables/useMachineSessions.ts";
import MachineDetails from "./MachineDetails.vue";
import SessionForm from "./SessionForm.vue";

const result = useMachines();
onMounted(result.fetchMachines);
const getMachine = result.getMachine;
const sessionResult = useMachineSessions();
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
});

async function addSession(date: string, durationMinutes: number) {
  if (!machine.value) return;

  const added = await handleAddSession(machine.value.id, date, durationMinutes);

  if (added) {
    alert("Session added successfully");
  }
}
async function handleJoin(sessionId: number) {
  const joined = await joinSession(sessionId);

  if (joined) {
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
      @join="handleJoin"
    />

    <p v-else>Machine not found</p>
    <SessionForm v-if="machine" :key="machine.id" @add="addSession" />
  </main>
  <Footer />
</template>
