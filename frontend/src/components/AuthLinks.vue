<script setup lang="ts">
import { useAuth } from '@/composables/UseAuth'
const { isLoggedIn, logout } = useAuth()
</script>

<template>
  <template v-if="!isLoggedIn">
    <li><router-link to="/login">Login</router-link></li>
    <li><router-link to="/register">Register</router-link></li>
  </template>
  <li v-else>
    <a href="#" @click.prevent="logout">Logout</a>
  </li>
</template>