<script setup lang ="ts">
import { ref, computed } from 'vue';
import type { ProjectType } from '../../types/ProjectType';
import { useProjects } from '../../composables/useProjects.ts';
import { onMounted } from 'vue';
import Navbar from '../Navbar.vue'
import Footer from '../Footer.vue'

const {
  projects,
  editingProject,
  deleteProjects,
  updateProjects,
  handleUpdate, 
  startEditing, 
  cancelEdit,
  fetchProjects,
} = useProjects();



const search = ref('');
const currentPage = ref(1);
const perPage = 10;

const totalPages = computed(() =>
  Math.max(1, Math.ceil(projects.value.length / perPage))
);

const paginatedProjects = computed(() => {
  const start = (currentPage.value - 1) * perPage;
  return projects.value.slice(start, start + perPage);
});

const handleSearch = async () => {
  currentPage.value = 1;
  await fetchProjects(search.value);
};

onMounted(fetchProjects)

</script>
<template>
    <Navbar />
    <h1 class="projects-title">Projects</h1>
    <p class="projects-title">On this page you can find inspiring projects of everyone who used Blok D utensils.</p>

    <form @submit.prevent="handleSearch" class="search-bar">
        <input v-model="search" type="search" placeholder="Search projects..." />
        <button type="submit">Search</button>
    </form>

    <div class="projects-grid">
        <div v-for="project in paginatedProjects" :key="project.id" class="project-card">
        <h3>{{ project.name }}</h3>
        <p>{{ project.description }}</p>
        <a :href="project.webAddress" target="_blank">{{ project.webAddress }}</a>
        <h3><router-link :to="`/projects/${project.id}`">see more details about this project</router-link></h3>
        </div>
    </div>

    <div v-if="totalPages > 1" class="pagination">
        <button :disabled="currentPage <= 1" @click="currentPage--">Vorige</button>
        <span>Pagina {{ currentPage }} van {{ totalPages }}</span>
        <button :disabled="currentPage >= totalPages" @click="currentPage++">Volgende</button>
    </div>

    <nav class="sidebar">
        <ul>
        <li><router-link to="/my-projects" class="myprojects">My Projects</router-link></li>
        <li><router-link to="/add-project" class="addprojectbtn">Add Your Project</router-link></li>

        </ul>
    </nav>
    <Footer />
</template>

<style scoped>

.projects-title {
    text-align: center;
    margin-bottom: 20px;
}

.projects-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
}

.project-card {
    border: 1px solid black;
    border-radius: 8px;
    padding: 16px;
    margin: 0;
    background-color: white;
    box-shadow: 0 2px 4px #3a5a40;
    color: #3a5a40;
}

.project-card a {
    text-align: right;
    display: block;
    color: blue;
    text-decoration: none;
}


</style>