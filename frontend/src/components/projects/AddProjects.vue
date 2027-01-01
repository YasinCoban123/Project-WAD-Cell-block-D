<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import type { ProjectType } from '../../types/ProjectType';
import Navbar from '../Navbar.vue'
import Footer from '../Footer.vue'
import { useProjects } from '../../composables/useProjects.ts';
import { useMachines } from '../../composables/useMachines.ts';
import { useRouter } from 'vue-router';

const router = useRouter();


const { addProject, myProjects, fetchMyProjects } = useProjects();
const { machines, fetchMachines } = useMachines();

const hasActive = computed(() => myProjects.value.some(p => p.status === 'active'));

onMounted(() => {
  fetchMachines();
  fetchMyProjects();
});

const projectName = ref('');
const projectDescription = ref('');
const projectTools = ref('');
const webAddress = ref('');
const timePerTool = ref(0);
const projectStatus = ref<'active' | 'published'>('active');

const resetForm = () => {
  projectName.value = '';
  projectDescription.value = '';
  projectTools.value = '';
  UsedMachines.value = [];
  webAddress.value = '';
  timePerTool.value = 0;
  projectStatus.value = 'active';
};
const error = ref('');

const UsedMachines = ref<{ name: string; hours: number }[]>([]);
const Machinechosen = ref('');

const addPickedMachine = () => {
  if (Machinechosen.value && !UsedMachines.value.some(m => m.name === Machinechosen.value)) {
    UsedMachines.value.push({ name: Machinechosen.value, hours: 0 });
  }
  Machinechosen.value = '';
};

const removeMachine = (name: string) => {
  UsedMachines.value = UsedMachines.value.filter(m => m.name !== name);
};

const submitProject = async () => {
  error.value = '';
  if (UsedMachines.value.length === 0) {
    error.value = 'Choose at least one machine';
    return;
  }
  const newProject: Omit<ProjectType, 'id'> = {
    name: projectName.value,
    description: projectDescription.value,
    tools: UsedMachines.value.map(m => m.name),
    webAddress: webAddress.value,
    timePerTool: UsedMachines.value.reduce((sum, m) => sum + m.hours, 0),
    status: projectStatus.value
  };

  try {
    await addProject(newProject);
    router.push('my-projects');
    resetForm();
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Something went wrong';
  }
};

</script>



<template>
      <Navbar/>
    <div class="add-project-center">
  <h1>Projects</h1>
  <h2>On this page you can create your own projects.</h2>

  <div v-if="hasActive" class="warning">
    <p>Je hebt al een actief project. Publiceer dat eerst voordat je een nieuw project aanmaakt.</p>
    <button @click="router.push('/my-projects')">Ga naar mijn projecten</button>
  </div>

  <div v-else class="upload-section">
    <div class="upload-header">
      <h3>Upload your project!</h3>
    </div>
    <form @submit.prevent="submitProject">
      <label for="project_name">Project Name:</label>
      <input type="text" id="project_name" v-model="projectName" required><br><br>

      <label for="project_description">Project Description:</label><br>
      <textarea id="project_description" v-model="projectDescription" rows="4" cols="50" required></textarea><br><br>

      <!-- <label for="project_tools">Project tools used:</label>
      <input type="text" id="project_tools" v-model="projectTools" required><br><br> -->

      <label for="project_machines">Project machines used:</label>
      <select id="project_machines" v-model="Machinechosen" @change="addPickedMachine">
        <option value="" disabled>what machines did you use?</option>
        <option v-for="machine in machines" :key="machine.id" :value="machine.name">{{ machine.name }}</option>
      </select><br><br>

      <div v-for="machine in UsedMachines" :key="machine.name">
        {{ machine.name }}:
        <input type="number" v-model="machine.hours" step="0.1" min="0.1" required> hours
        <button type="button" @click="removeMachine(machine.name)">Remove</button>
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
  </div>
    <Footer/>
</template>



<style scoped>

.add-project-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.upload-header {
  text-align: center;

}
</style>