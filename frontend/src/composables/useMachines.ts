import { ref, watch } from "vue";
import berthaImage from "../assets/img/Bertha.jpeg";
import SparkImage from "../assets/img/Spark.webp";
import atlasImage from "../assets/img/Atlas.jpeg";
import orbitImage from "../assets/img/Orbit.jpg";
import pixelImage from "../assets/img/Pixel.jpg";
import boltImage from "../assets/img/Bolt.jpg";
import echoImage from "../assets/img/Echo.jpg";
import stitchImage from "../assets/img/Stitch.png";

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
function handleAdd(name: string, type: string, image: File | null) {
  async function saveMachine(imageData: string | null) {
    try {
      const response = await fetch("http://localhost:3000/api/machines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          type,
          status: MachineStatus.InService,
          image: imageData,
        }),
      });

      if (!response.ok) {
        throw new Error(`Could not add machine: ${response.status}`);
      }

      const savedMachine = await response.json();
      machines.value.push({ ...savedMachine, image: savedMachine.image ?? "" });
    } catch (error) {
      console.error(error);
      alert("Could not add the machine.");
    }
  }

  if (image === null) {
    void saveMachine(null);
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    void saveMachine(String(reader.result));
  };
  reader.onerror = () => alert("Could not read the image.");
  reader.readAsDataURL(image);
}
function changeMachineStatus(id: number) {
  const machine = machines.value.find((ma) => ma.id === id);

  if (!machine) return;

  if (machine.status === MachineStatus.InService) {
    machine.status = MachineStatus.OutOfService;
  } else {
    machine.status = MachineStatus.InService;
  }
}
function deleteMachine(id: number) {
  if (protectedMachineIds.includes(id)) {
    alert("This machine cannot be deleted. Change its status instead.");
    return;
  }

  machines.value = machines.value.filter((machine) => {
    return machine.id !== id;
  });
}

function getMachine(id: number) {
  return machines.value.find((machine) => machine.id === id);
}

async function fetchMachines() {
  try {
    const response = await fetch("http://localhost:3000/api/machines");

    if (!response.ok) {
      throw new Error(`Could not load machines: ${response.status}`);
    }

    type MachineCard = (typeof machines.value)[number];
    const machinesFromApi: (Omit<MachineCard, "image"> & {
      image: string | null;
    })[] = await response.json();
    const serverIds = new Set(machinesFromApi.map((machine) => machine.id));
    const localMachines = machines.value.filter((machine) => !serverIds.has(machine.id));

    const machinesWithImages = machinesFromApi.map((machine) => {
      const match = machines.value.find((item) => item.id === machine.id);
      return { ...machine, image: machine.image ?? match?.image ?? "" };
    });

    machines.value = [...machinesWithImages, ...localMachines];
  } catch (error) {
    console.error("Could not load machines:", error);
  }
}

async function initMachines() {
  await fetchMachines();
}

export function useMachines() {
  return {
    machines,
    handleAdd,
    changeMachineStatus,
    deleteMachine,
    MachineStatus,
    getMachine,
    initMachines,
  };
}
