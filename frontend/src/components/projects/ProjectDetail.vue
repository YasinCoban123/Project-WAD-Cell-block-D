<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import type { ProjectType } from '../../types/ProjectType';
import { useProjects } from '../../composables/useProjects.ts';
import Navbar from '../Navbar.vue'
import Footer from '../Footer.vue'

const route = useRoute();
const { getProject } = useProjects();

const project = ref<ProjectType | null>(null);
const error = ref('');

onMounted(async () => {
  try {
    project.value = await getProject(Number(route.params.id));
  } catch {
    error.value = 'Project not found.';
  }
});
</script>

<template>
  <Navbar />
  <p v-if="error">{{ error }}</p>

  <div class="project-detail" v-if="project">
    <h1>{{ project.name }}</h1>
    <p>{{ project.description }}</p>
    <a :href="project.webAddress" target="_blank">{{ project.webAddress }}</a>

   <h2>Machines used</h2>
    <li v-for="machine in project.tools" :key="machine">{{ machine }}</li>
    <p>Total time: {{ project.timePerTool }} hours</p>
  </div>
  <Footer />
</template>

<style scoped>

.project-detail {
  text-align: center;
}

</style>