import { AppDataSource } from "../data-source.js";
import { Tool } from "../models/tool.js";

async function seedTools() {
    const toolRepository = AppDataSource.getRepository(Tool);
    const count = await toolRepository.count();
    console.log("seedTools count : ", count);

    // already seeded, early return to prevent dupes
    if (count > 0) return;

    const tools = toolRepository.create([
        { name: "Sander", description: "Schuurmachine", condition: "Goed"},
        { name: "Calipers", description: "Schuifmaat", condition: "Goed"},
        { name: "Clamps", description: "Lijmklemmen", condition: "Goed"},
        { name: "Soldering Irons", description: "Soldeerbouten", condition: "Goed"},
        { name: "Glue Gun", description: "Lijmpistool", condition: "Goed"},
        { name: "Drill", description: "Boormachine", condition: "Goed"},
        { name: "LTG", description: "Low Tier God is a Street Fighter 5 (SFV) player and YouTube streamer known for his rage and funny moments. He is universally hated by the SFV community, as well as the fighting game community in general. He has trash talked well-liked SFV professional players, such as Smug and Snake Eyez. Low Tier God is also hated for banning anyone in his chat who criticizes him, falsely copyright striking the videos of those who criticize him, and for his racist rants where he uses racial slurs against black people.", condition: "Goed"},
    ]);

    await toolRepository.save(tools);
    console.log("Seeded Tools");
}

export { seedTools };