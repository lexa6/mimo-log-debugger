import { NextRequest, NextResponse } from "next/server";
import { diagnoseError } from "@/lib/agents";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { errorLog, context, agents } = body;

    if (!errorLog || typeof errorLog !== "string") {
      return NextResponse.json(
        { error: "Error log is required" },
        { status: 400 }
      );
    }

    if (errorLog.length > 100000) {
      return NextResponse.json(
        { error: "Input exceeds maximum length of 100,000 characters" },
        { status: 400 }
      );
    }

    const selectedAgents = agents || ["rootcause", "context", "fix"];

    const result = await diagnoseError(errorLog, context || "", selectedAgents);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Diagnosis error:", error);
    return NextResponse.json(
      {
        error: "Diagnosis failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
