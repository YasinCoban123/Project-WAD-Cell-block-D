<script setup lang="ts">
import { ref, onMounted } from 'vue';
import type { ProjectType } from '../../types/ProjectType';
import Navbar from '../Navbar.vue'
import Footer from '../Footer.vue'
import { useProjects } from '../../composables/useProjects.ts';
import { useTools } from '../../composables/UseTools.ts';


const { addProject } = useProjects();
const { tools, fetchTools } = useTools();
onMounted(fetchTools);

const projectName = ref('');
const projectDescription = ref('');
const projectTools = ref('');
const webAddress = ref('');
const timePerTool = ref(0);
const projectStatus = ref<'active' | 'published'>('active');
const projects = ref<ProjectType[]>(JSON.parse(localStorage.getItem('projects') || '[]'));

const resetForm = () => {
  projectName.value = '';
  projectDescription.value = '';
  projectTools.value = '';
  UsedTools.value = [];
  webAddress.value = '';
  timePerTool.value = 0;
  projectStatus.value = 'active';
};
const error = ref('');

const UsedTools = ref<{ name: string; hours: number }[]>([]);
const Toolchosen = ref('');

const addPickedTool = () => {
  if (Toolchosen.value && !UsedTools.value.some(t => t.name === Toolchosen.value)) {
    UsedTools.value.push({ name: Toolchosen.value, hours: 0 });
  }
  Toolchosen.value = '';
};

const removeTool = (name: string) => {
  UsedTools.value = UsedTools.value.filter(t => t.name !== name);
};

const submitProject = async () => {
  error.value = '';
  if (UsedTools.value.length === 0) {
    error.value = 'Choose at least one tool';
    return;
  }
  const newProject: Omit<ProjectType, 'id'> = {
    name: projectName.value,
    description: projectDescription.value,
    tools: UsedTools.value.map(t => t.name),
    webAddress: webAddress.value,
    timePerTool: UsedTools.value.reduce((sum, t) => sum + t.hours, 0),
    status: projectStatus.value
  };

  try {
    await addProject(newProject);
    resetForm();
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Something went wrong';
  }
};

</script>



<template>
      <Navbar/>
  <h1>Projects</h1>
  <p>On this page you can find inspiring projects of everyone who used Blok D utensils.</p>

  <div class="upload-section">
    <div>Upload your project!</div>
    <form @submit.prevent="submitProject">
      <label for="project_name">Project Name:</label>
      <input type="text" id="project_name" v-model="projectName" required><br><br>

      <label for="project_description">Project Description:</label><br>
      <textarea id="project_description" v-model="projectDescription" rows="4" cols="50" required></textarea><br><br>

      <!-- <label for="project_tools">Project tools used:</label>
      <input type="text" id="project_tools" v-model="projectTools" required><br><br> -->

      <label for="project_tools">Project tools used:</label>
      <select id="project_tools" v-model="Toolchosen" @change="addPickedTool">
        <option value="" disabled>what tools did you use?</option>
        <option v-for="tool in tools" :key="tool.id" :value="tool.name">{{ tool.name }}</option>
      </select><br><br>

      <div v-for="tool in UsedTools" :key="tool.name">
        {{ tool.name }}:
        <input type="number" v-model="tool.hours" step="0.1" min="0.1" required> hours
        <button type="button" @click="removeTool(tool.name)">Remove</button>
      </div><br>

      <label for="web_adress">Web adress van het design</label>
      <input type="url" id="web_adress" v-model="webAddress" required><br><br>

      <label for="Projectstatus">Status:</label>
      <select id="Projectstatus" v-model="projectStatus" required>
        <option value="active">Active</option>
        <option value="published">Published</option>
      </select><br><br>

      <input type="submit" value="Submit Project" >
      <p v-if="error">{{ error }}</p>
      




    </form>
  </div>
    <Footer/>
</template>



<style scoped>
</style>