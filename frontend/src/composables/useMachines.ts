import { ref, watch } from "vue";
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

const protectedMachineIds = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const machines = ref([
  {
    id: 1,
    name: "Bertha",
    type: "Laser cutter",
    image: berthaImage,
    status: MachineStatus.InService,
  },
  {
    id: 2,
    name: "Spark",
    type: "Laser cutter",
    image: SparkImage,
    status: MachineStatus.InService,
  },
  {
    id: 3,
    name: "Atlas",
    type: "3D printer",
    image: atlasImage,
    status: MachineStatus.InService,
  },
  {
    id: 4,
    name: "Nova",
    type: "3D printer",
    image: atlasImage,
    status: MachineStatus.InService,
  },
  {
    id: 5,
    name: "Orbit",
    type: "3D printer",
    image: orbitImage,
    status: MachineStatus.InService,
  },
  {
    id: 6,
    name: "Pixel",
    type: "3D printer",
    image: pixelImage,
    status: MachineStatus.InService,
  },
  {
    id: 7,
    name: "Bolt",
    type: "3D printer",
    image: boltImage,
    status: MachineStatus.InService,
  },
  {
    id: 8,
    name: "Echo",
    type: "3D printer",
    image: echoImage,
    status: MachineStatus.InService,
  },
  {
    id: 9,
    name: "Stitch",
    type: "Embroidery machine",
    image: stitchImage,
    status: MachineStatus.InService,
  },
]);

const savedMachines = localStorage.getItem("machines");

if (savedMachines !== null) {
  machines.value = JSON.parse(savedMachines);
}

watch(
  machines,
  (latest) => {
    localStorage.setItem("machines", JSON.stringify(latest));
  },
  { deep: true },
);

function deleteMachine(id: number) {
  if (protectedMachineIds.includes(id)) {
    alert("This machine cannot be deleted. Change its status instead.");
    return;
  }

  machines.value = machines.value.filter((machine) => machine.id !== id);
}

function getMachine(id: number) {
  return machines.value.find((machine) => machine.id === id);
}

export function useMachines() {
  const { request } = useAPI();
  type MachineCard = (typeof machines.value)[number];
  async function fetchMachines() {
    try {
      const machinesFromApi = await request<Omit<MachineCard, "image">[]>("/api/machines");

      const serverIds = new Set(machinesFromApi.map((machine) => machine.id));
      const localMachines = machines.value.filter((machine) => !serverIds.has(machine.id));

      const machinesWithImages = machinesFromApi.map((machine) => {
        const match = getMachine(machine.id);
        return { ...machine, image: match?.image ?? "" };
      });

      machines.value = [...machinesWithImages, ...localMachines];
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
        const savedMachine = await request<Omit<MachineCard, "image">>("/api/machines", {
          method: "POST",
          body: JSON.stringify({
            name,
            type,
            status: MachineStatus.InService,
          }),
        });
        machines.value.push({ ...savedMachine, image: imageUrl });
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
