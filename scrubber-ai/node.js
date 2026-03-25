// const { GoogleGenerativeAI } = require("@google/generative-ai");
// const readlineSync = require("readline-sync");
// // Initialize Gemini model with your API key
// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "AIzaSyCL7MJ_XE2OUEMvPZCavMGlvGUNnal9420");
// const model = genAI.getGenerativeModel({ model: "models/gemini-2.5-flash" });

// async function startChat() {
//   console.log("🤖 Gemini Chatbot\nType 'exit' to quit.\n");

//   // ✅ Fix: Properly formatted chat history
//   const chat = model.startChat({
//     history: [
//       {
//         role: "user",
//         parts: [{ text: "You are a helpful assistant chatbot." }],
//       },
//     ],
//   });

//   while (true) {
//     const userInput = readlineSync.question("You: ");
//     if (userInput.toLowerCase() === "exit") break;

//     // Send user message
//     const result = await chat.sendMessage(userInput);
//     const response = result.response.text();
//     console.log(`Gemini: ${response}\n`);
//   }
// }

// startChat();




// import { GoogleGenerativeAI } from '@google/generative-ai';
// import readlineSync from 'readline-sync';
// import chalk from 'chalk';

// // ────────────────────────────────────────────────
// //  Configuration
// // ────────────────────────────────────────────────

// // const API_KEY = process.env.GEMINI_API_KEY;
// const API_KEY = "AIzaSyCL7MJ_XE2OUEMvPZCavMGlvGUNnal9420";

// if (!API_KEY) {
//   console.error(chalk.red('Error: GEMINI_API_KEY environment variable is not set.'));
//   console.log(chalk.dim('Example: export GEMINI_API_KEY=your-key-here'));
//   process.exit(1);
// }

// const genAI = new GoogleGenerativeAI(API_KEY);
// const model = genAI.getGenerativeModel({
//   model: 'gemini-1.5-flash',           // or gemini-1.5-pro / gemini-2.0-flash etc.
//   // generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
// });

// // ────────────────────────────────────────────────
// //  Chat setup
// // ────────────────────────────────────────────────

// const SYSTEM_PROMPT = `
// You are a friendly, concise, and helpful AI assistant.
// Answer naturally, be accurate and stay on topic.
// `.trim();

// async function main() {
//   console.clear();
//   console.log(chalk.cyan('┌────────────────────────────────────────────┐'));
//   console.log(chalk.cyan('│          Gemini Chat  •  Ctrl+C or exit    │'));
//   console.log(chalk.cyan('└────────────────────────────────────────────┘\n'));

//   const chat = model.startChat({
//     history: [
//       {
//         role: 'user',
//         parts: [{ text: SYSTEM_PROMPT }],
//       },
//       // You can add an initial assistant message if you want
//       // {
//       //   role: 'model',
//       //   parts: [{ text: 'Understood! How can I help you today?' }],
//       // },
//     ],
//     generationConfig: {
//       temperature: 0.8,
//       topP: 0.95,
//       maxOutputTokens: 2048,
//     },
//   });

//   // ────────────────────────────────────────────────
//   //  Main loop
//   // ────────────────────────────────────────────────

//   while (true) {
//     const input = readlineSync.question(chalk.green('You →  ')).trim();

//     if (!input) continue;

//     if (input.toLowerCase() === 'exit' || input.toLowerCase() === 'quit') {
//       console.log(chalk.yellow('\nGoodbye! 👋\n'));
//       break;
//     }

//     process.stdout.write(chalk.blue('Gemini → '));

//     try {
//       const result = await chat.sendMessage(input);
//       const text = result.response.text();

//       console.log(chalk.white(text.replace(/\n/g, '\n           ')));
//       console.log('');
//     } catch (err) {
//       console.log(chalk.red('Error:'), err.message || String(err));
//       console.log('');
//     }
//   }
// }

// // ────────────────────────────────────────────────

// main().catch(err => {
//   console.error(chalk.red('Fatal error:'), err);
//   process.exit(1);
// });


