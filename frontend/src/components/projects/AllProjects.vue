<script setup lang ="ts">

import { ref, watch, onMounted } from 'vue';
import type { ProjectType } from '../../types/ProjectType';
import Navbar from '../Navbar.vue'
import Footer from '../Footer.vue'
import { useProjects } from '../../composables/useProjects.ts';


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

onMounted(fetchProjects)


</script>

<template>
        <Navbar/>
        <h1>All Projects</h1>
        <p>On this page you can find inspiring projects of everyone who used Blok D utensils.</p>
        <div class="projects-grid">
          <div v-for="project in projects" :key="project.id" class="project-card">
          <template v-if="editingProject && editingProject.id === project.id">
              <input v-model="editingProject.name" />
              <textarea v-model="editingProject.description"></textarea>
              <input v-model="editingProject.webAddress" />
              <button v-if="editingProject.status === 'active'" @click="editingProject.status = 'published'">Publish</button>
            <p v-else>Status: published</p>
              <button @click="handleUpdate(editingProject)">Save</button>
              <button @click="cancelEdit">Cancel</button>
          </template>
          <template v-else>
                <h3>{{ project.name }}</h3>
                <p>{{ project.description }}</p>
                <a :href="project.webAddress" target="_blank">{{ project.webAddress }}</a>
                <button v-if="project.status === 'active'" @click="startEditing(project)">Edit</button>
                <button v-if="project.status === 'active'" @click="deleteProjects(project.id)">Delete</button>
          </template>
          </div>
        </div>

        <nav class="sidebar">
            <ul>
                <li><router-link to="/add-project" class="addprojectbtn">Add Your Project</router-link></li>
                <li><router-link to="/projects" class="allprojects">Published Projects</router-link></li>
                <li><router-link to="/my-projects" class="myprojects">My Projects</router-link></li>
            </ul>
        </nav>
  <Footer/>
</template>

<style scoped>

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
    background-color: rgb(251, 145, 31);
    box-shadow: 0 2px 4px rgb(251, 145, 31);
    color: rgb(0, 5, 5);
}

</style>