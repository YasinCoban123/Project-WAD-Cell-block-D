import { ref } from 'vue';
import type { ProjectType } from '../types/ProjectType'; 

const API_URL = 'http://localhost:3000/api/projects';

const projects = ref<ProjectType[]>([]);
const editingProject = ref<ProjectType | null>(null);

export function useProjects() {
  const fetchProjects = async () => {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    projects.value = await response.json();
  };

  const addProject = async (projectData: Omit<ProjectType, 'id'>) => {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(projectData),
    });
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      const saved = await response.json();
    projects.value.push(saved);
  };

const deleteProjects = async (id: number) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  projects.value = projects.value.filter(p => p.id !== id)
}

const updateProjects = async (project: ProjectType) => {
  const response = await fetch(`${API_URL}/${project.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(project),
  });
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  const updated = await response.json();
  const index = projects.value.findIndex(p => p.id === project.id);
  if (index !== -1) {
    projects.value[index] = updated;
  }
}

const handleUpdate = async (project: ProjectType) => {
  await updateProjects(project)
  cancelEdit()
}


const startEditing = (project: ProjectType) => {
  editingProject.value = { ...project }
}

const cancelEdit = () => {
  editingProject.value = null
}
  return {
    projects,
    editingProject,
    fetchProjects,
    addProject,
    deleteProjects,
    updateProjects,
    handleUpdate,
    startEditing,
    cancelEdit
  };
}
