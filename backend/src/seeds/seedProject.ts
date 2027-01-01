import { AppDataSource } from "../data-source.js";
import { Project } from "../models/project.js";
import { User } from "../models/user.js";

async function seedProjects() {
    const projectRepository = AppDataSource.getRepository(Project);
    const userRepository = AppDataSource.getRepository(User);

    const count = await projectRepository.count();
    console.log("seedProjects count : ", count);

    if (count > 0) return;

    const existingUsers = await userRepository.find({ take: 1 });
    let owner: User | undefined = existingUsers[0];

    if (!owner) {
        owner = await userRepository.save(
            userRepository.create({
                name: "Seed User",
                email: "seed-user@example.com",
                password_hash: "changeme123",
                role: "user",
            })
        );
    }

    const seedData: Array<Omit<Project, "id">> = [
        {
            name: "Desk Organizer",
            description: "Compacte houten bureau-organizer met vakken voor pennen en kabels.",
            tools: ["Sander", "Drill", "Clamps"],
            webAddress: "https://example.com/desk-organizer",
            timePerTool: 1.5,
            status: "published",
            user: owner,
        },
        {
            name: "LED Lamp Stand",
            description: "Minimalistische lampvoet met verborgen kabelgoot.",
            tools: ["Calipers", "Soldering Irons", "Glue Gun"],
            webAddress: "https://example.com/led-lamp-stand",
            timePerTool: 2.0,
            status: "published",
            user: owner,
        },
        {
            name: "Headphone Hook",
            description: "Stevige klemhaak voor onder het bureau.",
            tools: ["Clamps", "Sander"],
            webAddress: "https://example.com/headphone-hook",
            timePerTool: 0.5,
            status: "published",
            user: owner,
        },
        {
            name: "wooden box",
            description: "Afsluitbare doos voor stekkerdozen en adapters.",
            tools: ["Drill", "Glue Gun"],
            webAddress: "https://example.com/wooden-box",
            timePerTool: 1.2,
            status: "active",
            user: owner,
        },
    ] as unknown as Array<Omit<Project, "id">>;

    const projects = projectRepository.create(seedData);
    await projectRepository.save(projects);
    console.log("Seeded Projects");
}

export { seedProjects };