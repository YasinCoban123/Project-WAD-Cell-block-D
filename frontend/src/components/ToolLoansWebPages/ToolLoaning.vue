<script setup lang="ts">
import { useTools } from "@/composables/UseTools.ts";
import Navbar from "../Navbar.vue";
import Footer from "../Footer.vue";
import { onMounted } from "vue";

const { tools, initTools } = useTools();

onMounted(() => {
  initTools();
});
</script>

<template>
  <Navbar />
  <h1 id="Titel">Choose a tool</h1>
  <div class="Tools images">
    <div v-for="tool in tools" :key="tool.id" class="tool-card">
      <router-link :to="`/Tools/${tool.id}`">
        <img class="img-tools" :src="tool.image" :alt="tool.name" />
      </router-link>
      <h2>{{ tool.name }}</h2>
      <p>Conditie: {{ tool.condition }}</p>
    </div>
  </div>

  <Footer />
</template>

<style>
.img-tools {
  height: 220px;
  width: 220px;
  /* Version 1 */
  /* border: 6px solid rgb(255, 162, 0); */

  /* Version 2 */
  border: 3px solid var(--blok-green);
  border-radius: 16px;
  background-image: url("../../assets/img/workbench.jpg");
  background-size: cover;
}

.Tools {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 100px;
  font-size: 15px;
}

#Titel {
  display: flex;
  font-size: 50px;
  justify-content: center;
}

.tool-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.tool-card h2 {
  font-weight: bold;
}
.tool-card {
  margin: 4px 0;
}
</style>
