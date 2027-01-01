<script setup lang="ts">
import MachineForm from "./MachineForm.vue";
import Navbar from "../Navbar.vue";
import Footer from "../Footer.vue";
import { useMachines } from "../../composables/useMachines.ts";
import { onMounted } from "vue";
import { useAuth } from "../../composables/UseAuth";

const { isAdmin } = useAuth();

const { machines, handleAdd, changeMachineStatus, deleteMachine, MachineStatus, fetchMachines } =
  useMachines();

onMounted(fetchMachines);
</script>

<template>
  <Navbar />

  <main class="machines-page">
    <div class="machines-header">
      <h1>Our Machines</h1>
      <p>Choose a machine to view its details, training sessions and bookings.</p>
    </div>

    <details v-if="isAdmin" class="add-machine-card">
      <summary>＋ Add machine</summary>
      <MachineForm @add="handleAdd" />
    </details>

    <div class="machine-list">
      <div v-for="machine in machines" :key="machine.id" class="machine-item">
        <RouterLink :to="'/MachineTime/' + machine.id" class="machine-link">
          <article class="machine-card">
            <img
              v-if="machine.image"
              class="machine-image"
              :src="machine.image"
              :alt="machine.name + ' - ' + machine.type"
              width="200"
            />

            <div v-else class="machine-image-placeholder">No image</div>

            <h2>{{ machine.name }}</h2>

            <p>{{ machine.type }}</p>

            <p
              class="machine-status"
              :class="{ 'out-of-service': machine.status === MachineStatus.OutOfService }"
            >
              {{ machine.status }}
            </p>
          </article>
        </RouterLink>

        <button type="button" v-if="isAdmin" @click="changeMachineStatus(machine.id)">
          Change status
        </button>

        <button
          type="button"
          v-if="isAdmin"
          class="delete-button"
          @click="deleteMachine(machine.id)"
        >
          Delete
        </button>
      </div>
    </div>
  </main>

  <Footer />
</template>
