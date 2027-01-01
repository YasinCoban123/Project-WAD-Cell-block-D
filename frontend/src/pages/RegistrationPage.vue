<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import Navbar from "../components/Navbar.vue";
import Footer from "../components/Footer.vue";

const username = ref("");
const email = ref("");
const password = ref("");
const router = useRouter();
const errorMessage = ref("");

async function handleRegister() {
  errorMessage.value = "";
  try {
    const response = await fetch("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: username.value,
        email: email.value,
        password: password.value,
      }),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || "Registration failed");
    }

    router.push("/");
  } catch (error) {
    console.error("Registration failed:", error);
    errorMessage.value = error instanceof Error ? error.message : "Registration failed";
  }
}
</script>
<template>
  <Navbar />
  <div class="login-container">
    <h2>Register</h2>
    <form @submit.prevent="handleRegister()">
      <div>
        <label for="username">Username:</label>
        <input type="text" v-model="username" required />
      </div>
      <div>
        <label for="email">Email:</label>
        <input type="email" v-model="email" required />
      </div>
      <div>
        <label for="password">Password:</label>
        <input type="password" v-model="password" required />
      </div>
      <button type="submit">Register</button>
    </form>
    <div v-if="errorMessage" class="error-message">
      {{ errorMessage }}
    </div>
  </div>
  <Footer />
</template>

<style scoped>
.login-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  top: 20vh;
  max-width: 400px;
  margin: 0 auto;
  padding: 2rem;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  /* Version 1 */
  /* background-color: rgb(251, 145, 31); */

  /* Version 2 */
  background-color: var(--blok-light-green);
}

.error-message {
  color: red;
}
</style>
