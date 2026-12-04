<script setup lang="ts">
import { ref } from 'vue'
import { useAuth } from '../composables/UseAuth'
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')
const router = useRouter()
const errorMessage = ref('')

async function handleLogin() {
  try {
    await useAuth().login(email.value, password.value

    )
    router.push('/')
  } catch (error) {
    console.error('Login failed:', error)
    errorMessage.value = 'Login failed. Please check your credentials and try again.'

  }
}
</script>
<template>
  <div class="login-container">
    <h2>Login</h2>
    <form @submit.prevent="handleLogin()">
      <div>
        <label for="email">Email:</label>
        <input type="email" v-model="email" required />
      </div>
      <div>
        <label for="password">Password:</label>
        <input type="password" v-model="password" required />
      </div>
      <button type="submit">Login</button>
    </form>
    <div v-if="errorMessage" class="error-message">
      {{ errorMessage }}
    </div>
  </div>
</template>

<style scoped>
    .login-container {
    max-width: 400px;
    margin: 0 auto;
    padding: 2rem;
    border: 1px solid var(--color-border);
    border-radius: 8px;
    background-color: var(--color-background);
    }
  
  .error-message {
    color: red;
  }
</style>