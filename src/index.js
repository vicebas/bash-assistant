const { runCodex } = require('./codex/client');
const promptCreate = require('./utils/promptCreate');
const defaultArgs = {
  "-m": { description : "Model to use", default: "gpt-4o", alias: "--model", key: "model", boolean : false },
  "-p": { description : "Prompt to send to the model", default: "", alias: "--prompt", key: "prompt", boolean : false },
  "-o": { description : "Output folder for generated files", default: "./output", alias: "--output", key: "outputFolder", boolean : false },

  "--help": { description : "Show help message" , alias: "-h" , key: "help", boolean : true },
  "--version": { description : "Show version information", key: "version", boolean : true },
  "--example": { description : "Show example usage", key: "example", boolean : true }

}

const helpMessage = `Usage: codex-terminal [options]
Options:
  -m, --model <model>       Model to use (default: gpt-4o)
  -p, --prompt <prompt>     Prompt to send to the model (default: "")
  -o, --output <outputFolder> Output folder for generated files (default: ./output)
  -h, --help                    Show this help message
  --version                 Show version information
  --example                 Show example usage
`;


const exampleUsage = {
  command: "bash-assistant -m gpt-4o -p 'Create a script to find the biggests files in this directory, recursively.'",
  description: "This command sends a prompt to the gpt-4o model asking for the biggest files in the current directory.",
  prompt: "Create a script to find the biggest files in this directory, recursively."
}


function getArgs() {
  const parsedArgs = {};
  const args = process.argv.slice(2);
  const params = {}
  args.forEach((arg, index) => {
    if (args[index + 1] && !args[index + 1].startsWith('-')) {

      parsedArgs[arg] = args[index + 1];
    } else {
      parsedArgs[arg] = true;
    }
  });
  Object.keys(defaultArgs).forEach((key) => {
    if (!parsedArgs[key] && !parsedArgs[defaultArgs[key].alias]) {
      parsedArgs[key] = defaultArgs[key].default;
    }
    const arg = parsedArgs[key] || parsedArgs[defaultArgs[key].alias];
    if (arg !== undefined) {
      if (defaultArgs[key].boolean) {
        params[defaultArgs[key].key] = true;
      } else {
        params[defaultArgs[key].key] = arg;
      }
    } else {
      params[defaultArgs[key].key] = defaultArgs[key].default;
    }
  });
  return params;
}


const main = async () => {
  const args = getArgs()
  if (args.help) {
    console.log(helpMessage);
    return;
  }
  if (args.version) {
    console.log('bash-assistant version 1.0.0');
    return;
  }
  if (args.example) {
    console.log(`Example usage:\n${exampleUsage.command}`);
    args.prompt = exampleUsage.prompt;

    
  }
  let { model, prompt } = args;
  if(!prompt || prompt.trim() === "") {
    const userInput = await promptCreate('What do you want to bash assistant to generate? \n ');
    prompt = userInput;
  }
  console.log(`\n Generating files based on your input: ${prompt}`);
  console.log(`\n`)
  const filesCreated = await runCodex(prompt, model, args.outputFolder);
  for (const file of filesCreated) {
    console.log(`File created: ${file}`);
  }

}

module.exports = main;