// import { GoogleGenerativeAI } from '@google/generative-ai';
// import readlineSync from 'readline-sync';
// import chalk from 'chalk';

// // ────────────────────────────────────────────────
// //  Config & Safety Checks
// // ────────────────────────────────────────────────

// const API_KEY = process.env.GEMINI_API_KEY;

// if (!API_KEY) {
//   console.error(chalk.red('\nError: GEMINI_API_KEY is missing'));
//   console.log(chalk.dim('Set it via: export GEMINI_API_KEY=your-key-here'));
//   console.log(chalk.dim('Or add it to a .env file if using dotenv\n'));
//   process.exit(1);
// }

// const genAI = new GoogleGenerativeAI(API_KEY);

// const model = genAI.getGenerativeModel({
//   model: 'gemini-2.5-flash',           // Current stable & fast model (2026)
//   // generationConfig: { temperature: 0.7, maxOutputTokens: 4096 },
// });

// // ────────────────────────────────────────────────
// //  System Instructions
// // ────────────────────────────────────────────────

// const SYSTEM_INSTRUCTION = `
// You are a friendly, concise, and highly helpful AI assistant.
// Respond naturally, stay accurate, keep answers focused and engaging.
// `.trim();

// // ────────────────────────────────────────────────
// //  Main Chat Logic
// // ────────────────────────────────────────────────

// async function startChat() {
//   console.clear();
//   console.log(chalk.cyan('┌────────────────────────────────────────────────────┐'));
//   console.log(chalk.cyan('│               Gemini Chat  •  type "exit"          │'));
//   console.log(chalk.cyan('└────────────────────────────────────────────────────┘\n'));

//   const chat = model.startChat({
//     history: [
//       {
//         role: 'user',
//         parts: [{ text: SYSTEM_INSTRUCTION }],
//       },
//     ],
//     generationConfig: {
//       temperature: 0.75,
//       topP: 0.95,
//       maxOutputTokens: 2048,
//     },
//   });

//   while (true) {
//     const userInput = readlineSync.question(chalk.green('You →  ')).trim();

//     if (!userInput) continue;

//     if (['exit', 'quit', 'bye'].includes(userInput.toLowerCase())) {
//       console.log(chalk.yellow('\nSee you next time! 👋\n'));
//       break;
//     }

//     process.stdout.write(chalk.blue('Gemini → '));

//     try {
//       const result = await chat.sendMessage(userInput);
//       const responseText = result.response.text();

//       // Nicer multi-line formatting
//       console.log(chalk.white(responseText.replace(/\n/g, '\n           ')));
//       console.log('');
//     } catch (error) {
//       console.log(chalk.red('Error:'), error.message || String(error));
//       console.log(chalk.dim('→ Try again or check your API key / quota'));
//       console.log('');
//     }
//   }
// }

// // ────────────────────────────────────────────────

// startChat().catch((err) => {
//   console.error(chalk.red('\nFatal error:'), err.message || err);
//   process.exit(1);
// });



import { GoogleGenerativeAI } from '@google/generative-ai';
import readlineSync from 'readline-sync';

const API_KEY = "AIzaSyCL7MJ_XE2OUEMvPZCavMGlvGUNnal9420";

const genAI = new GoogleGenerativeAI(API_KEY);

const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

console.log("Starting Gemini chat...\nType 'exit' to quit.\n");

const chat = model.startChat({
  history: [
    {
      role: "user",
      parts: [{ text: "You are a normal, helpful assistant. Answer naturally." }]
    }
  ]
});

while (true) {
  const input = readlineSync.question("You: ").trim();

  if (input.toLowerCase() === "exit") {
    console.log("\nBye.\n");
    break;
  }

  if (!input) continue;

  try {
    const result = await chat.sendMessage(input);
    const text = result.response.text();
    console.log("Gemini:", text, "\n");
  } catch (err) {
    console.log("Error →", err.message || err);
    console.log("");
  }
}