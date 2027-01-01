<script setup lang="ts">
import { ref } from "vue";

const startTime = ref("");
const endTime = ref("");

const emit = defineEmits<{
  add: [startTime: string, endTime: string];
}>();

function submitBooking() {
  emit("add", startTime.value, endTime.value);
}
</script>

<template>
  <h2>Book a machine</h2>

  <form @submit.prevent="submitBooking">
    <div>
      <label for="booking-start">Start time:</label>
      <input id="booking-start" type="datetime-local" v-model="startTime" required />
    </div>

    <div>
      <label for="booking-end">End time:</label>
      <input id="booking-end" type="datetime-local" v-model="endTime" required />
    </div>

    <button type="submit">Book machine</button>
  </form>
</template>
