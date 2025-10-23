import fs from "fs";
import path from "path";
import autocompletePrompt from "inquirer-autocomplete-prompt";

const MODULES_DIR = "src/features";

/**
 * Get the list of directories in the MODULES_DIR
 * @param {string} dirPath - The path to the directory to search for modules
 * @returns {string[]} - The list of directories in the MODULES_DIR
 */
const getDirectoryList = (dirPath) => {
    if (!fs.existsSync(dirPath)) {
        return [];
    }

    return fs
        .readdirSync(dirPath, { withFileTypes: true })
        .filter((file) => file.isDirectory())
        .map((file) => file.name);
};

/**
 * The list of directories in the MODULES_DIR
 * @type {string[]}
 */
const moduleList = getDirectoryList(MODULES_DIR);

/**
 * Search the list of directories in the MODULES_DIR
 * @param {string} search - The search term
 * @returns {string[]} - The list of directories in the MODULES_DIR that match the search term
 */
const searchDirectoryList = (search) => {
    if (!search || search.length === 0) {
        return moduleList;
    }
    return moduleList.filter((file) => file.includes(search));
};

export default function (plop) {
    // Enable built-in helpers like `pascalCase`, etc.
    plop.setDefaultInclude({ helpers: true });
    // Use the autocomplete prompt type
    plop.setPrompt("autocomplete", autocompletePrompt);

    // Define the generator
    plop.setGenerator("component", {
        description: "Generate a new React component inside a feature module",

        prompts: [
            {
                type: "autocomplete",
                name: "module",
                message: "Select an existing module (or type a new one):",
                source: async (answersSoFar, input) => searchDirectoryList(input),
            },
            {
                type: "input",
                name: "name",
                message: "Component name (PascalCase, e.g., CloseButton):",
                validate: (value) => {
                    if (!/^[A-Z][A-Za-z0-9]*$/.test(value)) {
                        return "Component name must be in PascalCase (e.g., CloseButton)";
                    }
                    return true;
                },
            },
        ],

        actions: (answers) => {
            const kebabModule = plop.getHelper("kebabCase")(answers.module);
            const pascalName = plop.getHelper("pascalCase")(answers.name);

            const moduleDir = path.join("src/features", kebabModule);
            const componentsDir = path.join(moduleDir, "components");

            // If the module folder doesn’t exist, create it
            if (!fs.existsSync(moduleDir)) {
                fs.mkdirSync(moduleDir, { recursive: true });
            }
            if (!fs.existsSync(componentsDir)) {
                fs.mkdirSync(componentsDir, { recursive: true });
            }

            const destFile = path.join(componentsDir, `${pascalName}.tsx`);

            if (fs.existsSync(destFile)) {
                throw new Error(`❌ Component already exists: ${destFile}`);
            }

            return [
                {
                    type: "add",
                    path: destFile,
                    templateFile: "templates/component.tsx.hbs",
                },
            ];
        },
    });
}
