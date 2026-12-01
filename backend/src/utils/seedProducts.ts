import { AppDataSource } from "../data-source.js";
import { Category } from "../models/Category.js";

async function seedProducts() {
    const categoryRepository = AppDataSource.getRepository(Category);
    const count = await categoryRepository.count();
    console.log("seedCategories count : ", count)

    // already seeded, early return to prevent dupes
    if (count > 0) return;
    console.log("Seeded Categories");
}

export {seedProducts}