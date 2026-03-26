
// app/api/chat/route.ts
import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") || "";

    // === FILE UPLOAD (Summarize Study Material) ===
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      const action = (formData.get("action") as string) || "summarize";

      if (!file) {
        return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
      }

      const bytes = await file.arrayBuffer();
      const base64Data = Buffer.from(bytes).toString("base64");
      const mimeType = file.type || "application/pdf";

      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

      const result = await model.generateContent([
        {
          inlineData: {
            data: base64Data,
            mimeType: mimeType,
          },
        },
        action === "summarize"
          ? "You are an excellent tutor. Summarize the uploaded study material clearly and concisely for a student. Use bullet points, headings, simple language, and make it easy to revise."
          : "Process the uploaded file and respond appropriately.",
      ]);

      const summary = result.response.text().trim();

      return NextResponse.json({ summary });
    }

    // === NORMAL CHAT OR BREAKDOWN (JSON request) ===
    const body = await req.json();
    const { message, isBreakdown } = body;

    if (!message?.trim()) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const systemPrompt = isBreakdown
      ? "You are an excellent tutor. Break down the highlighted concept in very simple, clear, and detailed terms suitable for a student. Use analogies and step-by-step explanations when helpful."
      : "You are a helpful, patient, and friendly tutor helping students.";

    const result = await model.generateContent([systemPrompt, message]);

    const reply = result.response.text().trim() || "No response received.";

    return NextResponse.json({ reply });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    return NextResponse.json(
      { error: error?.message || "AI request failed" },
      { status: 500 }
    );
  }
}



// // app/api/chat/route.ts
// import { NextResponse } from "next/server";
// import { GoogleGenerativeAI } from "@google/generative-ai";

// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// export async function POST(req: Request) {
//   try {
//     const contentType = req.headers.get("content-type") || "";

//     // === FILE UPLOAD (Summarize Study Material) ===
//     if (contentType.includes("multipart/form-data")) {
//       const formData = await req.formData();
//       const file = formData.get("file") as File | null;
//       const action = (formData.get("action") as string) || "summarize";

//       if (!file) {
//         return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
//       }

//       const bytes = await file.arrayBuffer();
//       const base64Data = Buffer.from(bytes).toString("base64");
//       const mimeType = file.type || "application/pdf";

//       const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

//       const result = await model.generateContent([
//         {
//           inlineData: {
//             data: base64Data,
//             mimeType: mimeType,
//           },
//         },
//         action === "summarize"
//           ? "You are an excellent tutor. Summarize the uploaded study material clearly and concisely for a student. Use bullet points, headings, simple language, and make it easy to revise."
//           : "Process the uploaded file and respond appropriately.",
//       ]);

//       const summary = result.response.text().trim();

//       return NextResponse.json({ summary });
//     }

//     // === NORMAL CHAT OR BREAKDOWN (JSON request) ===
//     const body = await req.json();
//     const { message, isBreakdown } = body as { message?: string; isBreakdown?: boolean };

//     if (!message?.trim()) {
//       return NextResponse.json({ error: "Message is required" }, { status: 400 });
//     }

//     const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

//     const systemPrompt = isBreakdown
//       ? "You are an excellent tutor. Break down the highlighted concept in very simple, clear, and detailed terms suitable for a student. Use analogies and step-by-step explanations when helpful."
//       : "You are a helpful, patient, and friendly tutor helping students.";

//     const result = await model.generateContent([systemPrompt, message]);

//     const reply = result.response.text().trim() || "No response received.";

//     return NextResponse.json({ reply });
//   } catch (error: unknown) {
//     console.error("Gemini API error:", error);

//     const errorMessage =
//       error instanceof Error
//         ? error.message
//         : "AI request failed";

//     return NextResponse.json(
//       { error: errorMessage },
//       { status: 500 }
//     );
//   }
// }