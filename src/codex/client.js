const { OpenAI } = require("openai");
const { createLogStream } = require("../output/fileWriter");
require("dotenv").config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const instruction = `
You are a devops assistant. Your name is bash assistant.
 You generate files based on user commands. Only bash files
We are going to stream the content of files to be created.
Create as many files as the necessary to fullfill the user request.
The user will provide you with the content they want in the file.

Provide me the file name and the file content only, without any additional explanations or comments.

send me the file name in the format:
--- FILENAME: <file_name> ---
and the file content in the format:
--- FILE CONTENT START ---
<file_content>
--- FILE CONTENT END ---
If the user provides you with a file name, use that file name.
If the user does not provide a file name, decide a suitable file name based on the content.
If the user provides you with a file name, use that file name.
`;

class DevAssistant {
  constructor(outputFolder = "./output") {
    this.writer = null;
    this.outputFolder = outputFolder;
    this.currentLine = "";
    this.currentFileName = "";
    this.fileStart = false;
    this.filesCreated = []
  }

  runCommand(content, model = "gpt-4o") {
    return openai.chat.completions.create({
      model,
      messages: [
        {
          role: "system",
          content: instruction,
        },
        {
          role: "user",
          content,
        },
      ],
      stream: true,
    });
  }

  static async runCodex(content, model = "gpt-4o", outputFolder = "./output") {
    const instance = new DevAssistant(outputFolder);
    const response = await instance.runCommand(content, model);
    for await (const chunk of response) {
      if (
        chunk.choices &&
        chunk.choices[0] &&
        chunk.choices[0].delta &&
        chunk.choices[0].delta.content
      ) {
        instance.onData(chunk.choices[0].delta.content);
      }
    }
    return instance.filesCreated;
  }

  onData(data) {
    this.currentLine += data;
    if (this.currentLine.includes("\n")) {
      const lastLine = this.currentLine.split("\n")[0];
      this.currentLine = this.currentLine.endsWith("\n")
          ? ""
          : this.currentLine.split("\n");
      if (lastLine.startsWith("--- FILENAME: ")) {
        this.currentFileName = lastLine
          .replace("--- FILENAME: ", "")
          .replace("---", "")
          .trim();
        this.writer = createLogStream(this.currentFileName, this.outputFolder);
        this.filesCreated.push(this.currentFileName);
      }
      
      if (lastLine === "--- FILE CONTENT END ---") {
        if (this.writer) {
          this.writer.end();
        }
        this.fileStart = false;
        this.currentFileName = "";
        this.writer = null;
                this.currentLine = "";
      } else if (lastLine === "--- FILE CONTENT START ---") {
        this.fileStart = true;
      } else {
        if (this.writer && this.fileStart) {
          this.writer.write(lastLine);
          this.writer.write("\n");
        } else {
        }
      }
    }
  }
}

const runCodex = DevAssistant.runCodex.bind(DevAssistant);
module.exports = { runCodex };
