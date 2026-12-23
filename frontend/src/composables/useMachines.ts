import { ref } from "vue";
import berthaImage from "../assets/img/Bertha.jpeg";
import SparkImage from "../assets/img/Spark.webp";
import atlasImage from "../assets/img/Atlas.jpeg";
import orbitImage from "../assets/img/Orbit.jpg";
import pixelImage from "../assets/img/Pixel.jpg";
import boltImage from "../assets/img/Bolt.jpg";
import echoImage from "../assets/img/Echo.jpg";
import stitchImage from "../assets/img/Stitch.png";
import { useAPI } from "./UseAPI";

enum MachineStatus {
  InService = "In service",
  OutOfService = "Out of service",
}
type Machine = {
  id: number;
  name: string;
  type: string;
  status: MachineStatus;
  image: string | null;
};

const machineImages: Record<number, string> = {
  1: berthaImage,
  2: SparkImage,
  3: atlasImage,
  4: atlasImage,
  5: orbitImage,
  6: pixelImage,
  7: boltImage,
  8: echoImage,
  9: stitchImage,
};

const machines = ref<Machine[]>([]);

function getMachine(id: number) {
  return machines.value.find((machine) => machine.id === id);
}

export function useMachines() {
  const { request } = useAPI();

  async function fetchMachines() {
    try {
      const machinesFromApi = await request<Machine[]>("/api/machines");

      machines.value = machinesFromApi.map((machine) => {
        return {
          ...machine,
          image: machine.image ?? machineImages[machine.id] ?? "",
        };
      });
    } catch (error) {
      console.error("Could not load machines:", error);
    }
  }
  function handleAdd(name: string, type: string, image: File | null) {
    if (image === null) {
      alert("Choose an image first");
      return;
    }

    const reader = new FileReader();

    reader.onload = async () => {
      const imageUrl = reader.result as string;

      try {
        const savedMachine = await request<Machine>("/api/machines", {
          method: "POST",
          body: JSON.stringify({
            name,
            type,
            status: MachineStatus.InService,
            image: imageUrl,
          }),
        });
        machines.value.push({ ...savedMachine, image: savedMachine.image ?? imageUrl });
      } catch (error) {
        console.error(error);
        alert("Could not add the machine.");
      }
    };

    reader.readAsDataURL(image);
  }

  async function changeMachineStatus(id: number) {
    const machine = getMachine(id);
    if (!machine) return;

    const status =
      machine.status === MachineStatus.InService
        ? MachineStatus.OutOfService
        : MachineStatus.InService;

    try {
      const updatedMachine = await request<{ status: MachineStatus }>(`/api/machines/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      machine.status = updatedMachine.status;
    } catch (error) {
      console.error("Could not change machine status:", error);
      alert("Could not change machine status.");
    }
  }
  async function deleteMachine(id: number) {
    const confirmed = window.confirm("Are you sure you want to delete this machine?");

    if (!confirmed) {
      return;
    }
    try {
      await request<void>(`/api/machines/${id}`, {
        method: "DELETE",
      });

      machines.value = machines.value.filter((machine) => machine.id !== id);
    } catch (error) {
      console.error("Could not delete machine:", error);
      alert("Could not delete the machine.");
    }
  }

  return {
    machines,
    handleAdd,
    changeMachineStatus,
    deleteMachine,
    MachineStatus,
    getMachine,
    fetchMachines,
  };
}
