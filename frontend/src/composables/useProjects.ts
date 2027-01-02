import { ref } from 'vue';
import type { ProjectType } from '../types/ProjectType';
import { useAPI } from './UseAPI';

const API_PATH = '/api/projects';

const projects = ref<ProjectType[]>([]);
const editingProject = ref<ProjectType | null>(null);
const myProjects = ref<ProjectType[]>([]);

export function useProjects() {
  const { request } = useAPI();

  const fetchProjects = async (search = '') => {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    projects.value = await request<ProjectType[]>(`${API_PATH}${query}`);
  };

  const getProject = async (id: number) => {
  return await request<ProjectType>(`${API_PATH}/${id}`);
  };


  const fetchMyProjects = async () => {
    myProjects.value = await request<ProjectType[]>(`${API_PATH}/mine`);
  };


  const addProject = async (projectData: Omit<ProjectType, 'id'>) => {
    const saved = await request<ProjectType>(API_PATH, {
      method: 'POST',
      body: JSON.stringify(projectData),
    });
    if (saved.status === 'published') projects.value.push(saved);
    myProjects.value.push(saved);
  };

  const deleteProjects = async (id: number) => {
    await request(`${API_PATH}/${id}`, { method: 'DELETE' });
    projects.value = projects.value.filter(p => p.id !== id);
    myProjects.value = myProjects.value.filter(p => p.id !== id);
  }

  const updateProjects = async (project: ProjectType) => {
    const updated = await request<ProjectType>(`${API_PATH}/${project.id}`, {
      method: 'PUT',
      body: JSON.stringify(project),
    });
    const index = projects.value.findIndex(p => p.id === project.id);
    if (index !== -1) {
      projects.value[index] = updated;
    }
    const myIndex = myProjects.value.findIndex(p => p.id === project.id);
    if (myIndex !== -1) {
      myProjects.value[myIndex] = updated;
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
    myProjects,
    fetchMyProjects,
    fetchProjects,
    getProject,
    addProject,
    deleteProjects,
    updateProjects,
    handleUpdate,
    startEditing,
    cancelEdit
  };
}
